export type ToolId =
  | "port-scanner"
  | "jwt-analyzer"
  | "osint"
  | "dep-scanner"
  | "totp-simulator"
  | "file-encryptor";

export interface ToolMeta {
  id: ToolId;
  hex: string; // raw hex for inline styles / glows
  command: string; // fake CLI invocation shown in UI
}

// Display copy (name, tagline, description) lives in src/lib/i18n.ts, keyed by id.
export const TOOLS: ToolMeta[] = [
  { id: "port-scanner", hex: "#34d399", command: "portscan --target" },
  { id: "jwt-analyzer", hex: "#38bdf8", command: "jwt-audit --token" },
  { id: "osint", hex: "#a78bfa", command: "osint-recon --domain" },
  { id: "dep-scanner", hex: "#fbbf24", command: "depscan --file package.json" },
  { id: "totp-simulator", hex: "#e879f9", command: "totp-sim --new" },
  { id: "file-encryptor", hex: "#22d3ee", command: "cryptfile --encrypt" },
];

export const getTool = (id: ToolId) => TOOLS.find((t) => t.id === id)!;
