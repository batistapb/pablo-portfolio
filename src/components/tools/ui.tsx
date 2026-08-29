"use client";

import { type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("glass-panel rounded-xl p-5 sm:p-6", className)}>{children}</div>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-slate-400">
      {children}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "w-full rounded-lg border border-slate-700/60 bg-black/40 px-3.5 py-2.5 font-mono text-sm text-slate-100 outline-none transition-colors placeholder:text-slate-600 focus:border-emerald-400/60 focus:ring-1 focus:ring-emerald-400/30",
        props.className
      )}
    />
  );
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "w-full rounded-lg border border-slate-700/60 bg-black/40 px-3.5 py-2.5 font-mono text-xs text-slate-100 outline-none transition-colors placeholder:text-slate-600 focus:border-emerald-400/60 focus:ring-1 focus:ring-emerald-400/30",
        props.className
      )}
    />
  );
}

export function ActionButton({
  children,
  loading,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-medium text-emerald-950 transition-all hover:scale-[1.02] hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100",
        className
      )}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function Console({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "max-h-[420px] overflow-auto rounded-lg border border-slate-800 bg-black/60 p-4 font-mono text-xs leading-relaxed text-slate-300 sm:text-[13px]",
        className
      )}
    >
      {children}
    </div>
  );
}

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: "success" | "danger" | "warning" | "neutral" | "info";
  children: ReactNode;
}) {
  const tones: Record<string, string> = {
    success: "bg-emerald-400/10 text-emerald-300 border-emerald-400/30",
    danger: "bg-red-400/10 text-red-300 border-red-400/30",
    warning: "bg-amber-400/10 text-amber-300 border-amber-400/30",
    neutral: "bg-slate-500/10 text-slate-400 border-slate-500/30",
    info: "bg-sky-400/10 text-sky-300 border-sky-400/30",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium",
        tones[tone]
      )}
    >
      {children}
    </span>
  );
}

export function ErrorBanner({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm text-red-300">
      {children}
    </div>
  );
}

export function EmptyHint({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-dashed border-slate-700/60 px-4 py-6 text-center text-sm text-slate-500">
      <span className="mx-auto">{children}</span>
    </div>
  );
}
