"use client";

import { useCallback, useRef, useState } from "react";
import { Download, FileLock2, Lock, ShieldCheck, Unlock, UploadCloud } from "lucide-react";
import { Panel, FieldLabel, TextInput, ActionButton, ErrorBanner, Badge } from "@/components/tools/ui";
import { useI18n } from "@/components/language-provider";
import { decryptFile, encryptFile } from "@/lib/crypto-file";

type Mode = "encrypt" | "decrypt";

export function FileEncryptor() {
  const { t, locale } = useI18n();
  const s = t.fileEncryptor;
  const [mode, setMode] = useState<Mode>("encrypt");
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ url: string; fileName: string } | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setError(null);
    setResult(null);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    reset();
    const f = e.dataTransfer.files?.[0];
    if (f) setFile(f);
  }, []);

  const run = async () => {
    if (!file || !password) {
      setError(s.emptyInput);
      return;
    }
    setBusy(true);
    reset();
    try {
      const output =
        mode === "encrypt"
          ? await encryptFile(file, password)
          : await decryptFile(file, password, locale);
      const url = URL.createObjectURL(output.blob);
      setResult({ url, fileName: output.fileName });
    } catch (e) {
      setError(e instanceof Error ? e.message : s.unexpectedError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel className="flex flex-col gap-4">
        <div className="flex gap-2">
          {(["encrypt", "decrypt"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => {
                setMode(m);
                setFile(null);
                reset();
              }}
              className={`flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${
                mode === m
                  ? "border-cyan-400/50 bg-cyan-400/10 text-cyan-300"
                  : "border-slate-700/60 text-slate-400 hover:text-slate-200"
              }`}
            >
              {m === "encrypt" ? (
                <span className="inline-flex items-center gap-2">
                  <Lock className="h-3.5 w-3.5" /> {s.encrypt}
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <Unlock className="h-3.5 w-3.5" /> {s.decrypt}
                </span>
              )}
            </button>
          ))}
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-10 text-center transition-colors ${
            dragging ? "border-cyan-400 bg-cyan-400/5" : "border-slate-700/60 hover:border-slate-600"
          }`}
        >
          <UploadCloud className="h-7 w-7 text-slate-500" />
          {file ? (
            <div>
              <p className="text-sm text-slate-200">{file.name}</p>
              <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
          ) : (
            <p className="text-sm text-slate-500">{s.dropzone}</p>
          )}
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            onChange={(e) => {
              reset();
              setFile(e.target.files?.[0] ?? null);
            }}
          />
        </div>

        <div>
          <FieldLabel>{s.passwordLabel}</FieldLabel>
          <TextInput
            type="password"
            placeholder={s.passwordPlaceholder}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <ActionButton onClick={run} loading={busy} className="bg-cyan-400 text-cyan-950">
          <FileLock2 className="h-4 w-4" />
          {mode === "encrypt" ? s.encryptFile : s.decryptFile}
        </ActionButton>

        {error && <ErrorBanner>{error}</ErrorBanner>}

        {result && (
          <a
            href={result.url}
            download={result.fileName}
            className="flex items-center justify-between rounded-lg border border-emerald-400/40 bg-emerald-400/5 px-4 py-3 text-sm text-emerald-300 transition-colors hover:bg-emerald-400/10"
          >
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              {s.ready(result.fileName)}
            </span>
            <Download className="h-4 w-4" />
          </a>
        )}
      </Panel>

      <Panel className="flex flex-col gap-4">
        <h3 className="text-sm font-semibold text-slate-200">{s.howTitle}</h3>
        <ol className="space-y-3 text-sm text-slate-400">
          {s.howSteps.map((step, i) => (
            <li key={i} className="flex gap-3">
              <Badge tone="info">{i + 1}</Badge>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <div className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-xs text-amber-300">
          {s.warning}
        </div>
      </Panel>
    </div>
  );
}
