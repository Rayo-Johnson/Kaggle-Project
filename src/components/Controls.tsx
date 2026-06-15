/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Snowflake, ArrowUpCircle, Play, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { EffectType } from "../types";

interface ControlsProps {
  onTriggerEffect: (effect: EffectType) => void;
  activeEffect: EffectType;
  isActive: boolean;
  timeLeft: number; // in milliseconds
  onCancelEffect: () => void;
}

export default function Controls({
  onTriggerEffect,
  activeEffect,
  isActive,
  timeLeft,
  onCancelEffect
}: ControlsProps) {
  const secondsLeft = (timeLeft / 1000).toFixed(1);
  const percentage = (timeLeft / 5000) * 100;

  return (
    <div id="controls-panel" className="relative z-20 w-full max-w-md mx-auto">
      {/* Upper shadow layer and decorative formal card frame */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="bg-neutral-900/80 backdrop-blur-xl border border-neutral-800 rounded-2xl shadow-2xl p-8 overflow-hidden"
      >
        {/* Subtle accent corner rings */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-6">
          {/* Header section (strictly formal, clean, no telemetry logs) */}
          <div className="text-center space-y-1">
            <span className="text-[10px] tracking-widest font-mono text-zinc-500 uppercase">
              Interactives • Motion Module
            </span>
            <h1 className="text-2xl font-sans font-light tracking-tight text-white">
              Atmospheric Simulator
            </h1>
            <p className="text-xs text-zinc-400 font-sans max-w-xs mx-auto">
              Select an option below to initiate temporary physical canvas effects on the screen surface.
            </p>
          </div>

          {/* Button selectors side-by-side */}
          <div className="grid grid-cols-2 gap-4 pt-2">
            {/* Snowflakes trigger button */}
            <button
              id="trigger-snowflakes"
              onClick={() => onTriggerEffect("snowflakes")}
              className={`relative flex flex-col items-center justify-center p-6 rounded-xl border transition-all duration-350 cursor-pointer group ${
                activeEffect === "snowflakes" && isActive
                  ? "bg-sky-950/40 border-sky-500/50 text-sky-400 shadow-[0_0_15px_rgba(14,165,233,0.15)]"
                  : "bg-neutral-950 border-neutral-800 hover:border-zinc-650 hover:bg-neutral-850 text-zinc-300 hover:text-white"
              }`}
            >
              <div className="relative mb-3">
                <Snowflake
                  className={`w-8 h-8 transition-transform duration-700 ${
                    activeEffect === "snowflakes" && isActive
                      ? "animate-spin [animation-duration:8s] text-sky-400"
                      : "text-zinc-500 group-hover:scale-110 group-hover:text-zinc-300"
                  }`}
                />
              </div>
              <span className="text-xs font-sans font-medium tracking-wide">Snowflakes</span>
              <span className="text-[9px] font-mono opacity-50 mt-1">Descending Drift</span>
            </button>

            {/* Balloons trigger button */}
            <button
              id="trigger-balloons"
              onClick={() => onTriggerEffect("balloons")}
              className={`relative flex flex-col items-center justify-center p-6 rounded-xl border transition-all duration-350 cursor-pointer group ${
                activeEffect === "balloons" && isActive
                  ? "bg-amber-950/40 border-amber-500/50 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.15)]"
                  : "bg-neutral-950 border-neutral-800 hover:border-zinc-650 hover:bg-neutral-850 text-zinc-300 hover:text-white"
              }`}
            >
              <div className="relative mb-3">
                <ArrowUpCircle
                  className={`w-8 h-8 transition-all duration-500 ${
                    activeEffect === "balloons" && isActive
                      ? "animate-bounce text-amber-400 scale-110"
                      : "text-zinc-500 group-hover:translate-y-[-2px] group-hover:text-zinc-300"
                  }`}
                />
              </div>
              <span className="text-xs font-sans font-medium tracking-wide">Balloons</span>
              <span className="text-[9px] font-mono opacity-50 mt-1">Ascending Float</span>
            </button>
          </div>

          {/* Dynamic timer display and active progress */}
          <div className="min-h-[56px] relative flex flex-col items-center justify-center pt-2">
            <AnimatePresence mode="wait">
              {isActive && activeEffect ? (
                <motion.div
                  key="active-state"
                  initial={{ opacity: 0, scale: 0.95, y: 5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -5 }}
                  transition={{ duration: 0.25 }}
                  className="w-full flex flex-col items-center space-y-2"
                >
                  <div className="w-full bg-zinc-950 border border-neutral-850/60 rounded-lg p-3 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="flex h-2 w-2 relative">
                        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                          activeEffect === "snowflakes" ? "bg-sky-400" : "bg-amber-400"
                        }`}></span>
                        <span className={`relative inline-flex rounded-full h-2 w-2 ${
                          activeEffect === "snowflakes" ? "bg-sky-500" : "bg-amber-500"
                        }`}></span>
                      </span>
                      <span className="text-xs font-sans font-medium text-zinc-300 capitalize">
                        {activeEffect} falling...
                      </span>
                    </div>

                    <div className="flex items-center space-x-3">
                      <span className="text-xs font-mono font-semibold tabular-nums text-zinc-100">
                        {secondsLeft}s
                      </span>
                      <button
                        id="cancel-effect"
                        onClick={onCancelEffect}
                        className="text-[10px] uppercase tracking-wider font-mono px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                      >
                        Reset
                      </button>
                    </div>
                  </div>

                  {/* Horizontal visual countdown loading bar */}
                  <div className="w-full h-[3px] bg-neutral-950 rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full ${
                        activeEffect === "snowflakes" ? "bg-sky-500" : "bg-amber-500"
                      }`}
                      style={{ width: `${percentage}%` }}
                      transition={{ ease: "linear" }}
                    />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="idle-state"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center text-zinc-500 text-xs font-sans py-2"
                >
                  Select an effect to launch a 5-second simulation
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
