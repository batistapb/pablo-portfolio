"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Mail, ShieldCheck, Terminal } from "lucide-react";
import { Boxes } from "@/components/backgrounds/boxes";
import { SITE_CONFIG } from "@/lib/site-config";
import { TOOLS } from "@/lib/tools-data";

// lucide-react no longer ships brand/logo icons — small inline glyphs instead.
function GithubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.16-.02-2.11-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.16 1.18a10.9 10.9 0 0 1 5.75 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .3.2.66.79.55A10.52 10.52 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function LinkedinIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.38-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

const ROTATING_WORDS = [
  "port scanning.",
  "análise de JWT.",
  "OSINT de domínios.",
  "scan de vulnerabilidades.",
  "simulação de 2FA.",
  "criptografia de arquivos.",
];

function RotatingWord() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % ROTATING_WORDS.length);
    }, 2200);
    return () => clearInterval(id);
  }, []);

  return (
    // grid empilha todas as frases na mesma célula, ocupando a largura toda da
    // linha: cada frase pode quebrar naturalmente, nada é cortado e o container
    // já reserva a altura da maior frase (sem layout shift).
    <span className="relative grid w-full">
      {ROTATING_WORDS.map((word, i) => (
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
  return (
    <motion.section
      key="hero"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -40, filter: "blur(6px)" }}
      transition={{ duration: 0.5 }}
      className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#05070a]"
    >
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
          status: online · {TOOLS.length} ferramentas ativas
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="max-w-5xl text-4xl font-bold leading-[1.08] tracking-tight text-slate-50 sm:text-6xl md:text-7xl"
        >
          Olá, eu sou{" "}
          <span className="bg-gradient-to-r from-emerald-300 via-sky-300 to-violet-300 bg-clip-text text-transparent">
            {SITE_CONFIG.name}
          </span>
          .
          <br />
          Eu construo <RotatingWord />
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mt-6 max-w-2xl text-balance text-base text-slate-400 sm:text-lg"
        >
          {SITE_CONFIG.bio}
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
            Acessar o Toolkit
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
          {SITE_CONFIG.stats.map((stat) => (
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
        aria-label="Rolar para a seção sobre mim"
      >
        <span className="font-mono text-[11px] uppercase tracking-[0.3em]">
          role para saber mais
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
        tools rodam com segurança em serverless functions isoladas
      </div>
    </motion.section>
  );
}
