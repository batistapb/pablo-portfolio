import { promises as dnsPromises } from "dns";
import net from "net";
import { isLikelyValidHostname, isPrivateOrReservedIp, sanitizeHost } from "@/lib/net-guard";
import { getMessages } from "@/lib/i18n";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const maxDuration = 20;

const WHOIS_TIMEOUT_MS = 6000;

function queryWhois(server: string, domain: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const socket = new net.Socket();
    let data = "";
    let settled = false;

    const done = (fn: () => void) => {
      if (settled) return;
      settled = true;
      fn();
    };

    socket.setTimeout(WHOIS_TIMEOUT_MS);
    socket.connect(43, server, () => {
      socket.write(domain + "\r\n");
    });
    socket.on("data", (chunk) => (data += chunk.toString("utf8")));
    socket.on("end", () => done(() => resolve(data)));
    socket.on("timeout", () => done(() => (socket.destroy(), reject(new Error("timeout")))));
    socket.on("error", (err) => done(() => reject(err)));
  });
}

// The `refer:` server comes from IANA's (plaintext, port 43) response, so it is
// not trustworthy: validate it and confirm it resolves to a public address
// before opening a second connection to it.
async function resolveSafeWhoisServer(server: string): Promise<string | null> {
  const host = sanitizeHost(server);
  if (!host || !isLikelyValidHostname(host) || isPrivateOrReservedIp(host)) return null;
  try {
    const resolved = await dnsPromises.lookup(host, { all: true, verbatim: true });
    if (resolved.length === 0 || resolved.some((r) => isPrivateOrReservedIp(r.address))) {
      return null;
    }
    return host;
  } catch {
    return null;
  }
}

async function whoisLookup(domain: string, noWhoisMsg: string): Promise<string> {
  const iana = await queryWhois("whois.iana.org", domain).catch(() => "");
  const referMatch = iana.match(/refer:\s*(\S+)/i);
  if (referMatch) {
    const server = await resolveSafeWhoisServer(referMatch[1]);
    if (server) {
      const referred = await queryWhois(server, domain).catch(() => "");
      if (referred.trim()) return referred;
    }
  }
  return iana || noWhoisMsg;
}

async function safeDns<T>(fn: () => Promise<T>): Promise<T | []> {
  try {
    return await fn();
  } catch {
    return [];
  }
}

export async function POST(request: Request) {
  let body: { domain?: string; locale?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: getMessages("pt").common.invalidJson }, { status: 400 });
  }

  const m = getMessages(body.locale);

  const rl = rateLimit(`osint:${clientIp(request)}`, 12, 60);
  if (!rl.ok) {
    return Response.json(
      { error: m.api.rateLimited(rl.retryAfter) },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
    );
  }

  const domain = sanitizeHost(body.domain ?? "");
  if (
    !domain ||
    !domain.includes(".") ||
    !isLikelyValidHostname(domain) ||
    isPrivateOrReservedIp(domain) // reject literal private/reserved IPs as the target
  ) {
    return Response.json({ error: m.api.osint.invalidDomain }, { status: 400 });
  }

  const [a, aaaa, mx, txt, ns, cname, whois] = await Promise.all([
    safeDns(() => dnsPromises.resolve4(domain)),
    safeDns(() => dnsPromises.resolve6(domain)),
    safeDns(() => dnsPromises.resolveMx(domain)),
    safeDns(() => dnsPromises.resolveTxt(domain)),
    safeDns(() => dnsPromises.resolveNs(domain)),
    safeDns(() => dnsPromises.resolveCname(domain)),
    whoisLookup(domain, m.api.osint.noWhois).catch((e) => m.api.osint.whoisFail((e as Error).message)),
  ]);

  return Response.json({
    domain,
    dns: {
      A: a,
      AAAA: aaaa,
      MX: mx,
      TXT: txt,
      NS: ns,
      CNAME: cname,
    },
    whois,
    queriedAt: new Date().toISOString(),
  });
}
