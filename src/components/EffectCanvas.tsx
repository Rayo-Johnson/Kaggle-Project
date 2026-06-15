/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from "react";
import { EffectType, SnowflakeParticle, BalloonParticle } from "../types";

interface EffectCanvasProps {
  activeEffect: EffectType;
  isActive: boolean;
}

// Elegant, formal colors for balloons
const BALLOON_COLORS = [
  "rgba(14, 116, 144, 0.8)",   // Slate Blue/Teal (Cyber/Formal)
  "rgba(194, 65, 12, 0.8)",    // Amber/Burnt Orange
  "rgba(67, 56, 202, 0.8)",    // Rich Indigo
  "rgba(185, 28, 28, 0.8)",    // Elegant Maroon
  "rgba(4, 120, 87, 0.8)",     // Deep Emerald
  "rgba(109, 40, 217, 0.8)",   // Imperial Violet
  "rgba(190, 24, 74, 0.8)",    // Formal Rose
  "rgba(161, 98, 7, 0.8)"      // Antique Gold
];

export default function EffectCanvas({ activeEffect, isActive }: EffectCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const snowflakesRef = useRef<SnowflakeParticle[]>([]);
  const balloonsRef = useRef<BalloonParticle[]>([]);
  const animationFrameId = useRef<number | null>(null);
  const nextParticleId = useRef<number>(0);
  const activeEffectRef = useRef<EffectType>(null);
  const isSpawningRef = useRef<boolean>(false);

  // Synchronize refs with props to avoid stale closures in the loop
  useEffect(() => {
    activeEffectRef.current = activeEffect;
    isSpawningRef.current = isActive;
  }, [activeEffect, isActive]);

  // Clean transition/clear when effect swaps
  useEffect(() => {
    if (!isActive) {
      // If deactivated, we do not clear instantly, but rather stop spawning 
      // and let existing particles finish/fade.
    } else {
      // If starting a brand new effect, clear the opposite type 
      if (activeEffect === "snowflakes") {
        balloonsRef.current = [];
      } else if (activeEffect === "balloons") {
        snowflakesRef.current = [];
      }
    }
  }, [activeEffect, isActive]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle high density displays (retina screens)
    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    // Drawing functions
    const drawSnowflake = (c: CanvasRenderingContext2D, cx: number, cy: number, r: number, opacity: number, rotation: number) => {
      c.save();
      c.translate(cx, cy);
      c.rotate(rotation);
      c.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
      c.lineWidth = Math.max(1.2, r / 5);
      c.lineCap = "round";
      
      c.beginPath();
      // Draw 6 branches
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        const x2 = Math.cos(angle) * r;
        const y2 = Math.sin(angle) * r;
        c.moveTo(0, 0);
        c.lineTo(x2, y2);
        
        // Secondary delicate branches for snowflake aesthetic
        const branchLength = r * 0.35;
        const bx = Math.cos(angle) * (r * 0.55);
        const by = Math.sin(angle) * (r * 0.55);
        
        // Side branch left
        c.moveTo(bx, by);
        c.lineTo(
          bx + Math.cos(angle + Math.PI / 4) * branchLength,
          by + Math.sin(angle + Math.PI / 4) * branchLength
        );
        
        // Side branch right
        c.moveTo(bx, by);
        c.lineTo(
          bx + Math.cos(angle - Math.PI / 4) * branchLength,
          by + Math.sin(angle - Math.PI / 4) * branchLength
        );
      }
      c.stroke();
      c.restore();
    };

    const drawBalloon = (
      c: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      w: number,
      h: number,
      color: string,
      opacity: number,
      stringLen: number,
      swayPhase: number
    ) => {
      c.save();
      
      // Setup translucent coloring
      c.fillStyle = color;
      c.globalAlpha = opacity;
      
      // 1. Balloon main balloon body (curved egg shape)
      c.beginPath();
      c.moveTo(cx, cy - h / 2); // Start at the top center
      
      // Right half
      c.bezierCurveTo(
        cx + w / 1.1, cy - h / 2, // top right weight
        cx + w / 1.1, cy + h / 4, // lower right bulging
        cx, cy + h / 2           // bottom tip
      );
      
      // Left half
      c.bezierCurveTo(
        cx - w / 1.1, cy + h / 4, // lower left bulging
        cx - w / 1.1, cy - h / 2, // top left weight
        cx, cy - h / 2           // top center
      );
      c.fill();

      // 2. Balloon tie knot at bottom
      const knotSize = w / 6;
      c.beginPath();
      c.moveTo(cx, cy + h / 2);
      c.lineTo(cx - knotSize, cy + h / 2 + knotSize * 0.8);
      c.lineTo(cx + knotSize, cy + h / 2 + knotSize * 0.8);
      c.closePath();
      c.fill();

      // 3. Highlight reflection (creating high-fidelity 3D volume)
      c.beginPath();
      c.ellipse(
        cx - w / 3.5, 
        cy - h / 5, 
        w / 7, 
        h / 6, 
        -Math.PI / 10, 
        0, 
        2 * Math.PI
      );
      c.fillStyle = "rgba(255, 255, 255, 0.35)";
      c.fill();

      // 4. Thread string dangles with smooth wavy lines
      c.beginPath();
      c.moveTo(cx, cy + h / 2 + knotSize * 0.8);
      
      const waveOffset = Math.sin(swayPhase) * 12;
      const cpX1 = cx + waveOffset;
      const cpY1 = cy + h / 2 + stringLen * 0.4;
      const cpX2 = cx - waveOffset;
      const cpY2 = cy + h / 2 + stringLen * 0.7;
      const destX = cx + waveOffset * 0.5;
      const destY = cy + h / 2 + stringLen;

      c.bezierCurveTo(cpX1, cpY1, cpX2, cpY2, destX, destY);
      c.strokeStyle = "rgba(255, 255, 255, 0.25)";
      c.lineWidth = 1.2;
      c.stroke();

      c.restore();
    };

    // Main animation runner
    const tick = () => {
      // Get internal dimensions safely
      const width = canvas.width / (window.devicePixelRatio || 1);
      const height = canvas.height / (window.devicePixelRatio || 1);

      ctx.clearRect(0, 0, width, height);

      const currentEffect = activeEffectRef.current;
      const isSpawning = isSpawningRef.current;

      // --- SNOWFLAKE LOGIC ---
      if (currentEffect === "snowflakes" && isSpawning) {
        // High quality spawn density control (approx. 1 spawn check per frame)
        if (Math.random() < 0.35) {
          const size = 6 + Math.random() * 7; // Medium size (6px to 13px radius)
          snowflakesRef.current.push({
            id: nextParticleId.current++,
            x: Math.random() * width,
            y: -20,
            radius: size,
            speedY: 1.2 + Math.random() * 1.8,
            speedX: -0.5 + Math.random() * 1.0,
            density: 0.5 + Math.random() * 1.5,
            opacity: 0.4 + Math.random() * 0.6,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: -0.015 + Math.random() * 0.03
          });
        }
      }

      // Render/update snowflakes
      snowflakesRef.current = snowflakesRef.current.filter((flake) => {
        // Apply wind-drift formulas & descend
        flake.y += flake.speedY;
        flake.x += flake.speedX + Math.sin(flake.y / 30) * 0.4;
        flake.rotation += flake.rotationSpeed;

        // If spawning stopped, slowly fade out to prevent jarring disappearance
        if (!isSpawning) {
          flake.opacity -= 0.007; // Fades out gently over ~1.5 sec
        }

        const isVisible = flake.y < height + 30 && flake.x > -30 && flake.x < width + 30 && flake.opacity > 0;
        if (isVisible) {
          drawSnowflake(ctx, flake.x, flake.y, flake.radius, flake.opacity, flake.rotation);
        }
        return isVisible;
      });

      // --- BALLOON LOGIC ---
      if (currentEffect === "balloons" && isSpawning) {
        // Spawn index rate control
        if (Math.random() < 0.12) {
          const bWidth = 24 + Math.random() * 10; // Medium widths (24px to 34px)
          const bHeight = bWidth * (1.18 + Math.random() * 0.15); // Naturally proportional height
          const colIndex = Math.floor(Math.random() * BALLOON_COLORS.length);
          
          balloonsRef.current.push({
            id: nextParticleId.current++,
            x: Math.random() * width,
            y: height + bHeight + 40,
            width: bWidth,
            height: bHeight,
            speedY: 1.4 + Math.random() * 1.6, // Natural upward drift speed
            speedX: -0.3 + Math.random() * 0.6,
            swayAmplitude: 4 + Math.random() * 8,
            swayFrequency: 0.01 + Math.random() * 0.015,
            swayPhase: Math.random() * Math.PI * 2,
            color: BALLOON_COLORS[colIndex],
            opacity: 0.85 + Math.random() * 0.15,
            stringLength: 35 + Math.random() * 25
          });
        }
      }

      // Render/update balloons
      balloonsRef.current = balloonsRef.current.filter((balloon) => {
        // Floats upward
        balloon.y -= balloon.speedY;
        // Natural trigonometric side-to-side sway modeling thermal drafts
        balloon.swayPhase += balloon.swayFrequency;
        balloon.x += balloon.speedX + Math.sin(balloon.swayPhase) * (balloon.swayAmplitude * 0.08);

        // Gentle fade if period has exhausted
        if (!isSpawning) {
          balloon.opacity -= 0.01;
        }

        const isVisible = balloon.y > -balloon.height - balloon.stringLength - 50 && 
                          balloon.x > -100 && 
                          balloon.x < width + 100 && 
                          balloon.opacity > 0;
                          
        if (isVisible) {
          drawBalloon(
            ctx,
            balloon.x,
            balloon.y,
            balloon.width,
            balloon.height,
            balloon.color,
            balloon.opacity,
            balloon.stringLength,
            balloon.swayPhase
          );
        }
        return isVisible;
      });

      // Loop frame
      animationFrameId.current = requestAnimationFrame(tick);
    };

    // Initialize tick loop
    tick();

    // Cleanups
    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, []);

  return (
    <canvas
      id="effect-canvas"
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-10 block"
      style={{ mixBlendMode: "screen" }}
    />
  );
}
