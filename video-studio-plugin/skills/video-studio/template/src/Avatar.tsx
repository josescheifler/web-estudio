import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Personaje } from "./Personaje";
import { MOUTH } from "./mouth";

// Narrator badge: José's animated character in a circle, with a gold ring that reacts to the voice.
const NAVY = "#010144", GOLD = "#be9f53", GOLD_L = "#d9c48f";

export const Avatar: React.FC<{ left: number; top: number; size: number; offsetFrames: number }> = ({ left, top, size, offsetFrames }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const i = f - offsetFrames;
  const m = i >= 0 && i < MOUTH.length ? MOUTH[i] : 0;
  const pop = spring({ frame: f - 2, fps, config: { damping: 14, stiffness: 130 } });
  // subtle "speaking" life: slow drift + a small lift when the voice is loud
  const zoom = 1.0 + Math.sin(f / 45) * 0.012 + m * 0.012;
  const dx = Math.sin(f / 60) * 4;
  const dy = Math.cos(f / 52) * 3 - m * 3;
  const ring = 6 + m * 10;
  const bars = Array.from({ length: 36 });
  return (
    <div style={{ position: "absolute", left, top, width: size, height: size, transform: `scale(${Math.min(1, pop)})`, transformOrigin: "center bottom" }}>
      {/* voice-reactive ticks around the badge */}
      <svg width={size} height={size} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {bars.map((_, k) => {
          const a = (k / bars.length) * Math.PI * 2 - Math.PI / 2;
          const wob = 0.5 + 0.5 * Math.sin(f / 3 + k * 1.7);
          const len = 4 + m * 22 * wob;
          const r0 = size / 2 + 8;
          return (
            <line key={k} x1={size / 2 + Math.cos(a) * r0} y1={size / 2 + Math.sin(a) * r0}
              x2={size / 2 + Math.cos(a) * (r0 + len)} y2={size / 2 + Math.sin(a) * (r0 + len)}
              stroke={GOLD_L} strokeWidth={3} strokeLinecap="round" opacity={0.35 + m * 0.6} />
          );
        })}
      </svg>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", background: NAVY,
        boxShadow: `0 0 0 ${ring / 2}px ${GOLD}, 0 0 ${18 + m * 30}px rgba(190,159,83,${0.25 + m * 0.4})` }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${dx * 0.5}px, ${dy * 0.5}px) scale(${zoom})` }}>
          <Personaje m={m} f={f} />
        </div>
      </div>
    </div>
  );
};
