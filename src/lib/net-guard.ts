// Basic SSRF guard-rails for the server-side network tools (port scanner, OSINT).
// Keeps the demo pointed at public internet hosts instead of internal infrastructure.

export function sanitizeHost(input: string): string {
  let host = input.trim().toLowerCase();
  host = host.replace(/^[a-z]+:\/\//, ""); // strip protocol
  host = host.split("/")[0]; // strip path
  host = host.split("?")[0];
  host = host.replace(/^\[|\]$/g, ""); // strip IPv6 brackets
  const portMatch = host.match(/^([^:]+):(\d+)$/);
  if (portMatch && !host.includes("::")) host = portMatch[1];
  return host;
}

const PRIVATE_V4_RANGES: [number, number][] = [
  [ipToInt(10, 0, 0, 0), ipToInt(10, 255, 255, 255)],
  [ipToInt(172, 16, 0, 0), ipToInt(172, 31, 255, 255)],
  [ipToInt(192, 168, 0, 0), ipToInt(192, 168, 255, 255)],
  [ipToInt(127, 0, 0, 0), ipToInt(127, 255, 255, 255)],
  [ipToInt(169, 254, 0, 0), ipToInt(169, 254, 255, 255)],
  [ipToInt(100, 64, 0, 0), ipToInt(100, 127, 255, 255)], // CGNAT
  [ipToInt(0, 0, 0, 0), ipToInt(0, 255, 255, 255)],
];

function ipToInt(a: number, b: number, c: number, d: number) {
  return (a << 24) + (b << 16) + (c << 8) + d;
}

function v4ToInt(ip: string): number | null {
  const m = ip.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  const parts = m.slice(1).map(Number);
  if (parts.some((p) => p > 255)) return null;
  return ipToInt(parts[0], parts[1], parts[2], parts[3]);
}

export function isPrivateOrReservedIp(ip: string): boolean {
  const v4 = v4ToInt(ip);
  if (v4 !== null) {
    return PRIVATE_V4_RANGES.some(([start, end]) => v4 >= start && v4 <= end);
  }
  // IPv6 checks: loopback (::1), unique local (fc00::/7), link-local (fe80::/10)
  const lower = ip.toLowerCase();
  if (lower === "::1") return true;
  if (/^f[cd][0-9a-f]{2}:/.test(lower)) return true;
  if (/^fe[89ab][0-9a-f]:/.test(lower)) return true;
  return false;
}

export function isLikelyValidHostname(host: string): boolean {
  if (!host || host.length > 253) return false;
  if (host === "localhost") return false;
  return /^[a-z0-9.-]+$/i.test(host) || /^[0-9a-f:]+$/i.test(host);
}
