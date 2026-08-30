import { getMessages } from "@/lib/i18n";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const maxDuration = 30;

const MAX_PACKAGES = 40;
const MAX_VULN_DETAILS = 50;
const OSV_BATCH_URL = "https://api.osv.dev/v1/querybatch";
const OSV_VULN_URL = "https://api.osv.dev/v1/vulns/";

interface DepEntry {
  name: string;
  version: string;
}

interface OsvVuln {
  id: string;
  summary?: string;
  details?: string;
  severity?: { type: string; score: string }[];
  aliases?: string[];
}

function cleanVersion(range: string): string | null {
  const match = range.match(/(\d+\.\d+\.\d+)/);
  return match ? match[1] : null;
}

function extractDeps(pkgJson: Record<string, unknown>): DepEntry[] {
  const sections = ["dependencies", "devDependencies"] as const;
  const deps: DepEntry[] = [];
  for (const section of sections) {
    const obj = pkgJson[section];
    if (obj && typeof obj === "object") {
      for (const [name, range] of Object.entries(obj as Record<string, string>)) {
        const version = cleanVersion(range);
        if (version) deps.push({ name, version });
      }
    }
  }
  return deps.slice(0, MAX_PACKAGES);
}

export async function POST(request: Request) {
  let body: { packageJson?: string; locale?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: getMessages("pt").common.invalidJson }, { status: 400 });
  }

  const m = getMessages(body.locale);

  const rl = rateLimit(`dep-scan:${clientIp(request)}`, 6, 60);
  if (!rl.ok) {
    return Response.json(
      { error: m.api.rateLimited(rl.retryAfter) },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
    );
  }

  let pkgJson: Record<string, unknown>;
  try {
    pkgJson = JSON.parse(body.packageJson ?? "");
  } catch {
    return Response.json({ error: m.api.depScan.invalidPackageJson }, { status: 400 });
  }

  const deps = extractDeps(pkgJson);
  if (deps.length === 0) {
    return Response.json({ error: m.api.depScan.noPinnedDeps }, { status: 400 });
  }

  let batchJson: { results?: { vulns?: { id: string }[] }[] };
  try {
    const batchRes = await fetch(OSV_BATCH_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        queries: deps.map((d) => ({ package: { name: d.name, ecosystem: "npm" }, version: d.version })),
      }),
    });
    if (!batchRes.ok) throw new Error(`OSV respondeu ${batchRes.status}`);
    batchJson = await batchRes.json();
  } catch (e) {
    return Response.json({ error: m.api.depScan.osvFail((e as Error).message) }, { status: 502 });
  }

  const results = batchJson.results ?? [];
  const vulnIds = new Set<string>();
  results.forEach((r) => r.vulns?.forEach((v) => vulnIds.add(v.id)));

  const vulnDetails = new Map<string, OsvVuln>();
  await Promise.all(
    Array.from(vulnIds)
      .slice(0, MAX_VULN_DETAILS)
      .map(async (id) => {
        try {
          const res = await fetch(OSV_VULN_URL + id);
          if (res.ok) vulnDetails.set(id, await res.json());
        } catch {
          // best-effort — skip on failure
        }
      })
  );

  const report = deps.map((dep, i) => {
    const ids = results[i]?.vulns?.map((v) => v.id) ?? [];
    return {
      name: dep.name,
      version: dep.version,
      vulnerabilities: ids.map((id) => {
        const v = vulnDetails.get(id);
        return {
          id,
          summary: v?.summary || v?.details?.slice(0, 200) || m.api.depScan.noSummary,
          severity: v?.severity?.[0]?.score,
          url: `https://osv.dev/vulnerability/${id}`,
        };
      }),
    };
  });

  return Response.json({
    scannedAt: new Date().toISOString(),
    totalPackages: deps.length,
    vulnerablePackages: report.filter((r) => r.vulnerabilities.length > 0).length,
    report,
  });
}
