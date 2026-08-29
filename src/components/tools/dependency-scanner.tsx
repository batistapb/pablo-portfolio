"use client";

import { useState } from "react";
import { ExternalLink, ShieldAlert, Sparkles } from "lucide-react";
import { Panel, FieldLabel, TextArea, ActionButton, Badge, ErrorBanner, EmptyHint } from "@/components/tools/ui";

const SAMPLE_PACKAGE_JSON = `{
  "name": "example-app",
  "dependencies": {
    "lodash": "4.17.15",
    "minimist": "0.0.8",
    "express": "4.18.2"
  }
}`;

interface Vuln {
  id: string;
  summary: string;
  severity?: string;
  url: string;
}

interface DepReportEntry {
  name: string;
  version: string;
  vulnerabilities: Vuln[];
}

interface DepScanResponse {
  totalPackages: number;
  vulnerablePackages: number;
  report: DepReportEntry[];
  error?: string;
}

export function DependencyScanner() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DepScanResponse | null>(null);

  const run = async () => {
    if (!input.trim()) {
      setError("Cole o conteúdo de um package.json.");
      return;
    }
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await fetch("/api/tools/dep-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageJson: input }),
      });
      const json: DepScanResponse = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Erro ao escanear dependências.");
        return;
      }
      setData(json);
    } catch {
      setError("Falha de rede ao contatar o servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel className="flex flex-col gap-4">
        <div>
          <FieldLabel>package.json</FieldLabel>
          <TextArea
            rows={14}
            placeholder='{ "dependencies": { "lodash": "4.17.15" } }'
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <ActionButton onClick={run} loading={loading} className="bg-amber-400 text-amber-950">
            <ShieldAlert className="h-4 w-4" />
            Escanear vulnerabilidades
          </ActionButton>
          <button
            onClick={() => setInput(SAMPLE_PACKAGE_JSON)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700/60 px-4 py-2.5 text-sm text-slate-300 transition-colors hover:border-amber-400/50 hover:text-amber-300"
          >
            <Sparkles className="h-4 w-4" />
            Usar exemplo (com CVEs conhecidas)
          </button>
        </div>
        {error && <ErrorBanner>{error}</ErrorBanner>}
        <p className="text-xs text-slate-500">
          Consulta a base pública{" "}
          <a href="https://osv.dev" target="_blank" rel="noreferrer" className="text-amber-300 underline underline-offset-2">
            OSV.dev
          </a>{" "}
          — funciona melhor com versões fixas (sem <code>^</code>/<code>~</code>).
        </p>
      </Panel>

      <Panel>
        <h3 className="mb-3 text-sm font-semibold text-slate-200">Relatório</h3>
        {!data && !loading && <EmptyHint>Escaneie um package.json para ver o relatório aqui.</EmptyHint>}
        {loading && (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-lg bg-slate-800/40" />
            ))}
          </div>
        )}
        {data && (
          <div>
            <div className="mb-4 flex flex-wrap gap-2 text-xs">
              <Badge tone="neutral">{data.totalPackages} pacotes analisados</Badge>
              <Badge tone={data.vulnerablePackages > 0 ? "danger" : "success"}>
                {data.vulnerablePackages} com vulnerabilidades
              </Badge>
            </div>
            <div className="space-y-3">
              {data.report.map((pkg) => (
                <div
                  key={pkg.name}
                  className={`rounded-lg border p-3 ${
                    pkg.vulnerabilities.length > 0
                      ? "border-red-500/30 bg-red-500/5"
                      : "border-slate-800 bg-black/20"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between font-mono text-xs">
                    <span className="text-slate-200">
                      {pkg.name}
                      <span className="text-slate-500">@{pkg.version}</span>
                    </span>
                    <Badge tone={pkg.vulnerabilities.length > 0 ? "danger" : "success"}>
                      {pkg.vulnerabilities.length > 0 ? `${pkg.vulnerabilities.length} CVE(s)` : "OK"}
                    </Badge>
                  </div>
                  {pkg.vulnerabilities.map((v) => (
                    <a
                      key={v.id}
                      href={v.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 flex items-start justify-between gap-2 rounded-md bg-black/30 px-2.5 py-2 text-xs text-slate-400 transition-colors hover:text-red-300"
                    >
                      <span>
                        <span className="font-mono text-red-300">{v.id}</span> — {v.summary}
                      </span>
                      <ExternalLink className="mt-0.5 h-3 w-3 shrink-0" />
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}
