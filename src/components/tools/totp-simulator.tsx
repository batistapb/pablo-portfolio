"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as OTPAuth from "otpauth";
import QRCode from "qrcode";
import { CheckCircle2, RefreshCw, ShieldQuestion, XCircle } from "lucide-react";
import { Panel, FieldLabel, TextInput, ActionButton, Console, Badge } from "@/components/tools/ui";

const PERIOD = 30;
const DIGITS = 6;

function createTotp(): OTPAuth.TOTP {
  return new OTPAuth.TOTP({
    issuer: "Pablo Toolkit",
    label: "demo@pablo.dev",
    algorithm: "SHA1",
    digits: DIGITS,
    period: PERIOD,
    secret: new OTPAuth.Secret({ size: 20 }),
  });
}

export function TotpSimulator() {
  const [totp, setTotp] = useState<OTPAuth.TOTP>(() => createTotp());
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [currentCode, setCurrentCode] = useState("------");
  const [secondsLeft, setSecondsLeft] = useState(PERIOD);
  const [userCode, setUserCode] = useState("");
  const [verifyResult, setVerifyResult] = useState<"idle" | "valid" | "invalid">("idle");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const generateNewSecret = () => {
    setTotp(createTotp());
    setVerifyResult("idle");
    setUserCode("");
  };

  useEffect(() => {
    if (!totp) return;
    QRCode.toDataURL(totp.toString(), {
      margin: 1,
      color: { dark: "#e6f1ff", light: "#00000000" },
      width: 220,
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(null));
  }, [totp]);

  useEffect(() => {
    if (!totp) return;

    const tick = () => {
      const now = Date.now();
      setCurrentCode(totp.generate({ timestamp: now }));
      setSecondsLeft(PERIOD - (Math.floor(now / 1000) % PERIOD));
    };

    tick();
    intervalRef.current = setInterval(tick, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [totp]);

  const verify = () => {
    if (!totp) return;
    const delta = totp.validate({ token: userCode.trim(), window: 1 });
    setVerifyResult(delta === null ? "invalid" : "valid");
  };

  const progressPct = useMemo(() => (secondsLeft / PERIOD) * 100, [secondsLeft]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel className="flex flex-col items-center gap-5 text-center">
        <div className="flex w-full items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-200">Seed TOTP (RFC 6238)</h3>
          <button
            onClick={generateNewSecret}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700/60 px-2.5 py-1.5 text-xs text-slate-300 hover:border-fuchsia-400/50 hover:text-fuchsia-300"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Novo segredo
          </button>
        </div>

        {qrDataUrl && (
          <div className="rounded-xl border border-slate-800 bg-black/40 p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrDataUrl} alt="QR code TOTP" width={220} height={220} />
          </div>
        )}

        <div className="w-full space-y-1 text-left">
          <FieldLabel>Segredo (Base32)</FieldLabel>
          <Console className="max-h-none break-all p-3 text-emerald-300">
            {totp?.secret.base32}
          </Console>
        </div>

        <div className="w-full">
          <div className="mb-2 flex items-center justify-between font-mono text-xs text-slate-500">
            <span>código atual</span>
            <span>{secondsLeft}s</span>
          </div>
          <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-fuchsia-400 transition-all duration-1000 ease-linear"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="rounded-xl border border-fuchsia-400/30 bg-fuchsia-400/5 py-4 font-mono text-4xl tracking-[0.35em] text-fuchsia-300">
            {currentCode}
          </div>
        </div>
      </Panel>

      <Panel className="flex flex-col gap-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
          <ShieldQuestion className="h-4 w-4 text-fuchsia-400" />
          Validar um código
        </h3>
        <p className="text-xs text-slate-500">
          Digite (ou escaneie o QR no seu app autenticador e digite) o código de 6 dígitos para
          simular a verificação do lado do servidor.
        </p>
        <div>
          <FieldLabel>Código de 6 dígitos</FieldLabel>
          <TextInput
            inputMode="numeric"
            maxLength={6}
            placeholder="000000"
            value={userCode}
            onChange={(e) => setUserCode(e.target.value.replace(/\D/g, ""))}
            className="text-center text-xl tracking-[0.4em]"
          />
        </div>
        <ActionButton
          onClick={verify}
          disabled={userCode.length !== 6}
          className="bg-fuchsia-400 text-fuchsia-950"
        >
          Verificar código
        </ActionButton>

        {verifyResult === "valid" && (
          <Badge tone="success">
            <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Código válido
          </Badge>
        )}
        {verifyResult === "invalid" && (
          <Badge tone="danger">
            <XCircle className="mr-1 h-3.5 w-3.5" /> Código inválido ou expirado
          </Badge>
        )}

        <div className="mt-2 rounded-lg border border-slate-800 bg-black/30 p-4 font-mono text-[11px] leading-relaxed text-slate-500">
          <p className="mb-1 text-fuchsia-400/80"># como funciona</p>
          <p>1. Servidor e app compartilham um segredo secreto (via QR code).</p>
          <p>2. Ambos calculam HMAC-SHA1(segredo, floor(unixtime / 30)).</p>
          <p>3. Os 6 últimos dígitos truncados viram o código — válido por {PERIOD}s.</p>
        </div>
      </Panel>
    </div>
  );
}
