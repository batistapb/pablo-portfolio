export type ToolId =
  | "port-scanner"
  | "jwt-analyzer"
  | "osint"
  | "dep-scanner"
  | "totp-simulator"
  | "file-encryptor";

export interface ToolMeta {
  id: ToolId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  accent: string; // tailwind color token, e.g. "emerald"
  hex: string; // raw hex for inline styles / glows
  command: string; // fake CLI invocation shown in UI
}

export const TOOLS: ToolMeta[] = [
  {
    id: "port-scanner",
    name: "Port Scanner",
    shortName: "PortScan",
    tagline: "Varredura TCP em tempo real",
    description:
      "Varre as portas mais comuns de um host e reporta quais estão abertas, fechadas ou filtradas, com round-trip time por porta.",
    accent: "emerald",
    hex: "#34d399",
    command: "portscan --target",
  },
  {
    id: "jwt-analyzer",
    name: "JWT Security Analyzer",
    shortName: "JWTAnalyzer",
    tagline: "Decodificação e auditoria de tokens",
    description:
      "Decodifica header/payload, avalia expiração, algoritmo e tenta quebrar segredos HS256 fracos com um dicionário embutido — 100% no navegador.",
    accent: "sky",
    hex: "#38bdf8",
    command: "jwt-audit --token",
  },
  {
    id: "osint",
    name: "OSINT Tool",
    shortName: "OSINT",
    tagline: "Reconhecimento de domínio",
    description:
      "Consulta WHOIS e registros DNS (A, AAAA, MX, TXT, NS, CNAME) de um domínio para reconhecimento passivo.",
    accent: "violet",
    hex: "#a78bfa",
    command: "osint-recon --domain",
  },
  {
    id: "dep-scanner",
    name: "Dependency Vulnerability Scanner",
    shortName: "DepScan",
    tagline: "CVEs em dependências npm",
    description:
      "Analisa um package.json contra a base pública OSV.dev e lista vulnerabilidades conhecidas por pacote e versão.",
    accent: "amber",
    hex: "#fbbf24",
    command: "depscan --file package.json",
  },
  {
    id: "totp-simulator",
    name: "2FA Simulator",
    shortName: "2FA Sim",
    tagline: "TOTP na prática",
    description:
      "Gera um segredo TOTP (RFC 6238) com QR code, mostra o código atual em tempo real e valida a verificação — tudo client-side.",
    accent: "fuchsia",
    hex: "#e879f9",
    command: "totp-sim --new",
  },
  {
    id: "file-encryptor",
    name: "File Encryptor",
    shortName: "CryptFile",
    tagline: "AES-256-GCM no navegador",
    description:
      "Criptografa e descriptografa arquivos localmente com AES-GCM e derivação de chave PBKDF2 — o arquivo nunca sai do seu dispositivo.",
    accent: "cyan",
    hex: "#22d3ee",
    command: "cryptfile --encrypt",
  },
];

export const getTool = (id: ToolId) => TOOLS.find((t) => t.id === id)!;
