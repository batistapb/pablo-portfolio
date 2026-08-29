// Client-side JWT parsing + lightweight security analysis.
// Runs entirely in the browser via Web Crypto — the token never leaves the device.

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

// A small, well-known list of weak/default HMAC secrets used only to
// demonstrate why signing JWTs with weak keys is dangerous.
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

export function parseJwt(token: string): JwtParts {
  const parts = token.trim().split(".");
  if (parts.length < 2 || parts.length > 3) {
    throw new Error("Formato inválido: um JWT precisa ter 2 ou 3 segmentos separados por ponto.");
  }
  const [headerPart, payloadPart, signaturePart = ""] = parts;

  let header: Record<string, unknown>;
  let payload: Record<string, unknown>;
  try {
    header = JSON.parse(base64UrlDecodeToString(headerPart));
  } catch {
    throw new Error("Não foi possível decodificar o header (base64url/JSON inválido).");
  }
  try {
    payload = JSON.parse(base64UrlDecodeToString(payloadPart));
  } catch {
    throw new Error("Não foi possível decodificar o payload (base64url/JSON inválido).");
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

/** Tries a small wordlist of common secrets against an HS*-signed JWT. */
export async function bruteForceHmacSecret(
  jwt: JwtParts,
  wordlist: string[] = COMMON_JWT_SECRETS
): Promise<string | null> {
  const alg = String(jwt.header.alg || "");
  const hash = HMAC_ALG_MAP[alg];
  if (!hash) return null;

  const expected = base64UrlToUint8Array(jwt.signature);
  for (const candidate of wordlist) {
    const sig = await hmacSign(candidate, jwt.signingInput, hash);
    if (uint8ArrayEquals(sig, expected)) return candidate;
  }
  return null;
}

export function analyzeJwt(jwt: JwtParts): JwtFinding[] {
  const findings: JwtFinding[] = [];
  const alg = String(jwt.header.alg || "").toUpperCase();
  const now = Math.floor(Date.now() / 1000);

  if (!jwt.header.alg) {
    findings.push({
      id: "no-alg",
      severity: "high",
      title: "Header sem campo 'alg'",
      detail: "Tokens sem algoritmo declarado são não-conformes e frequentemente mal tratados por bibliotecas.",
    });
  } else if (alg === "NONE") {
    findings.push({
      id: "alg-none",
      severity: "critical",
      title: "Algoritmo 'none' — assinatura desabilitada",
      detail:
        "Um atacante pode forjar qualquer payload sem precisar de chave alguma. Bibliotecas JWT vulneráveis a esse ataque aceitam o token como válido.",
    });
  } else if (alg.startsWith("HS")) {
    findings.push({
      id: "hs-alg",
      severity: "info",
      title: `Assinatura simétrica (${alg})`,
      detail:
        "Cuidado com o algoritmo de confusão RS/HS: se o backend aceitar HS256 usando a chave pública RSA como segredo, o token pode ser forjado.",
    });
  } else if (alg.startsWith("RS") || alg.startsWith("ES") || alg.startsWith("PS")) {
    findings.push({
      id: "asym-alg",
      severity: "info",
      title: `Assinatura assimétrica (${alg})`,
      detail: "Boa prática: a chave privada nunca precisa estar no cliente para validar este token.",
    });
  }

  if (typeof jwt.payload.exp !== "number") {
    findings.push({
      id: "no-exp",
      severity: "medium",
      title: "Sem claim 'exp' (expiração)",
      detail: "Tokens sem expiração ficam válidos indefinidamente se vazados ou roubados.",
    });
  } else {
    const expired = jwt.payload.exp < now;
    const secondsLeft = jwt.payload.exp - now;
    findings.push({
      id: "exp",
      severity: expired ? "high" : "info",
      title: expired ? "Token expirado" : "Token dentro da validade",
      detail: expired
        ? `Expirou em ${new Date(jwt.payload.exp * 1000).toLocaleString("pt-BR")}.`
        : `Expira em ${new Date(jwt.payload.exp * 1000).toLocaleString("pt-BR")} (${Math.round(
            secondsLeft / 60
          )} min restantes).`,
    });

    if (typeof jwt.payload.iat === "number") {
      const lifetimeHours = (jwt.payload.exp - jwt.payload.iat) / 3600;
      if (lifetimeHours > 24) {
        findings.push({
          id: "long-lifetime",
          severity: "low",
          title: "Tempo de vida longo",
          detail: `O token vive por ~${Math.round(lifetimeHours)}h. Considere tokens de curta duração + refresh token.`,
        });
      }
    }
  }

  if (typeof jwt.payload.nbf === "number" && jwt.payload.nbf > now) {
    findings.push({
      id: "nbf-future",
      severity: "info",
      title: "Token ainda não é válido (nbf no futuro)",
      detail: `'not before' em ${new Date(jwt.payload.nbf * 1000).toLocaleString("pt-BR")}.`,
    });
  }

  const sensitiveKeys = ["password", "senha", "secret", "cpf", "creditcard", "credit_card", "cartao"];
  const payloadKeys = Object.keys(jwt.payload).map((k) => k.toLowerCase());
  const leaked = sensitiveKeys.filter((k) => payloadKeys.includes(k));
  if (leaked.length > 0) {
    findings.push({
      id: "sensitive-claims",
      severity: "high",
      title: "Possíveis dados sensíveis no payload",
      detail: `Claims suspeitas encontradas: ${leaked.join(", ")}. O payload de um JWT é apenas codificado (base64), não é criptografado.`,
    });
  }

  return findings;
}
