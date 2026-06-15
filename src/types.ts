/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type EffectType = "snowflakes" | "balloons" | null;

export interface SnowflakeParticle {
  id: number;
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  density: number;
  opacity: number;
  rotation: number;
  rotationSpeed: number;
}

export interface BalloonParticle {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  speedY: number;
  speedX: number;
  swayAmplitude: number;
  swayFrequency: number;
  swayPhase: number;
  color: string;
  opacity: number;
  stringLength: number;
}
