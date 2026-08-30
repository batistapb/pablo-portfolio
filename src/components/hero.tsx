"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Mail, ShieldCheck, Terminal } from "lucide-react";
import { Boxes } from "@/components/backgrounds/boxes";
import { GithubIcon, LinkedinIcon } from "@/components/brand-icons";
import { useI18n } from "@/components/language-provider";
import { SITE_CONFIG } from "@/lib/site-config";
import { TOOLS } from "@/lib/tools-data";

function RotatingWord() {
  const { t } = useI18n();
  const words = t.hero.rotatingWords;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % words.length);
    }, 2200);
    return () => clearInterval(id);
  }, [words.length]);

  return (
    // grid empilha todas as frases na mesma célula, ocupando a largura toda da
    // linha: cada frase pode quebrar naturalmente, nada é cortado e o container
    // já reserva a altura da maior frase (sem layout shift).
    <span className="relative grid w-full">
      {words.map((word, i) => (
        <motion.span
          key={word}
          aria-hidden={i !== index}
          initial={false}
          animate={
            i === index
              ? { y: 0, opacity: 1, filter: "blur(0px)" }
              : { y: i < index ? -14 : 14, opacity: 0, filter: "blur(4px)" }
          }
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="col-start-1 row-start-1 text-emerald-400"
          style={{ pointerEvents: i === index ? "auto" : "none" }}
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}

export function Hero({ onEnterTools }: { onEnterTools: () => void }) {
  const { t } = useI18n();
  return (
    <section className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#05070a]">
      {/* Animated isometric grid background */}
      <div className="absolute inset-0 h-full w-full overflow-hidden bg-[#05070a] mask-fade-radial">
        <div className="pointer-events-none absolute inset-0 z-10 bg-[#05070a] [mask-image:radial-gradient(transparent,white)]" />
        <Boxes />
      </div>

      {/* Scanline accent */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-full overflow-hidden opacity-[0.06]">
        <div className="animate-scan h-40 w-full bg-gradient-to-b from-transparent via-emerald-300 to-transparent" />
      </div>

      <div className="relative z-30 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 py-24 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="mb-6 flex w-fit items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/5 px-4 py-1.5 font-mono text-xs text-emerald-300"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          status: online · {TOOLS.length} {t.hero.statusSuffix}
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="max-w-5xl text-4xl font-bold leading-[1.08] tracking-tight text-slate-50 sm:text-6xl md:text-7xl"
        >
          {t.hero.greeting}{" "}
          <span className="bg-gradient-to-r from-emerald-300 via-sky-300 to-violet-300 bg-clip-text text-transparent">
            {SITE_CONFIG.name}
          </span>
          .
          <br />
          {t.hero.build} <RotatingWord />
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mt-6 max-w-2xl text-balance text-base text-slate-400 sm:text-lg"
        >
          {t.hero.bio}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <button
            onClick={onEnterTools}
            className="group relative flex items-center gap-2 overflow-hidden rounded-lg bg-emerald-400 px-6 py-3 font-medium text-emerald-950 shadow-[0_0_40px_-10px_rgba(52,211,153,0.8)] transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            <Terminal className="h-4 w-4" />
            {t.hero.cta}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>

          <div className="flex items-center gap-3">
            <a
              href={SITE_CONFIG.socials.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700/60 text-slate-300 transition-colors hover:border-emerald-400/60 hover:text-emerald-300"
            >
              <GithubIcon className="h-4 w-4" />
            </a>
            <a
              href={SITE_CONFIG.socials.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700/60 text-slate-300 transition-colors hover:border-emerald-400/60 hover:text-emerald-300"
            >
              <LinkedinIcon className="h-4 w-4" />
            </a>
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              aria-label="Email"
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700/60 text-slate-300 transition-colors hover:border-emerald-400/60 hover:text-emerald-300"
            >
              <Mail className="h-4 w-4" />
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="mt-16 grid max-w-xl grid-cols-3 gap-6 border-t border-slate-800/80 pt-6"
        >
          {t.hero.stats.map((stat) => (
            <div key={stat.label}>
              <div className="font-mono text-lg text-slate-100 sm:text-xl">{stat.value}</div>
              <div className="mt-1 text-xs text-slate-500">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      <motion.button
        onClick={() =>
          document.getElementById("sobre")?.scrollIntoView({ behavior: "smooth" })
        }
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.6 }}
        className="relative z-30 mx-auto mb-10 flex flex-col items-center gap-2 text-slate-500 transition-colors hover:text-emerald-300"
        aria-label={t.hero.scrollAria}
      >
        <span className="font-mono text-[11px] uppercase tracking-[0.3em]">
          {t.hero.scrollHint}
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
          className="flex h-9 w-6 items-start justify-center rounded-full border border-slate-700 p-1"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
        </motion.div>
      </motion.button>

      <div className="absolute bottom-6 right-6 z-30 hidden items-center gap-2 rounded-lg border border-slate-800 bg-black/40 px-3 py-2 font-mono text-[11px] text-slate-500 backdrop-blur sm:flex">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
        {t.hero.safeNote}
      </div>
    </section>
  );
}
