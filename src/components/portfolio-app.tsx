"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Hero } from "@/components/hero";
import { About } from "@/components/about";
import { ToolsWorkspace } from "@/components/tools/tools-workspace";

type View = "hero" | "tools";

export function PortfolioApp() {
  const [view, setView] = useState<View>("hero");

  // Support deep-linking / back-button via #toolkit hash.
  useEffect(() => {
    const applyHash = () => setView(window.location.hash === "#toolkit" ? "tools" : "hero");
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  const enterTools = useCallback(() => {
    window.location.hash = "toolkit";
    setView("tools");
  }, []);

  const exitTools = useCallback(() => {
    history.pushState(null, "", window.location.pathname + window.location.search);
    setView("hero");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <main className="relative">
      {view === "hero" ? (
        <motion.div
          key="hero"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          <Hero onEnterTools={enterTools} />
          <About />
        </motion.div>
      ) : (
        <ToolsWorkspace key="tools" onExit={exitTools} />
      )}
    </main>
  );
}
