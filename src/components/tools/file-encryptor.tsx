"use client";

import { useCallback, useRef, useState } from "react";
import { Download, FileLock2, Lock, ShieldCheck, Unlock, UploadCloud } from "lucide-react";
import { Panel, FieldLabel, TextInput, ActionButton, ErrorBanner, Badge } from "@/components/tools/ui";
import { decryptFile, encryptFile } from "@/lib/crypto-file";

type Mode = "encrypt" | "decrypt";

export function FileEncryptor() {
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
      setError("Selecione um arquivo e informe uma senha.");
      return;
    }
    setBusy(true);
    reset();
    try {
      const output = mode === "encrypt" ? await encryptFile(file, password) : await decryptFile(file, password);
      const url = URL.createObjectURL(output.blob);
      setResult({ url, fileName: output.fileName });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha inesperada.");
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
                  <Lock className="h-3.5 w-3.5" /> Criptografar
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <Unlock className="h-3.5 w-3.5" /> Descriptografar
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
            <p className="text-sm text-slate-500">Arraste um arquivo ou clique para selecionar</p>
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
          <FieldLabel>Senha</FieldLabel>
          <TextInput
            type="password"
            placeholder="Uma senha forte, só sua"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <ActionButton onClick={run} loading={busy} className="bg-cyan-400 text-cyan-950">
          <FileLock2 className="h-4 w-4" />
          {mode === "encrypt" ? "Criptografar arquivo" : "Descriptografar arquivo"}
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
              {result.fileName} pronto
            </span>
            <Download className="h-4 w-4" />
          </a>
        )}
      </Panel>

      <Panel className="flex flex-col gap-4">
        <h3 className="text-sm font-semibold text-slate-200">Como funciona</h3>
        <ol className="space-y-3 text-sm text-slate-400">
          <li className="flex gap-3">
            <Badge tone="info">1</Badge>
            <span>
              A senha passa por <span className="text-slate-200">PBKDF2</span> (250.000 iterações,
              SHA-256) com um salt aleatório de 16 bytes — isso dificulta ataques de força bruta.
            </span>
          </li>
          <li className="flex gap-3">
            <Badge tone="info">2</Badge>
            <span>
              A chave derivada de 256 bits é usada em <span className="text-slate-200">AES-GCM</span>{" "}
              com um IV aleatório de 12 bytes, cifrando o arquivo e gerando uma tag de autenticação.
            </span>
          </li>
          <li className="flex gap-3">
            <Badge tone="info">3</Badge>
            <span>
              Tudo acontece via <span className="text-slate-200">Web Crypto API</span>, nativa do
              navegador — o arquivo e a senha nunca são enviados para nenhum servidor.
            </span>
          </li>
        </ol>
        <div className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-xs text-amber-300">
          Se você perder a senha, o arquivo criptografado não pode ser recuperado — não há backdoor.
        </div>
      </Panel>
    </div>
  );
}
