"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Menu, X } from "lucide-react";
import { TOOLS, toolRepoUrl, type ToolId } from "@/lib/tools-data";
import { GithubIcon } from "@/components/brand-icons";
import { useI18n } from "@/components/language-provider";
import { ToolIcon } from "@/components/tools/tool-icon";
import { PortScanner } from "@/components/tools/port-scanner";
import { JwtAnalyzer } from "@/components/tools/jwt-analyzer";
import { OsintTool } from "@/components/tools/osint-tool";
import { DependencyScanner } from "@/components/tools/dependency-scanner";
import { TotpSimulator } from "@/components/tools/totp-simulator";
import { FileEncryptor } from "@/components/tools/file-encryptor";
import { cn } from "@/lib/utils";

const PANELS: Record<ToolId, React.ComponentType> = {
  "port-scanner": PortScanner,
  "jwt-analyzer": JwtAnalyzer,
  osint: OsintTool,
  "dep-scanner": DependencyScanner,
  "totp-simulator": TotpSimulator,
  "file-encryptor": FileEncryptor,
};

export function ToolsWorkspace({ onExit }: { onExit: () => void }) {
  const { t } = useI18n();
  const [active, setActive] = useState<ToolId>(TOOLS[0].id);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const ActivePanel = PANELS[active];
  const activeTool = TOOLS.find((tool) => tool.id === active)!;
  const activeCopy = t.tools[active];

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex min-h-screen w-full flex-col bg-[#05070a]"
    >
      <div className="pointer-events-none fixed inset-0 bg-grid-fine opacity-40" />
      <div className="pointer-events-none fixed -top-40 left-1/2 h-96 w-[60rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[120px]" />

      {/* Top bar — everything is kept on the LEFT so it never sits under the
          fixed language switcher (top-right) on small screens. */}
      <header className="relative z-20 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-slate-800/80 bg-black/30 px-4 py-3 pr-28 backdrop-blur-md sm:px-6 sm:pr-6">
        <button
          onClick={onExit}
          className="flex items-center gap-2 rounded-md border border-slate-700/60 px-3 py-1.5 text-sm text-slate-300 transition-colors hover:border-emerald-400/50 hover:text-emerald-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t.workspace.home}</span>
        </button>

        <button
          onClick={() => setMobileNavOpen((v) => !v)}
          className="flex h-9 items-center gap-2 rounded-md border border-slate-700/60 px-3 text-sm text-slate-300 transition-colors hover:border-emerald-400/50 hover:text-emerald-300 lg:hidden"
          aria-label={t.workspace.toolsMenuAria}
          aria-expanded={mobileNavOpen}
        >
          {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          {t.workspace.toolsMenu}
        </button>

        <div className="hidden items-center gap-2 font-mono text-xs text-slate-500 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          toolkit@pablo:~$
        </div>
      </header>

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:gap-8 lg:py-10">
        {/* Sidebar / tab list */}
        <nav
          className={cn(
            "lg:sticky lg:top-10 lg:block lg:h-fit lg:w-72 lg:shrink-0",
            mobileNavOpen ? "block" : "hidden"
          )}
        >
          <div className="glass-panel rounded-xl p-2">
            {TOOLS.map((tool) => {
              const isActive = tool.id === active;
              return (
                <button
                  key={tool.id}
                  onClick={() => {
                    setActive(tool.id);
                    setMobileNavOpen(false);
                  }}
                  className={cn(
                    "group relative flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors",
                    isActive ? "text-slate-50" : "text-slate-400 hover:text-slate-200"
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="tool-tab-active"
                      className="absolute inset-0 rounded-lg border"
                      style={{
                        backgroundColor: `${tool.hex}14`,
                        borderColor: `${tool.hex}40`,
                      }}
                      transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                    />
                  )}
                  <span
                    className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-700/60"
                    style={isActive ? { color: tool.hex, borderColor: `${tool.hex}55` } : undefined}
                  >
                    <ToolIcon id={tool.id} className="h-4 w-4" />
                  </span>
                  <span className="relative min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{t.tools[tool.id].name}</div>
                    <div className="truncate text-xs text-slate-500">{t.tools[tool.id].tagline}</div>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="glass-panel mt-4 hidden rounded-xl p-4 font-mono text-[11px] leading-relaxed text-slate-500 lg:block">
            <p className="mb-1 text-emerald-400/80">{t.workspace.noticeHeading}</p>
            <p>{t.workspace.notice}</p>
          </div>
        </nav>

        {/* Active tool panel — remounts + fades in on tool change via the key */}
        <div className="min-w-0 flex-1">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-xl font-semibold text-slate-50 sm:text-2xl">
                    <ToolIcon id={activeTool.id} className="h-5 w-5" style={{ color: activeTool.hex }} />
                    {activeCopy.name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">{activeCopy.description}</p>
                </div>
                <div className="flex flex-col items-start gap-2 sm:items-end">
                  <a
                    href={toolRepoUrl(activeTool)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-md border border-slate-700/60 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-emerald-400/50 hover:text-emerald-300"
                  >
                    <GithubIcon className="h-3.5 w-3.5" />
                    {t.workspace.viewRepo}
                  </a>
                  <div
                    className="hidden rounded-md border px-3 py-1.5 font-mono text-xs sm:block"
                    style={{ borderColor: `${activeTool.hex}40`, color: activeTool.hex }}
                  >
                    $ {activeTool.command} ...
                  </div>
                </div>
              </div>

              <ActivePanel />
            </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
