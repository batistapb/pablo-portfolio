// SSRF guard-rails for the server-side network tools (port scanner, OSINT).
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

// Treat every octet as unsigned so the 32-bit math never goes negative
// (`a << 24` is negative for a >= 128 in JS).
function ipToInt(a: number, b: number, c: number, d: number): number {
  return ((a << 24) >>> 0) + (b << 16) + (c << 8) + d;
}

function cidrToRange(cidr: string): [number, number] {
  const [addr, bitsStr] = cidr.split("/");
  const bits = Number(bitsStr);
  const [a, b, c, d] = addr.split(".").map(Number);
  const base = ipToInt(a, b, c, d);
  const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
  const start = (base & mask) >>> 0;
  const end = (start + (~mask >>> 0)) >>> 0;
  return [start, end];
}

// IANA IPv4 special-purpose + private ranges that must never be reachable.
const BLOCKED_V4_RANGES: [number, number][] = [
  "0.0.0.0/8", // "this network"
  "10.0.0.0/8", // private
  "100.64.0.0/10", // CGNAT
  "127.0.0.0/8", // loopback
  "169.254.0.0/16", // link-local (cloud metadata)
  "172.16.0.0/12", // private
  "192.0.0.0/24", // IETF protocol assignments
  "192.0.2.0/24", // TEST-NET-1
  "192.88.99.0/24", // 6to4 relay anycast
  "192.168.0.0/16", // private
  "198.18.0.0/15", // benchmarking
  "198.51.100.0/24", // TEST-NET-2
  "203.0.113.0/24", // TEST-NET-3
  "224.0.0.0/4", // multicast
  "240.0.0.0/4", // reserved / future (also covers 255.255.255.255)
].map(cidrToRange);

function v4ToInt(ip: string): number | null {
  const m = ip.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  const parts = m.slice(1).map(Number);
  if (parts.some((p) => p > 255)) return null;
  return ipToInt(parts[0], parts[1], parts[2], parts[3]);
}

// Pull the embedded IPv4 out of an IPv4-mapped / IPv4-compatible IPv6 address.
// Covers `::ffff:a.b.c.d`, `::a.b.c.d` and the hex form `::ffff:7f00:1`.
function extractMappedV4(lower: string): string | null {
  const dotted = lower.match(/^::(?:ffff:)?((?:\d{1,3}\.){3}\d{1,3})$/);
  if (dotted) return dotted[1];
  const hex = lower.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (hex) {
    const hi = parseInt(hex[1], 16);
    const lo = parseInt(hex[2], 16);
    return [hi >> 8, hi & 0xff, lo >> 8, lo & 0xff].join(".");
  }
  return null;
}

export function isPrivateOrReservedIp(ip: string): boolean {
  const lower = ip.trim().toLowerCase();

  // IPv4-mapped/compat IPv6 (`::ffff:169.254.169.254` etc.) routes to the IPv4
  // address on most stacks — check it as IPv4.
  const mappedV4 = extractMappedV4(lower);
  if (mappedV4) return isPrivateOrReservedIp(mappedV4);

  const v4 = v4ToInt(lower);
  if (v4 !== null) {
    return BLOCKED_V4_RANGES.some(([start, end]) => v4 >= start && v4 <= end);
  }

  // --- IPv6 ---
  // Anything else starting with `::` sits in the reserved ::/96 block
  // (unspecified `::`, loopback `::1`, deprecated IPv4-compat). Never a real target.
  if (lower.startsWith("::")) return true;
  if (/^f[cd][0-9a-f]{2}:/.test(lower)) return true; // fc00::/7 unique local
  if (/^fe[89ab][0-9a-f]:/.test(lower)) return true; // fe80::/10 link-local
  if (/^ff[0-9a-f]{2}:/.test(lower)) return true; // ff00::/8 multicast
  if (/^64:ff9b:/.test(lower)) return true; // 64:ff9b::/96 NAT64
  if (/^100:(?:0:){0,3}:/.test(lower) || lower.startsWith("100::")) return true; // 100::/64 discard
  if (/^2001:db8:/.test(lower)) return true; // documentation
  if (/^2002:/.test(lower)) return true; // 2002::/16 6to4
  return false;
}

export function isLikelyValidHostname(host: string): boolean {
  if (!host || host.length > 253) return false;
  if (host === "localhost") return false;
  return /^[a-z0-9.-]+$/i.test(host) || /^[0-9a-f:]+$/i.test(host);
}
