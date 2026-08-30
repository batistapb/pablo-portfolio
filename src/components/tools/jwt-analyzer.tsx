"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { KeyRound, ShieldAlert, Sparkles } from "lucide-react";
import { Panel, FieldLabel, TextArea, ActionButton, Badge, Console, ErrorBanner, EmptyHint } from "@/components/tools/ui";
import { useI18n } from "@/components/language-provider";
import { analyzeJwt, bruteForceHmacSecret, parseJwt, type JwtFinding, type JwtParts } from "@/lib/jwt";
import { DEFAULT_JWT_WORDLIST } from "@/lib/jwt-wordlist";

const DEEP_WORDLIST_URL = "/rockyou-top100k.txt";

const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

const SEVERITY_TONE: Record<JwtFinding["severity"], "success" | "danger" | "warning" | "neutral" | "info"> = {
  critical: "danger",
  high: "danger",
  medium: "warning",
  low: "info",
  info: "neutral",
};

export function JwtAnalyzer() {
  const { t, locale } = useI18n();
  const s = t.jwtAnalyzer;
  const [token, setToken] = useState("");
  const [parsed, setParsed] = useState<JwtParts | null>(null);
  // Recomputed when the locale changes so findings stay in the active language.
  const findings: JwtFinding[] = useMemo(
    () => (parsed ? analyzeJwt(parsed, locale) : []),
    [parsed, locale]
  );
  const [crackResult, setCrackResult] = useState<
    "idle" | "loading-wordlist" | "running" | "found" | "not-found"
  >("idle");
  const [crackedSecret, setCrackedSecret] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ tried: number; total: number } | null>(null);
  const [crackMode, setCrackMode] = useState<"quick" | "deep" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef({ aborted: false });
  const deepWordlistRef = useRef<string[] | null>(null);

  const analyze = () => {
    setError(null);
    setCrackResult("idle");
    setCrackedSecret(null);
    setProgress(null);
    if (!token.trim()) {
      setError(s.emptyToken);
      setParsed(null);
      return;
    }
    try {
      setParsed(parseJwt(token, locale));
    } catch (e) {
      setParsed(null);
      setError(e instanceof Error ? e.message : t.jwt.tokenInvalid);
    }
  };

  const runBruteForce = async (deep: boolean) => {
    if (!parsed) return;
    setError(null);
    setCrackedSecret(null);
    setProgress(null);
    setCrackMode(deep ? "deep" : "quick");
    abortRef.current.aborted = false;

    let wordlist = DEFAULT_JWT_WORDLIST;
    if (deep) {
      if (deepWordlistRef.current) {
        wordlist = deepWordlistRef.current;
      } else {
        setCrackResult("loading-wordlist");
        try {
          const res = await fetch(DEEP_WORDLIST_URL);
          if (!res.ok) throw new Error(String(res.status));
          const text = await res.text();
          wordlist = text.split("\n").filter(Boolean);
          deepWordlistRef.current = wordlist;
        } catch {
          setCrackResult("idle");
          setError(s.deepScanFailed);
          return;
        }
      }
    }

    setCrackResult("running");
    setProgress({ tried: 0, total: wordlist.length });
    const secret = await bruteForceHmacSecret(parsed, wordlist, {
      signal: abortRef.current,
      onProgress: (tried, total) => setProgress({ tried, total }),
    });

    if (abortRef.current.aborted) {
      setCrackResult("idle");
      setProgress(null);
      return;
    }
    if (secret) {
      setCrackedSecret(secret);
      setCrackResult("found");
    } else {
      setCrackResult("not-found");
    }
  };

  const cancelBruteForce = () => {
    abortRef.current.aborted = true;
  };

  // Stop an in-flight brute force if the user switches tools.
  useEffect(() => {
    const signal = abortRef.current;
    return () => {
      signal.aborted = true;
    };
  }, []);
  // (abortRef holds one stable object for the component's lifetime.)

  const busy = crackResult === "running" || crackResult === "loading-wordlist";

  const alg = String(parsed?.header.alg || "").toUpperCase();
  const canBruteForce = alg.startsWith("HS");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel className="flex flex-col gap-4">
        <div>
          <FieldLabel>{s.tokenLabel}</FieldLabel>
          <TextArea
            rows={6}
            placeholder="eyJhbGciOi..."
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <ActionButton onClick={analyze}>
            <KeyRound className="h-4 w-4" />
            {s.analyze}
          </ActionButton>
          <button
            onClick={() => setToken(SAMPLE_JWT)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700/60 px-4 py-2.5 text-sm text-slate-300 transition-colors hover:border-sky-400/50 hover:text-sky-300"
          >
            <Sparkles className="h-4 w-4" />
            {t.common.useExample}
          </button>
        </div>
        {error && <ErrorBanner>{error}</ErrorBanner>}

        {parsed && (
          <div className="space-y-3">
            <div>
              <FieldLabel>{s.header}</FieldLabel>
              <Console className="max-h-40">
                <pre>{JSON.stringify(parsed.header, null, 2)}</pre>
              </Console>
            </div>
            <div>
              <FieldLabel>{s.payload}</FieldLabel>
              <Console className="max-h-52">
                <pre>{JSON.stringify(parsed.payload, null, 2)}</pre>
              </Console>
            </div>
          </div>
        )}
      </Panel>

      <Panel className="flex flex-col gap-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
          <ShieldAlert className="h-4 w-4 text-sky-400" />
          {s.findingsTitle}
        </h3>

        {!parsed && <EmptyHint>{s.emptyFindings}</EmptyHint>}

        {parsed && (
          <div className="space-y-2">
            {findings.map((f) => (
              <div key={f.id} className="rounded-lg border border-slate-800 bg-black/30 p-3">
                <div className="mb-1 flex items-center gap-2">
                  <Badge tone={SEVERITY_TONE[f.severity]}>{f.severity}</Badge>
                  <span className="text-sm font-medium text-slate-200">{f.title}</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-400">{f.detail}</p>
              </div>
            ))}
          </div>
        )}

        {parsed && canBruteForce && (
          <div className="mt-2 border-t border-slate-800 pt-4">
            <h4 className="mb-2 text-sm font-semibold text-slate-200">
              {s.bruteForceTitle(alg)}
            </h4>
            <p className="mb-3 text-xs text-slate-500">{s.bruteForceHint(DEFAULT_JWT_WORDLIST.length)}</p>
            <div className="flex flex-wrap items-center gap-2">
              <ActionButton
                onClick={() => runBruteForce(false)}
                disabled={busy}
                loading={busy && crackMode === "quick"}
                className="bg-sky-400 text-sky-950"
              >
                {s.bruteForceButton}
              </ActionButton>
              <button
                onClick={() => runBruteForce(true)}
                disabled={busy}
                title={s.deepScanHint}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700/60 px-4 py-2.5 text-sm text-slate-300 transition-colors hover:border-sky-400/50 hover:text-sky-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {s.deepScanButton}
              </button>
              {busy && (
                <button
                  onClick={cancelBruteForce}
                  className="rounded-lg border border-slate-700/60 px-3 py-2.5 text-sm text-slate-400 transition-colors hover:border-red-400/50 hover:text-red-300"
                >
                  {s.bruteForceCancel}
                </button>
              )}
            </div>
            <p className="mt-2 text-xs text-slate-500">{s.deepScanHint}</p>

            {crackResult === "loading-wordlist" && (
              <p className="mt-3 font-mono text-xs text-sky-300">{s.loadingWordlist}</p>
            )}
            {crackResult === "running" && progress && (
              <p className="mt-3 font-mono text-xs text-sky-300">
                {s.bruteForceProgress(progress.tried, progress.total)}
              </p>
            )}
            {crackResult === "found" && crackedSecret !== null && (
              <div className="mt-3">
                <ErrorBanner>{s.bruteForceFound(crackedSecret)}</ErrorBanner>
              </div>
            )}
            {crackResult === "not-found" && (
              <div className="mt-3">
                <Badge tone="success">{s.bruteForceNotFound}</Badge>
              </div>
            )}
          </div>
        )}
      </Panel>
    </div>
  );
}
