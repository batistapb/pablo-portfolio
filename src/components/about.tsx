"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { MapPin, Terminal } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

const STACK = [".NET / C#", "Java", "Python", "Cyber Security", "OSINT", "Cripto"];

export function About() {
  return (
    <section
      id="sobre"
      className="relative w-full overflow-hidden border-t border-slate-800/80 bg-[#05070a] py-24 md:py-32"
    >
      <div className="pointer-events-none absolute inset-0 bg-grid-fine opacity-40 mask-fade-b" />
      <div
        className="pointer-events-none absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]"
        aria-hidden
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 px-6 md:grid-cols-[minmax(0,0.85fr)_1fr] md:gap-16 md:px-10">
        {/* Foto */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto w-full max-w-sm"
        >
          <div className="glass-panel overflow-hidden rounded-2xl p-2 shadow-[0_0_60px_-15px_rgba(52,211,153,0.35)]">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl">
              <Image
                src={SITE_CONFIG.photo}
                alt={`Foto de ${SITE_CONFIG.name}`}
                fill
                priority
                sizes="(max-width: 768px) 90vw, 380px"
                className="object-cover object-top"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05070a]/70 via-transparent to-transparent" />
            </div>
            <div className="flex items-center justify-between px-2 pb-1 pt-2 font-mono text-[11px] text-slate-500">
              <span className="text-emerald-400/80">~/{SITE_CONFIG.name.toLowerCase()}</span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {SITE_CONFIG.location}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Texto */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.3em] text-emerald-400">
            <Terminal className="h-3.5 w-3.5" />
            sobre mim
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            {SITE_CONFIG.role}
          </h2>

          <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-400">
            {SITE_CONFIG.about.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {STACK.map((item) => (
              <span
                key={item}
                className="rounded-md border border-slate-700/60 bg-slate-800/30 px-3 py-1 font-mono text-xs text-slate-300"
              >
                {item}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
