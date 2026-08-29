"use client";

import { useState } from "react";
import { Globe2, ScanSearch, Sparkles } from "lucide-react";
import { Panel, FieldLabel, TextInput, ActionButton, Badge, Console, ErrorBanner, EmptyHint } from "@/components/tools/ui";
import { useI18n } from "@/components/language-provider";

interface OsintResponse {
  domain: string;
  dns: Record<string, unknown>;
  whois: string;
  error?: string;
}

function DnsGroup({ label, values }: { label: string; values: unknown }) {
  const list = Array.isArray(values) ? values : [];
  if (list.length === 0) return null;
  return (
    <div>
      <div className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-500">{label}</div>
      <div className="flex flex-wrap gap-1.5">
        {list.map((v, i) => (
          <Badge key={i} tone="info">
            {typeof v === "string" ? v : JSON.stringify(v)}
          </Badge>
        ))}
      </div>
    </div>
  );
}

export function OsintTool() {
  const { t, locale } = useI18n();
  const s = t.osint;
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<OsintResponse | null>(null);

  const run = async () => {
    if (!domain.trim()) {
      setError(s.emptyDomain);
      return;
    }
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await fetch("/api/tools/osint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain, locale }),
      });
      const json: OsintResponse = await res.json();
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
          <FieldLabel>{s.domainLabel}</FieldLabel>
          <TextInput
            placeholder="example.com"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && run()}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <ActionButton onClick={run} loading={loading} className="bg-violet-400 text-violet-950">
            <ScanSearch className="h-4 w-4" />
            {s.lookup}
          </ActionButton>
          <button
            onClick={() => setDomain("example.com")}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700/60 px-4 py-2.5 text-sm text-slate-300 transition-colors hover:border-violet-400/50 hover:text-violet-300"
          >
            <Sparkles className="h-4 w-4" />
            example.com
          </button>
        </div>
        {error && <ErrorBanner>{error}</ErrorBanner>}

        {data && (
          <div className="space-y-4 border-t border-slate-800 pt-4">
            <DnsGroup label="A" values={data.dns.A} />
            <DnsGroup label="AAAA" values={data.dns.AAAA} />
            <DnsGroup label="NS" values={data.dns.NS} />
            <DnsGroup label="CNAME" values={data.dns.CNAME} />
            <DnsGroup
              label="MX"
              values={(data.dns.MX as { exchange: string; priority: number }[] | undefined)?.map(
                (m) => `${m.priority} ${m.exchange}`
              )}
            />
            <DnsGroup
              label="TXT"
              values={(data.dns.TXT as string[][] | undefined)?.map((t) => t.join(""))}
            />
          </div>
        )}
      </Panel>

      <Panel>
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-200">
          <Globe2 className="h-4 w-4 text-violet-400" />
          WHOIS
        </h3>
        {!data && !loading && <EmptyHint>{s.emptyWhois}</EmptyHint>}
        {loading && <div className="h-64 animate-pulse rounded-lg bg-slate-800/40" />}
        {data && <Console className="max-h-[420px] whitespace-pre-wrap">{data.whois}</Console>}
      </Panel>
    </div>
  );
}
