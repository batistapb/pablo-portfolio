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
  /** Path(s) inside the repo that implement this tool — used for the "view source" link. */
  sourcePath: string;
}

export const REPO_URL = "https://github.com/batistapb/pablo-portfolio";

/** GitHub URL for a tool's source (a directory or file inside the repo). */
export const toolRepoUrl = (tool: ToolMeta) => `${REPO_URL}/tree/main/${tool.sourcePath}`;

// Display copy (name, tagline, description) lives in src/lib/i18n.ts, keyed by id.
export const TOOLS: ToolMeta[] = [
  {
    id: "port-scanner",
    hex: "#34d399",
    command: "portscan --target",
    sourcePath: "src/app/api/tools/port-scan",
  },
  {
    id: "jwt-analyzer",
    hex: "#38bdf8",
    command: "jwt-audit --token",
    sourcePath: "src/lib/jwt.ts",
  },
  {
    id: "osint",
    hex: "#a78bfa",
    command: "osint-recon --domain",
    sourcePath: "src/app/api/tools/osint",
  },
  {
    id: "dep-scanner",
    hex: "#fbbf24",
    command: "depscan --file package.json",
    sourcePath: "src/app/api/tools/dep-scan",
  },
  {
    id: "totp-simulator",
    hex: "#e879f9",
    command: "totp-sim --new",
    sourcePath: "src/components/tools/totp-simulator.tsx",
  },
  {
    id: "file-encryptor",
    hex: "#22d3ee",
    command: "cryptfile --encrypt",
    sourcePath: "src/lib/crypto-file.ts",
  },
];

export const getTool = (id: ToolId) => TOOLS.find((t) => t.id === id)!;
