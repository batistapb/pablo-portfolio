"use client";

import { useState } from "react";
import { KeyRound, ShieldAlert, Sparkles } from "lucide-react";
import { Panel, FieldLabel, TextArea, ActionButton, Badge, Console, ErrorBanner, EmptyHint } from "@/components/tools/ui";
import { analyzeJwt, bruteForceHmacSecret, parseJwt, type JwtFinding, type JwtParts } from "@/lib/jwt";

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
  const [token, setToken] = useState("");
  const [parsed, setParsed] = useState<JwtParts | null>(null);
  const [findings, setFindings] = useState<JwtFinding[]>([]);
  const [crackResult, setCrackResult] = useState<"idle" | "running" | "found" | "not-found">("idle");
  const [crackedSecret, setCrackedSecret] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyze = () => {
    setError(null);
    setCrackResult("idle");
    setCrackedSecret(null);
    if (!token.trim()) {
      setError("Cole um JWT para analisar.");
      setParsed(null);
      return;
    }
    try {
      const jwt = parseJwt(token);
      setParsed(jwt);
      setFindings(analyzeJwt(jwt));
    } catch (e) {
      setParsed(null);
      setError(e instanceof Error ? e.message : "Token inválido.");
    }
  };

  const runBruteForce = async () => {
    if (!parsed) return;
    setCrackResult("running");
    const secret = await bruteForceHmacSecret(parsed);
    if (secret) {
      setCrackedSecret(secret);
      setCrackResult("found");
    } else {
      setCrackResult("not-found");
    }
  };

  const alg = String(parsed?.header.alg || "").toUpperCase();
  const canBruteForce = alg.startsWith("HS");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel className="flex flex-col gap-4">
        <div>
          <FieldLabel>Token JWT</FieldLabel>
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
            Analisar token
          </ActionButton>
          <button
            onClick={() => setToken(SAMPLE_JWT)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700/60 px-4 py-2.5 text-sm text-slate-300 transition-colors hover:border-sky-400/50 hover:text-sky-300"
          >
            <Sparkles className="h-4 w-4" />
            Usar exemplo
          </button>
        </div>
        {error && <ErrorBanner>{error}</ErrorBanner>}

        {parsed && (
          <div className="space-y-3">
            <div>
              <FieldLabel>Header</FieldLabel>
              <Console className="max-h-40">
                <pre>{JSON.stringify(parsed.header, null, 2)}</pre>
              </Console>
            </div>
            <div>
              <FieldLabel>Payload</FieldLabel>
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
          Achados de segurança
        </h3>

        {!parsed && <EmptyHint>Analise um token para ver os achados aqui.</EmptyHint>}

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
              Força bruta de segredo fraco ({alg})
            </h4>
            <p className="mb-3 text-xs text-slate-500">
              Testa {20} segredos comuns contra a assinatura HMAC — inteiramente no navegador, nada é
              enviado para nenhum servidor.
            </p>
            <ActionButton
              onClick={runBruteForce}
              loading={crackResult === "running"}
              className="bg-sky-400 text-sky-950"
            >
              Tentar quebrar segredo
            </ActionButton>
            {crackResult === "found" && (
              <div className="mt-3">
                <ErrorBanner>
                  Segredo fraco encontrado: <code className="font-bold">&quot;{crackedSecret}&quot;</code> — este
                  token pode ser forjado por qualquer pessoa.
                </ErrorBanner>
              </div>
            )}
            {crackResult === "not-found" && (
              <div className="mt-3">
                <Badge tone="success">Nenhum segredo da wordlist combinou — bom sinal.</Badge>
              </div>
            )}
          </div>
        )}
      </Panel>
    </div>
  );
}
