import React from "react";
import {
  AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
  delayRender, continueRender, getStaticFiles,
} from "remotion";

// ---------- fonts (local, no network) ----------
import { SERIF, SANS } from "./fonts";
import { Avatar } from "./Avatar";

const C = { navy: "#010144", ink: "#00001f", gold: "#be9f53", goldL: "#d9c48f", white: "#f7f4ee", mute: "rgba(247,244,238,0.7)" };
const ease = Easing.out(Easing.cubic);
const inOut = Easing.inOut(Easing.cubic);
const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- narration: real word timings measured on the voice-over (public/voz.mp3) ----------
import { SCRIPT as RAW } from "./timing";
const VO_OFFSET = 0.3; // voice starts 0.3 s into the video
export const SCRIPT = RAW.map((l) => ({ ...l, t0: l.t0 + VO_OFFSET, t1: l.t1 + VO_OFFSET, words: l.words.map((w) => ({ w: w.w, t: w.t + VO_OFFSET })) }));
const T = Object.fromEntries(SCRIPT.map((x) => [x.id, x])) as Record<string, (typeof SCRIPT)[number]>;
export const TOTAL = s(T.cta.t1 + 2.2);

const norm = (x: string) => x.toLowerCase().replace(/[¿?¡!,.:]/g, "");
// time (s) at which a word of a line is spoken (first word that starts with the given text)
const wordTime = (id: string, word: string) => {
  const l = T[id];
  const q = norm(word.trim()).split(" ")[0];
  const hit = l.words.find((w) => norm(w.w).startsWith(q));
  return hit ? hit.t : l.t0;
};

// ---------- background ----------
const Background: React.FC = () => {
  const f = useCurrentFrame();
  const rot = f / 90;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(110% 70% at 70% 18%, #0c0c66 0%, ${C.navy} 42%, ${C.ink} 100%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.12 }}>
        <g transform="translate(760,520)">
          <circle r={420} fill="none" stroke={C.goldL} strokeWidth={1.2} />
          {Array.from({ length: 9 }).map((_, i) => {
            const ph = rot + (i * Math.PI) / 9;
            return <ellipse key={i} rx={Math.abs(Math.cos(ph)) * 420} ry={420} fill="none" stroke={C.goldL} strokeWidth={1} />;
          })}
          {[-300, -180, -60, 60, 180, 300].map((y) => (
            <ellipse key={y} cy={y} rx={Math.sqrt(420 * 420 - y * y)} ry={14} fill="none" stroke={C.goldL} strokeWidth={0.8} />
          ))}
        </g>
      </svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,31,0) 50%, rgba(0,0,31,0.65) 100%)" }} />
      <AbsoluteFill style={{ opacity: 0.07, backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")" }} />
    </AbsoluteFill>
  );
};

// gold light sweep for scene changes
const Sweep: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [s(at) - 8, s(at) + 10], [0, 1], { ...clamp, easing: inOut });
  if (p <= 0 || p >= 1) return null;
  const x = -600 + p * 2300;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: x, top: -200, width: 220, height: 2400, transform: "rotate(18deg)",
        background: `linear-gradient(90deg, rgba(217,196,143,0) 0%, rgba(217,196,143,0.35) 50%, rgba(217,196,143,0) 100%)` }} />
    </AbsoluteFill>
  );
};

const Eyebrow: React.FC<{ text: string; opacity?: number }> = ({ text, opacity = 1 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: SANS, fontWeight: 500, fontSize: 26, letterSpacing: "0.32em", color: C.gold, opacity }}>
    <div style={{ width: 56, height: 2, background: C.gold }} />
    {text}
  </div>
);
const Gold: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontStyle: "italic", color: C.gold }}>{children}</span>;

// ---------- HOOK ----------
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (d: number) => spring({ frame: f - d, fps, config: { damping: 200, stiffness: 120 } });
  const fob = sp(s(wordTime("hook", "FOB")) - 4);
  const o = sp(s(wordTime("hook", "o")) - 2);
  const cif = sp(s(wordTime("hook", "CIF")) - 4);
  const sub = sp(s(wordTime("hook", "Ojo")));
  const line = interpolate(f, [s(wordTime("hook", "no")), s(wordTime("hook", "no")) + 18], [0, 1], { ...clamp, easing: ease });
  const out = interpolate(f, [s(T.route.t0 - 0.3), s(T.route.t0 + 0.1)], [1, 0], clamp);
  const zoom = interpolate(f, [0, s(T.route.t0 + 0.1)], [1, 1.06]);
  return (
    <AbsoluteFill style={{ opacity: out, transform: `scale(${zoom})` }}>
      <div style={{ position: "absolute", top: 480, left: 90, width: 900 }}>
        <Eyebrow text="INCOTERMS 2020" opacity={sp(0)} />
        <div style={{ marginTop: 30, display: "flex", alignItems: "baseline", gap: 30, fontFamily: SERIF, fontWeight: 300, color: C.white, fontSize: 210, lineHeight: 1 }}>
          <span style={{ opacity: fob, transform: `translateX(${(1 - fob) * -120}px)` }}>FOB</span>
          <span style={{ fontStyle: "italic", color: C.gold, fontSize: 120, opacity: o }}>o</span>
          <span style={{ opacity: cif, transform: `translateX(${(1 - cif) * 120}px)` }}>CIF</span>
        </div>
        <div style={{ marginTop: 40, fontFamily: SERIF, fontWeight: 300, fontSize: 84, color: C.white, opacity: sub, transform: `translateY(${(1 - sub) * 30}px)` }}>
          No es <Gold>lo mismo.</Gold>
        </div>
        <div style={{ marginTop: 24, width: 560 * line, height: 3, background: C.gold }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- ROUTE (persistent through fca/fob/cif) ----------
const RY = 900;
const STOPS = [
  { x: 150, label: "Depósito", word: "depósito" },
  { x: 390, label: "Transportista", word: "transportista" },
  { x: 640, label: "Buque\nen origen", word: "buque" },
  { x: 900, label: "Puerto\nde destino", word: "destino" },
];

// camera keyframes: [time s, zoom, focus x]
const CAM: [number, number, number][] = [
  [T.route.t0, 1.7, 150], [T.route.t0 + 3.0, 1.0, 525],
  [T.fca.t0 + 0.2, 1.0, 525], [T.fca.t0 + 1.2, 1.45, 330],
  [T.fob.t0, 1.45, 330], [T.fob.t0 + 1.0, 1.45, 600],
  [T.cif.t0, 1.45, 600], [T.cif.t0 + 1.2, 1.0, 525],
];
const camAt = (t: number) => {
  if (t <= CAM[0][0]) return { z: CAM[0][1], x: CAM[0][2] };
  for (let i = 0; i < CAM.length - 1; i++) {
    const [t0, z0, x0] = CAM[i], [t1, z1, x1] = CAM[i + 1];
    if (t <= t1) {
      const p = inOut((t - t0) / (t1 - t0));
      return { z: z0 + (z1 - z0) * p, x: x0 + (x1 - x0) * p };
    }
  }
  const l = CAM[CAM.length - 1];
  return { z: l[1], x: l[2] };
};

// ---- cartoon ("dibujito") illustrations: flat shapes, thick dark outline, brand palette ----
const OUT = "#0b0b3a";
const Puff: React.FC<{ x: number; y: number; f: number; seed: number }> = ({ x, y, f, seed }) => {
  const p = ((f + seed * 13) % 45) / 45;
  return <circle cx={x - p * 30} cy={y - p * 60} r={6 + p * 14} fill={C.white} opacity={0.55 * (1 - p)} />;
};
const Truck: React.FC<{ x: number; y: number; f: number; moving: boolean }> = ({ x, y, f, moving }) => {
  const bounce = moving ? Math.abs(Math.sin(f / 3)) * -3 : 0;
  const spin = moving ? f * 14 : 0;
  const Wheel: React.FC<{ cx: number }> = ({ cx }) => (
    <g transform={`translate(${cx},8) rotate(${spin})`}>
      <circle r={13} fill={OUT} /><circle r={6} fill={C.goldL} /><rect x={-1.5} y={-12} width={3} height={8} fill={C.goldL} />
    </g>
  );
  return (
    <g transform={`translate(${x},${y})`}>
      {moving && [0, 1, 2].map((i) => <Puff key={i} x={-62} y={-6 + bounce} f={f} seed={i} />)}
      <g transform={`translate(0,${bounce})`} stroke={OUT} strokeWidth={4} strokeLinejoin="round">
        <rect x={-62} y={-62} width={78} height={60} rx={8} fill={C.gold} />
        <rect x={-52} y={-52} width={58} height={8} rx={4} fill={C.goldL} stroke="none" />
        <path d="M16 -46 h26 q8 0 12 8 l10 18 v18 h-48 z" fill={C.white} />
        <path d="M24 -38 h16 l8 14 h-24 z" fill="#9fc3e8" strokeWidth={3} />
        <circle cx={60} cy={-8} r={4} fill="#ffe39a" strokeWidth={2} />
      </g>
      <Wheel cx={-40} /><Wheel cx={36} />
    </g>
  );
};
const Ship: React.FC<{ x: number; y: number; bob: number; f: number; sailing: boolean }> = ({ x, y, bob, f, sailing }) => (
  <g transform={`translate(${x},${y + bob}) rotate(${bob * 0.8})`}>
    {sailing && [0, 1, 2].map((i) => <Puff key={i} x={30} y={-92} f={f} seed={i} />)}
    <g stroke={OUT} strokeWidth={4} strokeLinejoin="round">
      <rect x={20} y={-92} width={18} height={34} rx={3} fill={C.white} />
      <rect x={20} y={-80} width={18} height={7} fill={C.gold} stroke="none" />
      <rect x={-50} y={-50} width={30} height={26} rx={3} fill={C.gold} />
      <rect x={-18} y={-50} width={30} height={26} rx={3} fill="#c96f53" />
      <rect x={-34} y={-74} width={30} height={24} rx={3} fill={C.goldL} />
      <rect x={16} y={-60} width={34} height={36} rx={4} fill={C.white} />
      <circle cx={27} cy={-44} r={4} fill="#9fc3e8" strokeWidth={2} /><circle cx={40} cy={-44} r={4} fill="#9fc3e8" strokeWidth={2} />
      <path d="M-72 -24 h150 q-6 30 -26 38 h-96 q-20 -8 -28 -38 z" fill="#2b2b8f" />
      <path d="M-66 -12 h138" stroke={C.goldL} strokeWidth={4} />
    </g>
  </g>
);
const Warehouse: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`} stroke={OUT} strokeWidth={4} strokeLinejoin="round">
    <path d="M-60 0 v-62 l60 -34 l60 34 v62 z" fill={C.white} />
    <path d="M-66 -60 l66 -38 l66 38" fill="none" stroke={C.gold} strokeWidth={8} strokeLinecap="round" />
    <rect x={-24} y={-44} width={48} height={44} rx={3} fill={C.gold} />
    {[-34, -24, -14].map((yy) => <line key={yy} x1={-24} x2={24} y1={yy} y2={yy} strokeWidth={2.5} />)}
  </g>
);
const City: React.FC<{ x: number; y: number; show: number }> = ({ x, y, show }) => (
  <g transform={`translate(${x},${y}) scale(${show})`} stroke={OUT} strokeWidth={4} strokeLinejoin="round">
    <rect x={-58} y={-70} width={36} height={70} rx={3} fill={C.goldL} />
    <rect x={-20} y={-104} width={40} height={104} rx={3} fill={C.white} />
    <rect x={22} y={-56} width={36} height={56} rx={3} fill={C.gold} />
    {[-90, -70, -50, -30].map((yy) => <rect key={yy} x={-10} y={yy} width={20} height={9} fill="#9fc3e8" strokeWidth={2} />)}
    <path d="M0 -104 v-26 l26 8 l-26 8" fill="#c96f53" strokeWidth={3} />
  </g>
);
const Crane: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x},${y})`} stroke={OUT} strokeWidth={4} strokeLinejoin="round" opacity={0.95}>
    <rect x={-6} y={-150} width={12} height={150} fill={C.gold} />
    <rect x={-60} y={-160} width={110} height={12} fill={C.gold} />
    <line x1={-48 + Math.sin(f / 20) * 10} y1={-148} x2={-48 + Math.sin(f / 20) * 10} y2={-104} strokeWidth={3} />
    <rect x={-62 + Math.sin(f / 20) * 10} y={-104} width={28} height={18} rx={2} fill="#c96f53" strokeWidth={3} />
  </g>
);

const Route: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const { fps } = useVideoConfig();
  const vis = interpolate(t, [T.route.t0 - 0.1, T.route.t0 + 0.3, T.cif.t1, T.cif.t1 + 0.5], [0, 1, 1, 0], clamp);
  if (vis <= 0) return null;
  const cam = camAt(t);
  const draw = interpolate(t, [T.route.t0 + 0.2, T.route.t1 - 0.4], [0, 1], { ...clamp, easing: inOut });
  const x0 = STOPS[0].x, x3 = STOPS[3].x;
  const routeX = x0 + (x3 - x0) * draw;

  // truck travels depot -> transportista while route draws, then stays
  const tr = interpolate(t, [wordTime("route", "transportista") - 0.9, wordTime("route", "transportista") + 0.2], [0, 1], { ...clamp, easing: inOut });
  const truckX = x0 + (STOPS[1].x - x0) * tr;
  // ship: sits at origin, sails to destination during CIF "hasta destino"
  const sail = interpolate(t, [wordTime("cif", "flete"), wordTime("cif", "destino") + 0.6], [0, 1], { ...clamp, easing: inOut });
  const shipX = STOPS[2].x + (x3 - STOPS[2].x) * sail;
  const bob = Math.sin(f / 9) * 4;

  // responsibility bars
  const fcaBar = interpolate(t, [wordTime("fca", "termina"), wordTime("fca", "termina") + 1.2], [0, 1], { ...clamp, easing: ease });
  const fobBar = interpolate(t, [wordTime("fob", "termina"), wordTime("fob", "termina") + 1.2], [0, 1], { ...clamp, easing: ease });
  const costBar = interpolate(t, [wordTime("cif", "pagás"), wordTime("cif", "destino") + 0.4], [0, 1], { ...clamp, easing: ease });
  const riskBar = interpolate(t, [wordTime("cif", "riesgo"), wordTime("cif", "riesgo") + 1.0], [0, 1], { ...clamp, easing: ease });
  let barTo = 0, barP = 0;
  if (t < T.fob.t0) { barTo = 1; barP = fcaBar; } else if (t < T.cif.t0) { barTo = 2; barP = 0.55 + 0.45 * fobBar; }
  const barW = (STOPS[1].x - x0) * (barTo === 1 ? barP : 0) + (barTo === 2 ? (STOPS[2].x - x0) * barP : 0);

  const focusStop = t >= T.fca.t0 && t < T.fob.t0 ? 1 : t >= T.fob.t0 && t < T.cif.t0 ? 2 : -1;
  const pulse = (f % 40) / 40;

  return (
    <AbsoluteFill style={{ opacity: vis }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0",
        transform: `translate(${540 - cam.x * cam.z}px, ${RY - RY * cam.z}px) scale(${cam.z})` }}>
        <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}>
          {/* water under the sea leg */}
          <path d={Array.from({ length: 14 }).map((_, i) => `${i === 0 ? "M" : "L"}${STOPS[2].x - 40 + i * 25} ${RY + 6 + Math.sin(i + f / 8) * 3}`).join(" ")}
            stroke={C.goldL} strokeWidth={1.2} fill="none" opacity={0.35 * draw} />
          <line x1={x0} y1={RY} x2={routeX} y2={RY} stroke={C.goldL} strokeWidth={2} strokeDasharray="10 10" strokeDashoffset={-f} opacity={0.6} />
          {STOPS.map((st, i) => {
            const ap = spring({ frame: f - s(wordTime("route", st.word)) + 3, fps, config: { damping: 14, stiffness: 160 } });
            return (
              <g key={i} opacity={Math.min(1, ap)}>
                {focusStop === i && <circle cx={st.x} cy={RY} r={14 + pulse * 34} fill="none" stroke={C.gold} strokeWidth={2} opacity={1 - pulse} />}
                <circle cx={st.x} cy={RY} r={13 * ap} fill={C.ink} stroke={C.gold} strokeWidth={3} />
                {st.label.split("\n").map((l, j) => (
                  <text key={j} x={st.x} y={RY + 62 + j * 36} textAnchor="middle" fontFamily={SANS} fontSize={29} fill={C.white} opacity={0.9}>{l}</text>
                ))}
              </g>
            );
          })}
          {/* cartoon scenery */}
          <g opacity={draw > 0 ? 1 : 0}><Warehouse x={x0} y={RY - 34} /></g>
          <g opacity={interpolate(draw, [0.5, 0.7], [0, 1], clamp)}><Crane x={STOPS[2].x + 70} y={RY - 30} f={f} /></g>
          <City x={x3} y={RY - 34} show={spring({ frame: f - s(wordTime("route", "destino")) + 3, fps, config: { damping: 12, stiffness: 150 } })} />
          {tr > 0 && <Truck x={truckX} y={RY - 42} f={f} moving={tr > 0 && tr < 1} />}
          {t >= wordTime("route", "buque") - 0.2 && (
            <g transform={`scale(${Math.min(1, spring({ frame: f - s(wordTime("route", "buque")) + 6, fps, config: { damping: 12, stiffness: 150 } }))})`}
              style={{ transformOrigin: `${shipX}px ${RY}px` }}>
              <Ship x={shipX} y={RY - 30} bob={bob} f={f} sailing={sail > 0 && sail < 1} />
            </g>
          )}
        </svg>
        {/* bars */}
        {barW > 0 && (
          <div style={{ position: "absolute", left: x0, top: RY + 140 }}>
            <div style={{ width: barW, height: 10, borderRadius: 5, background: C.gold, boxShadow: "0 0 18px rgba(190,159,83,0.45)" }} />
            <div style={{ marginTop: 12, marginLeft: Math.max(0, barW - 150), fontFamily: SANS, fontSize: 26, color: C.white, whiteSpace: "nowrap" }}>A tu cargo</div>
          </div>
        )}
        {costBar > 0 && (
          <div style={{ position: "absolute", left: x0, top: RY + 140 }}>
            <div style={{ width: (x3 - x0) * costBar, height: 10, borderRadius: 5, background: C.gold, boxShadow: "0 0 18px rgba(190,159,83,0.45)" }} />
            <div style={{ marginTop: 12, fontFamily: SANS, fontSize: 26, color: C.white, opacity: costBar }}>Costos: flete y seguro hasta destino</div>
          </div>
        )}
        {riskBar > 0 && (
          <div style={{ position: "absolute", left: x0, top: RY + 230 }}>
            <div style={{ width: (STOPS[2].x - x0) * riskBar, height: 10, borderRadius: 5, background: C.white, opacity: 0.85 }} />
            <div style={{ marginTop: 12, fontFamily: SANS, fontSize: 26, color: C.white, opacity: riskBar }}>Riesgo: pasa a bordo, en origen</div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// big term title above the route
const Term: React.FC<{ id: string; term: string; tag: React.ReactNode }> = ({ id, term, tag }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const l = T[id];
  const start = s(l.t0);
  const out = interpolate(f, [s(l.t1) + 2, s(l.t1) + 10], [1, 0], clamp);
  if (f < start - 2 || out <= 0) return null;
  const tagIn = spring({ frame: f - start - 12, fps, config: { damping: 200 } });
  return (
    <div style={{ position: "absolute", top: 300, left: 90, width: 900, opacity: out }}>
      <Eyebrow text="INCOTERM" opacity={tagIn} />
      <div style={{ marginTop: 10, display: "flex", fontFamily: SERIF, fontWeight: 300, fontSize: 200, color: C.white, lineHeight: 1 }}>
        {term.split("").map((ch, i) => {
          const p = spring({ frame: f - start - i * 4, fps, config: { damping: 15, stiffness: 140 } });
          return <span key={i} style={{ display: "inline-block", opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 80}px)` }}>{ch}</span>;
        })}
      </div>
      <div style={{ marginTop: 8, fontFamily: SERIF, fontWeight: 300, fontSize: 54, color: C.white, opacity: tagIn, transform: `translateX(${(1 - tagIn) * 40}px)` }}>{tag}</div>
    </div>
  );
};

const RouteTitle: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [s(T.route.t0 + 0.1), s(T.route.t0 + 0.6), s(T.route.t1), s(T.route.t1 + 0.3)], [0, 1, 1, 0], clamp);
  return <div style={{ position: "absolute", top: 380, left: 90, opacity: a }}>
    <Eyebrow text="EL RECORRIDO DE TU CARGA" />
    <div style={{ marginTop: 26, fontFamily: SERIF, fontWeight: 300, fontSize: 76, color: C.white, lineHeight: 1.05 }}>¿Hasta dónde<br />llega lo <Gold>tuyo</Gold>?</div>
  </div>;
};

// ---------- LESSON ----------
const Lesson: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const l = T.lesson;
  const out = interpolate(f, [s(l.t1) + 2, s(l.t1) + 10], [1, 0], clamp);
  if (f < s(l.t0) - 2 || out <= 0) return null;
  const head = spring({ frame: f - s(l.t0), fps, config: { damping: 200 } });
  const c1 = spring({ frame: f - s(wordTime("lesson", "costos")) + 4, fps, config: { damping: 16, stiffness: 120 } });
  const c2 = spring({ frame: f - s(wordTime("lesson", "riesgos")) + 4, fps, config: { damping: 16, stiffness: 120 } });
  const Card: React.FC<{ p: number; from: number; title: string; body: string; top: number }> = ({ p, from, title, body, top }) => (
    <div style={{ position: "absolute", left: 90, top, width: 900, opacity: Math.min(1, p), transform: `translateX(${(1 - p) * from}px)`,
      borderLeft: `6px solid ${C.gold}`, padding: "26px 34px", background: "rgba(247,244,238,0.05)" }}>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: "0.28em", color: C.gold }}>{title}</div>
      <div style={{ marginTop: 10, fontFamily: SERIF, fontWeight: 300, fontSize: 60, color: C.white }}>{body}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", top: 340, left: 90, width: 900, opacity: head, transform: `translateY(${(1 - head) * 30}px)` }}>
        <Eyebrow text="LO QUE DEFINE EL INCOTERM" />
        <div style={{ marginTop: 26, fontFamily: SERIF, fontWeight: 300, fontSize: 84, color: C.white, lineHeight: 1.05 }}>Dos cosas que <Gold>cambian</Gold> tu precio</div>
      </div>
      <Card p={c1} from={-200} title="COSTOS" body="Qué va en tu precio" top={720} />
      <Card p={c2} from={200} title="RIESGOS" body="Qué asumís en el camino" top={940} />
    </AbsoluteFill>
  );
};

// ---------- CTA ----------
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const l = T.cta;
  if (f < s(l.t0) - 2) return null;
  const a = spring({ frame: f - s(l.t0), fps, config: { damping: 200 } });
  const pill = spring({ frame: f - s(wordTime("cta", "Consultanos")), fps, config: { damping: 14, stiffness: 130 } });
  const shine = ((f - s(wordTime("cta", "Consultanos"))) % 50) / 50;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 520, left: 90, width: 900, opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>
        <Eyebrow text="ANTES DE COTIZAR" />
        <div style={{ marginTop: 30, fontFamily: SERIF, fontWeight: 300, fontSize: 96, lineHeight: 1.04, color: C.white }}>
          ¿Cuál te conviene <Gold>cotizar</Gold>?
        </div>
      </div>
      <div style={{ position: "absolute", top: 900, left: 90, transform: `scale(${0.85 + 0.15 * Math.min(1, pill)})`, transformOrigin: "left center", opacity: Math.min(1, pill) }}>
        <div style={{ position: "relative", overflow: "hidden", border: `2px solid ${C.gold}`, borderRadius: 60, padding: "26px 44px",
          fontFamily: SANS, fontWeight: 500, fontSize: 38, color: C.white }}>
          Consultanos · link en la bio
          <div style={{ position: "absolute", top: 0, left: -200 + shine * 1000, width: 120, height: "100%", transform: "skewX(-20deg)",
            background: "linear-gradient(90deg, rgba(217,196,143,0), rgba(217,196,143,0.35), rgba(217,196,143,0))" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- subtitles (narration) ----------
const CHUNK = 5;
const chunks = SCRIPT.flatMap((l) => {
  const words = l.words.map((w) => w.w);
  const starts = l.words.map((w) => w.t);
  const out: { words: string[]; t0: number; t1: number; wt: number[] }[] = [];
  for (let i = 0; i < words.length; i += CHUNK) {
    const end = words.length - (i + CHUNK) === 1 ? words.length : Math.min(words.length, i + CHUNK);
    out.push({ words: words.slice(i, end), t0: starts[i], t1: end < words.length ? starts[end] : l.t1 + 0.15, wt: starts.slice(i, end) });
    if (end === words.length) break;
  }
  return out;
});

const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const c = chunks.find((x) => t >= x.t0 && t < x.t1);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", top: 1250, left: 90, width: 545, fontFamily: SANS, fontWeight: 600, fontSize: 46, lineHeight: 1.25 }}>
      {c.words.map((w, i) => {
        const on = t >= c.wt[i];
        return <span key={i} style={{ color: on ? C.white : "rgba(247,244,238,0.32)" }}>{w}{i < c.words.length - 1 ? " " : ""}</span>;
      })}
    </div>
  );
};

const Footer: React.FC = () => (
  <div style={{ position: "absolute", top: 1462, left: 90, textAlign: "left", fontFamily: SANS, fontWeight: 500, fontSize: 24, letterSpacing: "0.42em", color: C.goldL, opacity: 0.85 }}>
    ESTUDIO SCHEIFLER
  </div>
);

const hasVoice = () => getStaticFiles().some((x) => x.name === "voz.mp3");
const hasMusic = () => getStaticFiles().some((x) => x.name === "musica.mp3");

// ---------- background music: "Una Tierra Diferente" (Los Musiqueros Entrerrianos) ----------
// Low bed under the voice: rises a bit before the first word and after the last one, fades in/out.
const MUSIC_UP = 0.45;   // with no voice
const MUSIC_DUCK = 0.18; // under the voice
const musicVolume = (f: number) => {
  const vo0 = s(SCRIPT[0].t0), vo1 = s(SCRIPT[SCRIPT.length - 1].t1);
  const duck = interpolate(f, [vo0 - 8, vo0, vo1, vo1 + 12], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const level = MUSIC_UP + (MUSIC_DUCK - MUSIC_UP) * duck;
  const fade = interpolate(f, [0, 12, TOTAL - 40, TOTAL - 2], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return level * fade;
};

export const IncotermsV2: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    <Background />
    <Hook />
    <RouteTitle />
    <Route />
    <Term id="fca" term="FCA" tag={<>Entregás al <Gold>transportista</Gold></>} />
    <Term id="fob" term="FOB" tag={<>Entregás <Gold>a bordo</Gold></>} />
    <Term id="cif" term="CIF" tag={<>Costos hasta destino, <Gold>riesgo en origen</Gold></>} />
    <Lesson />
    <Cta />
    <Sweep at={T.route.t0} /><Sweep at={T.lesson.t0} /><Sweep at={T.cta.t0} />
    <Subtitles />
    <Avatar left={665} top={1170} size={290} offsetFrames={9} />
    <Footer />
    {hasMusic() && <Audio src={staticFile("musica.mp3")} volume={musicVolume} />}
    {hasVoice() && <Audio src={staticFile("voz.mp3")} />}
  </AbsoluteFill>
);
