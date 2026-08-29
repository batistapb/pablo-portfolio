"use client";

import { motion } from "framer-motion";
import { useI18n } from "@/components/language-provider";
import { LOCALES, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

function BrazilFlag({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 20" className={className} aria-hidden focusable="false">
      <rect width="28" height="20" fill="#009c3b" />
      <path d="M14 2.4 25 10 14 17.6 3 10Z" fill="#ffdf00" />
      <circle cx="14" cy="10" r="4.1" fill="#002776" />
    </svg>
  );
}

function UsFlag({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 20" className={className} aria-hidden focusable="false">
      <rect width="28" height="20" fill="#b22234" />
      <g fill="#fff">
        <rect y="2.86" width="28" height="2.86" />
        <rect y="8.57" width="28" height="2.86" />
        <rect y="14.29" width="28" height="2.86" />
      </g>
      <rect width="12" height="10.77" fill="#3c3b6e" />
    </svg>
  );
}

const FLAGS: Record<Locale, (props: { className?: string }) => React.ReactNode> = {
  pt: BrazilFlag,
  en: UsFlag,
};

const CODE: Record<Locale, string> = { pt: "PT", en: "EN" };

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="fixed right-3 top-3 z-[60] sm:right-5 sm:top-5"
    >
      <div
        role="group"
        aria-label={t.switcher.label}
        className="flex items-center gap-0.5 rounded-full border border-white/10 bg-white/[0.04] p-1 backdrop-blur-md transition-colors hover:border-white/20"
      >
        {LOCALES.map((code) => {
          const Flag = FLAGS[code];
          const active = code === locale;
          return (
            <button
              key={code}
              type="button"
              onClick={() => setLocale(code)}
              aria-pressed={active}
              aria-label={code === "pt" ? t.switcher.pt : t.switcher.en}
              className={cn(
                "relative flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors duration-300",
                active ? "text-slate-50" : "text-slate-400 hover:text-slate-200"
              )}
            >
              {active && (
                <motion.span
                  layoutId="lang-active-pill"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  className="absolute inset-0 rounded-full border border-emerald-400/30 bg-emerald-400/10"
                />
              )}
              <span
                className={cn(
                  "relative h-3.5 w-5 overflow-hidden rounded-[3px] ring-1 ring-black/20 transition-all duration-300",
                  active ? "opacity-100 grayscale-0" : "opacity-70 grayscale"
                )}
              >
                <Flag className="h-full w-full" />
              </span>
              <span className="relative font-mono tracking-wide">{CODE[code]}</span>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
