// Regression test for the SSRF guard (src/lib/net-guard.ts).
// Zero deps: transpiles the module with the project's tsc, then asserts.
//
//   node scripts/test-net-guard.mjs
//
// Covers the IPv4-mapped IPv6 bypass and the reserved/private range coverage.

import { execSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const root = path.resolve(import.meta.dirname, "..");
const out = mkdtempSync(path.join(tmpdir(), "net-guard-test-"));
execSync(
  `npx --no-install tsc src/lib/net-guard.ts --outDir ${out} ` +
    `--module esnext --target es2020 --moduleResolution bundler`,
  { cwd: root, stdio: "inherit" }
);

const { isPrivateOrReservedIp, sanitizeHost, isLikelyValidHostname } = await import(
  pathToFileURL(path.join(out, "net-guard.js")).href
);

/** [input, expected] */
const BLOCKED = [
  // IPv4-mapped / compat IPv6 — the reported bypass
  "::ffff:169.254.169.254", "::ffff:10.0.0.1", "::ffff:127.0.0.1", "::ffff:7f00:1",
  "::1", "::", "::a9fe:a9fe",
  // IPv4 private
  "10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "127.0.0.1",
  "169.254.169.254", "100.64.0.1", "100.127.255.255", "0.0.0.0",
  // IPv4 reserved / special-purpose
  "224.0.0.1", "239.255.255.250", "240.0.0.1", "255.255.255.255",
  "198.18.0.1", "192.0.2.1", "198.51.100.1", "203.0.113.1", "192.0.0.1", "192.88.99.1",
  // IPv6 special
  "fe80::1", "fc00::1", "fd12:3456:789a::1", "ff02::1", "64:ff9b::a9fe:a9fe",
  "2001:db8::1", "2002:c0a8:0101::1",
];

const ALLOWED = [
  "8.8.8.8", "1.1.1.1", "93.184.216.34", "45.33.32.156",
  "172.32.0.1", "100.128.0.1", "192.167.255.255", "223.255.255.255",
  "::ffff:8.8.8.8", "::ffff:1.1.1.1",
  "2606:4700:4700::1111", "2a00:1450:4001:81b::200e",
];

let failures = 0;
for (const ip of BLOCKED) {
  try {
    assert.equal(isPrivateOrReservedIp(ip), true, `deveria BLOQUEAR ${ip}`);
  } catch (e) {
    failures++;
    console.error("✗", e.message);
  }
}
for (const ip of ALLOWED) {
  try {
    assert.equal(isPrivateOrReservedIp(ip), false, `deveria PERMITIR ${ip}`);
  } catch (e) {
    failures++;
    console.error("✗", e.message);
  }
}

// sanity on the helpers
assert.equal(sanitizeHost("HTTPS://Evil.COM:8080/path?x=1"), "evil.com");
assert.equal(isLikelyValidHostname("localhost"), false);
assert.equal(isLikelyValidHostname("user@evil.com"), false);

if (failures) {
  console.error(`\n${failures} caso(s) falharam.`);
  process.exit(1);
}
console.log(`\n✓ net-guard: ${BLOCKED.length + ALLOWED.length} casos OK`);
