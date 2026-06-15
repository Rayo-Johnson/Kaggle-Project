/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import EffectCanvas from "./components/EffectCanvas";
import Controls from "./components/Controls";
import { EffectType } from "./types";
import { Sparkles } from "lucide-react";

export default function App() {
  const [activeEffect, setActiveEffect] = useState<EffectType>(null);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(0); // remaining milliseconds
  const intervalId = useRef<NodeJS.Timeout | null>(null);

  // Trigger effect and set rigorous 5-seconds timer
  const handleTriggerEffect = (effect: EffectType) => {
    // Stop any existing intervals
    if (intervalId.current) {
      clearInterval(intervalId.current);
    }

    setActiveEffect(effect);
    setIsActive(true);
    setTimeLeft(5000); // 5 seconds in millisecond values

    // Keep state ticking precisely every 50ms for smooth progress bar rendering
    const start = Date.now();
    const duration = 5000;

    intervalId.current = setInterval(() => {
      const elapsed = Date.now() - start;
      const remaining = Math.max(0, duration - elapsed);

      setTimeLeft(remaining);

      if (remaining <= 0) {
        if (intervalId.current) {
          clearInterval(intervalId.current);
        }
        setIsActive(false);
      }
    }, 50);
  };

  const handleCancelEffect = () => {
    if (intervalId.current) {
      clearInterval(intervalId.current);
    }
    setIsActive(false);
    setTimeLeft(0);
    setActiveEffect(null);
  };

  // Safe cleaner
  useEffect(() => {
    return () => {
      if (intervalId.current) {
        clearInterval(intervalId.current);
      }
    };
  }, []);

  return (
    <div
      id="atmospheric-dashboard-root"
      className="relative min-h-screen bg-neutral-950 text-white flex flex-col items-center justify-center p-6 overflow-hidden md:p-12 select-none"
    >
      {/* Visual background ambient grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f29370a_1px,transparent_1px),linear-gradient(to_bottom,#1f29370a_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />
      
      {/* Subtly animated decorative spotlight in background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-neutral-900/40 rounded-full blur-[120px] pointer-events-none" />

      {/* Dynamic Simulation Background Canvas Layer */}
      <EffectCanvas activeEffect={activeEffect} isActive={isActive} />

      {/* Control Panel card */}
      <Controls
        onTriggerEffect={handleTriggerEffect}
        activeEffect={activeEffect}
        isActive={isActive}
        timeLeft={timeLeft}
        onCancelEffect={handleCancelEffect}
      />

      {/* Elegant footer referencing standard, clean layout (no telemetry or unprompted credit lines) */}
      <footer className="absolute bottom-6 left-0 right-0 text-center pointer-events-none z-10">
        <p className="text-[10px] tracking-wider font-mono text-zinc-600 uppercase">
          Dynamic Particle Render Engine v1.0 • Client-side Simulation
        </p>
      </footer>
    </div>
  );
}
