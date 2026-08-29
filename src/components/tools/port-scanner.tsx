"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Radar, Sparkles } from "lucide-react";
import { Panel, FieldLabel, TextInput, ActionButton, Badge, ErrorBanner, EmptyHint } from "@/components/tools/ui";
import { useI18n } from "@/components/language-provider";

interface PortResult {
  port: number;
  service: string;
  status: "open" | "closed" | "filtered";
  latencyMs: number;
}

interface ScanResponse {
  host: string;
  address: string;
  results: PortResult[];
  openCount: number;
  error?: string;
}

const STATUS_TONE = {
  open: "success",
  closed: "neutral",
  filtered: "warning",
} as const;

export function PortScanner() {
  const { t, locale } = useI18n();
  const s = t.portScanner;
  const [host, setHost] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ScanResponse | null>(null);

  const scan = async () => {
    if (!host.trim()) {
      setError(s.emptyHost);
      return;
    }
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await fetch("/api/tools/port-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ host, locale }),
      });
      const json: ScanResponse = await res.json();
      if (!res.ok) {
        setError(json.error ?? s.genericError);
        return;
      }
      setData(json);
    } catch {
      setError(t.common.networkError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel className="flex flex-col gap-4">
        <div>
          <FieldLabel>{s.hostLabel}</FieldLabel>
          <TextInput
            placeholder="scanme.nmap.org"
            value={host}
            onChange={(e) => setHost(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && scan()}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <ActionButton onClick={scan} loading={loading}>
            <Radar className="h-4 w-4" />
            {s.startScan}
          </ActionButton>
          <button
            onClick={() => setHost("scanme.nmap.org")}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700/60 px-4 py-2.5 text-sm text-slate-300 transition-colors hover:border-emerald-400/50 hover:text-emerald-300"
          >
            <Sparkles className="h-4 w-4" />
            scanme.nmap.org
          </button>
        </div>
        {error && <ErrorBanner>{error}</ErrorBanner>}
        <div className="rounded-lg border border-slate-800 bg-black/30 p-4 font-mono text-[11px] leading-relaxed text-slate-500">
          <p className="mb-1 text-emerald-400/80">{t.common.aboutHeading}</p>
          {s.aboutLines.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <p className="mt-2 text-emerald-400/80">{s.aboutHighlight}</p>
        </div>
      </Panel>

      <Panel>
        <h3 className="mb-4 text-sm font-semibold text-slate-200">{s.resultTitle}</h3>
        {!data && !loading && <EmptyHint>{s.emptyResult}</EmptyHint>}
        {loading && (
          <div className="space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-9 animate-pulse rounded-lg bg-slate-800/40" />
            ))}
          </div>
        )}
        {data && (
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <Badge tone="info">{data.address}</Badge>
              <Badge tone="success">{s.openCount(data.openCount)}</Badge>
              <Badge tone="neutral">{s.checkedCount(data.results.length)}</Badge>
            </div>
            <div className="space-y-1.5">
              <AnimatePresence>
                {data.results
                  .slice()
                  .sort((a, b) => (a.status === "open" ? -1 : 1) - (b.status === "open" ? -1 : 1))
                  .map((r, i) => (
                    <motion.div
                      key={r.port}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="flex items-center justify-between rounded-lg border border-slate-800 bg-black/30 px-3 py-2 font-mono text-xs"
                    >
                      <span className="flex items-center gap-3">
                        <span className="w-14 text-slate-300">:{r.port}</span>
                        <span className="text-slate-500">{r.service}</span>
                      </span>
                      <span className="flex items-center gap-3">
                        <span className="text-slate-600">{r.latencyMs}ms</span>
                        <Badge tone={STATUS_TONE[r.status]}>{r.status}</Badge>
                      </span>
                    </motion.div>
                  ))}
              </AnimatePresence>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}
