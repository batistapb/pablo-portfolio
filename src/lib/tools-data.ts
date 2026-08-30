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
  /** Standalone GitHub repo with just this tool's implementation. */
  repo: string;
}

// Display copy (name, tagline, description) lives in src/lib/i18n.ts, keyed by id.
export const TOOLS: ToolMeta[] = [
  {
    id: "port-scanner",
    hex: "#34d399",
    command: "portscan --target",
    repo: "https://github.com/batistapb/Port-Scanner",
  },
  {
    id: "jwt-analyzer",
    hex: "#38bdf8",
    command: "jwt-audit --token",
    repo: "https://github.com/batistapb/JWT-Analyzer",
  },
  {
    id: "osint",
    hex: "#a78bfa",
    command: "osint-recon --domain",
    repo: "https://github.com/batistapb/OSINT-tool",
  },
  {
    id: "dep-scanner",
    hex: "#fbbf24",
    command: "depscan --file package.json",
    repo: "https://github.com/batistapb/Dependency-Vulnerability-Scanner",
  },
  {
    id: "totp-simulator",
    hex: "#e879f9",
    command: "totp-sim --new",
    repo: "https://github.com/batistapb/2FA-Simulator",
  },
  {
    id: "file-encryptor",
    hex: "#22d3ee",
    command: "cryptfile --encrypt",
    repo: "https://github.com/batistapb/File-Encryptor",
  },
];

export const getTool = (id: ToolId) => TOOLS.find((t) => t.id === id)!;
