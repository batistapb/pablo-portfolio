"use client";
import React, { useMemo } from "react";
import { motion, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Animated isometric grid background.
 * Adapted from the user's original "Boxes" component (Aceternity-style),
 * tuned down in density for real-world performance while keeping the
 * signature hover-glow / plus-grid look.
 */

const GRID_COLORS = [
  "rgb(56 189 248)", // sky-400
  "rgb(52 211 153)", // emerald-400
  "rgb(232 121 249)", // fuchsia-400
  "rgb(250 204 21)", // yellow-400
  "rgb(248 113 113)", // red-400
  "rgb(167 139 250)", // violet-400
  "rgb(96 165 250)", // blue-400
  "rgb(129 140 248)", // indigo-400
  "rgb(45 212 191)", // teal-400
];

// Resolved lazily by framer-motion when a hover actually starts, so picking
// the random color never happens during React render (keeps components pure).
const cellVariants: Variants = {
  rest: {},
  hover: () => ({
    backgroundColor: GRID_COLORS[Math.floor(Math.random() * GRID_COLORS.length)],
    transition: { duration: 0 },
  }),
};

export const BoxesCore = ({ className, ...rest }: { className?: string }) => {
  const rows = useMemo(() => new Array(60).fill(1), []);
  const cols = useMemo(() => new Array(40).fill(1), []);

  return (
    <div
      style={{
        transform:
          "translate(-40%,-60%) skewX(-48deg) skewY(14deg) scale(0.675) rotate(0deg) translateZ(0)",
      }}
      className={cn(
        "absolute left-1/4 p-4 -top-1/4 flex -translate-x-1/2 -translate-y-1/2 w-full h-full z-0",
        className
      )}
      {...rest}
    >
      {rows.map((_, i) => (
        <motion.div key={`row` + i} className="w-16 h-8 border-l border-slate-800/60 relative">
          {cols.map((_, j) => (
            <motion.div
              variants={cellVariants}
              initial="rest"
              whileHover="hover"
              key={`col` + j}
              className="w-16 h-8 border-r border-t border-slate-800/60 relative"
            >
              {j % 2 === 0 && i % 2 === 0 ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  className="absolute h-6 w-10 -top-[14px] -left-[22px] text-slate-800/60 stroke-[1px] pointer-events-none"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m6-6H6" />
                </svg>
              ) : null}
            </motion.div>
          ))}
        </motion.div>
      ))}
    </div>
  );
};

export const Boxes = React.memo(BoxesCore);
