import { promises as dns } from "dns";
import net from "net";
import { isLikelyValidHostname, isPrivateOrReservedIp, sanitizeHost } from "@/lib/net-guard";
import { getMessages } from "@/lib/i18n";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const maxDuration = 15;

const COMMON_PORTS: { port: number; service: string }[] = [
  { port: 21, service: "FTP" },
  { port: 22, service: "SSH" },
  { port: 23, service: "Telnet" },
  { port: 25, service: "SMTP" },
  { port: 53, service: "DNS" },
  { port: 80, service: "HTTP" },
  { port: 110, service: "POP3" },
  { port: 143, service: "IMAP" },
  { port: 443, service: "HTTPS" },
  { port: 445, service: "SMB" },
  { port: 587, service: "SMTP (submission)" },
  { port: 993, service: "IMAPS" },
  { port: 995, service: "POP3S" },
  { port: 3306, service: "MySQL" },
  { port: 3389, service: "RDP" },
  { port: 5432, service: "PostgreSQL" },
  { port: 6379, service: "Redis" },
  { port: 8080, service: "HTTP-alt" },
  { port: 8443, service: "HTTPS-alt" },
  { port: 27017, service: "MongoDB" },
];

const CONNECT_TIMEOUT_MS = 1500;

type PortStatus = "open" | "closed" | "filtered";

function scanPort(host: string, port: number): Promise<{ port: number; status: PortStatus; latencyMs: number }> {
  return new Promise((resolve) => {
    const start = Date.now();
    const socket = new net.Socket();
    let settled = false;

    const finish = (status: PortStatus) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve({ port, status, latencyMs: Date.now() - start });
    };

    socket.setTimeout(CONNECT_TIMEOUT_MS);
    socket.once("connect", () => finish("open"));
    socket.once("timeout", () => finish("filtered"));
    socket.once("error", (err: NodeJS.ErrnoException) => {
      finish(err.code === "ECONNREFUSED" ? "closed" : "filtered");
    });

    socket.connect(port, host);
  });
}

export async function POST(request: Request) {
  let body: { host?: string; locale?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: getMessages("pt").common.invalidJson }, { status: 400 });
  }

  const m = getMessages(body.locale);

  const rl = rateLimit(`port-scan:${clientIp(request)}`, 8, 60);
  if (!rl.ok) {
    return Response.json(
      { error: m.api.rateLimited(rl.retryAfter) },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
    );
  }

  const host = sanitizeHost(body.host ?? "");
  if (!host || !isLikelyValidHostname(host)) {
    return Response.json({ error: m.api.portScan.invalidHost }, { status: 400 });
  }

  let address: string;
  try {
    // Resolve every A/AAAA record — an attacker who controls the domain could
    // return [publicIP, ::ffff:10.0.0.1]; reject if ANY address is internal.
    const resolved = await dns.lookup(host, { all: true, verbatim: true });
    if (resolved.length === 0) throw new Error("no address");
    if (resolved.some((r) => isPrivateOrReservedIp(r.address))) {
      return Response.json({ error: m.api.portScan.privateBlocked }, { status: 400 });
    }
    address = resolved[0].address;
  } catch {
    return Response.json({ error: m.api.portScan.resolveFail(host) }, { status: 400 });
  }

  const results = await Promise.all(COMMON_PORTS.map(({ port }) => scanPort(address, port)));
  const withService = results.map((r) => ({
    ...r,
    service: COMMON_PORTS.find((p) => p.port === r.port)?.service ?? "unknown",
  }));

  return Response.json({
    host,
    address,
    scannedAt: new Date().toISOString(),
    results: withService,
    openCount: withService.filter((r) => r.status === "open").length,
  });
}
