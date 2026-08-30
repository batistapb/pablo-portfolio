// Client-side JWT parsing + lightweight security analysis.
// Runs entirely in the browser via Web Crypto — the token never leaves the device.

import { getMessages, type Locale } from "@/lib/i18n";
import { DEFAULT_JWT_WORDLIST } from "@/lib/jwt-wordlist";

export interface JwtParts {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  signingInput: string;
}

export interface JwtFinding {
  id: string;
  severity: "critical" | "high" | "medium" | "low" | "info";
  title: string;
  detail: string;
}

// A small, well-known list of weak/default HMAC secrets. The full default
// brute-force wordlist (these + the top rockyou passwords) lives in
// jwt-wordlist.ts; this shorter list is kept for reference.
export const COMMON_JWT_SECRETS = [
  "secret",
  "your-256-bit-secret",
  "changeme",
  "password",
  "123456",
  "supersecret",
  "jwt_secret",
  "jwtsecret",
  "mysecretkey",
  "secretkey",
  "dev",
  "development",
  "test",
  "admin",
  "qwerty",
  "letmein",
  "keyboard cat",
  "abc123",
  "welcome",
  "12345678",
];

function base64UrlToUint8Array(base64Url: string): Uint8Array {
  const padded = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  const pad = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4));
  const binary = atob(padded + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function base64UrlDecodeToString(base64Url: string): string {
  return new TextDecoder().decode(base64UrlToUint8Array(base64Url));
}

export function parseJwt(token: string, locale: Locale = "pt"): JwtParts {
  const m = getMessages(locale).jwt;
  const parts = token.trim().split(".");
  if (parts.length < 2 || parts.length > 3) {
    throw new Error(m.formatInvalid);
  }
  const [headerPart, payloadPart, signaturePart = ""] = parts;

  let header: Record<string, unknown>;
  let payload: Record<string, unknown>;
  try {
    header = JSON.parse(base64UrlDecodeToString(headerPart));
  } catch {
    throw new Error(m.headerDecodeFail);
  }
  try {
    payload = JSON.parse(base64UrlDecodeToString(payloadPart));
  } catch {
    throw new Error(m.payloadDecodeFail);
  }

  return {
    header,
    payload,
    signature: signaturePart,
    signingInput: `${headerPart}.${payloadPart}`,
  };
}

const HMAC_ALG_MAP: Record<string, string> = {
  HS256: "SHA-256",
  HS384: "SHA-384",
  HS512: "SHA-512",
};

async function hmacSign(secret: string, message: string, hash: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return new Uint8Array(sig);
}

function uint8ArrayEquals(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export interface BruteForceOptions {
  /** Called every ~250 candidates with how many have been tried so far. */
  onProgress?: (tried: number, total: number) => void;
  /** Set `.aborted = true` to stop early (returns null). */
  signal?: { aborted: boolean };
}

/**
 * Tries a wordlist of secrets against an HS*-signed JWT, entirely in the
 * browser via Web Crypto. Yields to the event loop periodically so a large
 * list (e.g. rockyou top 100k) doesn't freeze the tab.
 */
export async function bruteForceHmacSecret(
  jwt: JwtParts,
  wordlist: string[] = DEFAULT_JWT_WORDLIST,
  options: BruteForceOptions = {}
): Promise<string | null> {
  const alg = String(jwt.header.alg || "");
  const hash = HMAC_ALG_MAP[alg];
  if (!hash) return null;

  const { onProgress, signal } = options;
  const expected = base64UrlToUint8Array(jwt.signature);

  for (let i = 0; i < wordlist.length; i++) {
    if (signal?.aborted) return null;
    const sig = await hmacSign(wordlist[i], jwt.signingInput, hash);
    if (uint8ArrayEquals(sig, expected)) return wordlist[i];
    if ((i & 0xff) === 0xff) {
      onProgress?.(i + 1, wordlist.length);
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }
  onProgress?.(wordlist.length, wordlist.length);
  return null;
}

export function analyzeJwt(jwt: JwtParts, locale: Locale = "pt"): JwtFinding[] {
  const m = getMessages(locale).jwt;
  const dateLocale = locale === "en" ? "en-US" : "pt-BR";
  const fmtDate = (seconds: number) => new Date(seconds * 1000).toLocaleString(dateLocale);

  const findings: JwtFinding[] = [];
  const alg = String(jwt.header.alg || "").toUpperCase();
  const now = Math.floor(Date.now() / 1000);

  if (!jwt.header.alg) {
    findings.push({
      id: "no-alg",
      severity: "high",
      title: m.noAlgTitle,
      detail: m.noAlgDetail,
    });
  } else if (alg === "NONE") {
    findings.push({
      id: "alg-none",
      severity: "critical",
      title: m.algNoneTitle,
      detail: m.algNoneDetail,
    });
  } else if (alg.startsWith("HS")) {
    findings.push({
      id: "hs-alg",
      severity: "info",
      title: m.symmetricTitle(alg),
      detail: m.symmetricDetail,
    });
  } else if (alg.startsWith("RS") || alg.startsWith("ES") || alg.startsWith("PS")) {
    findings.push({
      id: "asym-alg",
      severity: "info",
      title: m.asymmetricTitle(alg),
      detail: m.asymmetricDetail,
    });
  }

  if (typeof jwt.payload.exp !== "number") {
    findings.push({
      id: "no-exp",
      severity: "medium",
      title: m.noExpTitle,
      detail: m.noExpDetail,
    });
  } else {
    const expired = jwt.payload.exp < now;
    const secondsLeft = jwt.payload.exp - now;
    findings.push({
      id: "exp",
      severity: expired ? "high" : "info",
      title: expired ? m.expiredTitle : m.validTitle,
      detail: expired
        ? m.expiredDetail(fmtDate(jwt.payload.exp))
        : m.validDetail(fmtDate(jwt.payload.exp), Math.round(secondsLeft / 60)),
    });

    if (typeof jwt.payload.iat === "number") {
      const lifetimeHours = (jwt.payload.exp - jwt.payload.iat) / 3600;
      if (lifetimeHours > 24) {
        findings.push({
          id: "long-lifetime",
          severity: "low",
          title: m.longLifetimeTitle,
          detail: m.longLifetimeDetail(Math.round(lifetimeHours)),
        });
      }
    }
  }

  if (typeof jwt.payload.nbf === "number" && jwt.payload.nbf > now) {
    findings.push({
      id: "nbf-future",
      severity: "info",
      title: m.nbfFutureTitle,
      detail: m.nbfFutureDetail(fmtDate(jwt.payload.nbf)),
    });
  }

  const sensitiveKeys = ["password", "senha", "secret", "cpf", "creditcard", "credit_card", "cartao"];
  const payloadKeys = Object.keys(jwt.payload).map((k) => k.toLowerCase());
  const leaked = sensitiveKeys.filter((k) => payloadKeys.includes(k));
  if (leaked.length > 0) {
    findings.push({
      id: "sensitive-claims",
      severity: "high",
      title: m.sensitiveTitle,
      detail: m.sensitiveDetail(leaked.join(", ")),
    });
  }

  return findings;
}
