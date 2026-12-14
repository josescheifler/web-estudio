import React from "react";

// Personaje animado de José, estilo ilustración semirrealista (un poco más que plano, pedido 14/12/2026).
// Rasgos de su foto: pelo negro enrulado con volumen, cara ancha, anteojos rectangulares de marco
// gris oscuro, cejas gruesas, ojos marrones, barba corta tipo "de varios días" y bigote fino.
// Saco azul marino con filo dorado y camisa clara.
// m = volumen de la voz en este cuadro (0..1, de mouth.ts). f = cuadro actual.

const INK = "#1a1020";
const NAVY = "#010144";
const GOLD = "#be9f53";
const SKIN = "#c89270";
const SKIN_LT = "#dcab88";
const SKIN_SH = "#a06a4c";
const HAIR = "#17110d";
const HAIR_HI = "#43352a";
const BEARD = "#2e211a";
const FRAME = "#2f3237";
const SHIRT = "#f7f4ee";

// rulos: posiciones fijas para que el pelo no "tiemble" entre cuadros; radios variados para que no sea un patrón
const BACK: [number, number, number][] = [
  [116, 158, 20], [124, 128, 23], [140, 102, 24], [166, 84, 25], [196, 76, 27], [226, 78, 25],
  [252, 92, 24], [274, 114, 22], [286, 142, 19], [152, 124, 21], [184, 104, 23], [216, 100, 22],
  [246, 116, 21], [158, 70, 17], [236, 64, 18], [198, 56, 19], [118, 182, 15], [286, 170, 14],
];
const FRONT: [number, number, number][] = [
  [140, 132, 15], [162, 120, 16], [186, 114, 15], [210, 112, 16], [234, 118, 15], [258, 128, 14],
  [128, 146, 12], [272, 142, 12],
];
// puntitos de barba (pseudoaleatorios fijos)
const STUBBLE: [number, number][] = Array.from({ length: 260 }, (_, k) => {
  const a = Math.sin(k * 12.9898) * 43758.5453;
  const b = Math.sin(k * 78.233) * 12543.123;
  return [126 + (a - Math.floor(a)) * 148, 214 + (b - Math.floor(b)) * 76];
});

export const Personaje: React.FC<{ m: number; f: number }> = ({ m, f }) => {
  const cyc = f % 105;
  const blink = cyc < 4 || (f % 420 > 108 && f % 420 < 112);
  const open = Math.max(0, m) * 22;
  const mouthW = 34 - m * 6 + Math.sin(f / 2.3) * m * 3;
  const tilt = Math.sin(f / 38) * 2 + m * 1;
  const nod = Math.sin(f / 26) * 2 - m * 2.5;
  const brow = m * 3.5;
  // la mirada se mueve apenas, como alguien que explica
  const look = Math.sin(f / 70) * 1.6;

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{ display: "block" }}>
      <defs>
        <radialGradient id="pj-bg" cx="50%" cy="38%" r="70%">
          <stop offset="0%" stopColor="#16166e" />
          <stop offset="100%" stopColor={NAVY} />
        </radialGradient>
        {/* luz desde arriba a la izquierda */}
        <radialGradient id="pj-skin" cx="40%" cy="38%" r="70%">
          <stop offset="0%" stopColor={SKIN_LT} />
          <stop offset="55%" stopColor={SKIN} />
          <stop offset="100%" stopColor={SKIN_SH} />
        </radialGradient>
        <linearGradient id="pj-jacket" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#15157a" />
          <stop offset="100%" stopColor="#06063f" />
        </linearGradient>
        <radialGradient id="pj-iris" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#6b4325" />
          <stop offset="70%" stopColor="#3e2513" />
          <stop offset="100%" stopColor="#1e120a" />
        </radialGradient>
        <clipPath id="pj-face">
          <path d="M122 150 C122 104 160 92 200 92 C240 92 278 104 278 150 L280 214 C280 262 246 292 200 292 C154 292 120 262 120 214 Z" />
        </clipPath>
        <clipPath id="pj-beard">
          <path d="M120 212 C126 262 160 292 200 292 C240 292 274 262 280 212 C268 232 254 242 238 244 C226 232 174 232 162 244 C146 242 132 232 120 212 Z" />
        </clipPath>
        <filter id="pj-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <rect width="400" height="400" fill="url(#pj-bg)" />

      {/* torso */}
      <g transform={`translate(0 ${-nod * 0.3})`} stroke={INK} strokeWidth={3} strokeLinejoin="round">
        <path d="M40 420 C50 330 110 300 200 300 C290 300 350 330 360 420 Z" fill="url(#pj-jacket)" />
        <path d="M166 302 L200 364 L234 302 Z" fill={SHIRT} />
        <path d="M170 304 L200 340 L230 304" fill="none" stroke="#d8d2c6" strokeWidth={2} />
        <path d="M150 306 L200 370 L178 412 L120 330 Z" fill="#08084c" />
        <path d="M250 306 L200 370 L222 412 L280 330 Z" fill="#08084c" />
        <path d="M150 306 L200 370 M250 306 L200 370" stroke={GOLD} strokeWidth={2.5} fill="none" />
        {/* cuello con sombra bajo la mandíbula */}
        <path d="M172 262 L172 306 C186 318 214 318 228 306 L228 262 Z" fill={SKIN_SH} />
        <path d="M172 270 C190 290 210 290 228 270 L228 262 L172 262 Z" fill="#7d4f37" opacity={0.6} stroke="none" />
      </g>

      {/* cabeza */}
      <g transform={`translate(0 ${nod}) rotate(${tilt} 200 300)`}>
        {/* pelo de atrás */}
        <g fill={HAIR} stroke={INK} strokeWidth={2.5}>
          {BACK.map(([x, y, r], k) => <circle key={k} cx={x} cy={y + 8} r={r} />)}
        </g>
        <g fill="none" stroke={HAIR_HI} strokeWidth={3} strokeLinecap="round" opacity={0.8}>
          {BACK.map(([x, y, r], k) => (
            <path key={k} d={`M${x - r * 0.5} ${y + 8 - r * 0.2} q${r * 0.4} ${-r * 0.55} ${r * 0.85} ${-r * 0.1}`} />
          ))}
        </g>

        {/* orejas */}
        <g stroke={INK} strokeWidth={2.5} fill={SKIN}>
          <ellipse cx="113" cy="202" rx="16" ry="25" />
          <ellipse cx="287" cy="202" rx="16" ry="25" />
        </g>
        <path d="M109 190 C118 196 118 212 111 218" stroke={SKIN_SH} strokeWidth={3.5} fill="none" />
        <path d="M291 190 C282 196 282 212 289 218" stroke={SKIN_SH} strokeWidth={3.5} fill="none" />

        {/* cara con volumen */}
        <path d="M122 150 C122 104 160 92 200 92 C240 92 278 104 278 150 L280 214 C280 262 246 292 200 292 C154 292 120 262 120 214 Z"
          fill="url(#pj-skin)" stroke={INK} strokeWidth={3} />
        <g clipPath="url(#pj-face)">
          {/* sombra del pelo sobre la frente y de los costados */}
          <ellipse cx="200" cy="112" rx="90" ry="22" fill="#6e4330" opacity={0.45} filter="url(#pj-soft)" />
          <ellipse cx="270" cy="210" rx="16" ry="60" fill={SKIN_SH} opacity={0.5} filter="url(#pj-soft)" />
          <ellipse cx="130" cy="210" rx="10" ry="50" fill={SKIN_SH} opacity={0.35} filter="url(#pj-soft)" />
          {/* mejillas apenas rosadas */}
          <ellipse cx="150" cy="222" rx="18" ry="11" fill="#c86a5a" opacity={0.18} filter="url(#pj-soft)" />
          <ellipse cx="250" cy="222" rx="18" ry="11" fill="#c86a5a" opacity={0.18} filter="url(#pj-soft)" />
          {/* barba: sombra base + textura de puntitos */}
          <path d="M120 212 C126 262 160 292 200 292 C240 292 274 262 280 212 C268 232 254 242 238 244 C226 232 174 232 162 244 C146 242 132 232 120 212 Z"
            fill={BEARD} opacity={0.42} />
          <g fill={BEARD} opacity={0.55} clipPath="url(#pj-beard)">
            {STUBBLE.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={1.3} />)}
          </g>
        </g>

        {/* bigote fino */}
        <path d="M170 238 C181 230 194 231 200 235 C206 231 219 230 230 238 C220 237 210 240 200 240 C190 240 180 237 170 238 Z"
          fill={BEARD} opacity={0.8} />

        {/* boca */}
        <g transform="translate(200 254)">
          {open < 2.5 ? (
            <g>
              <path d={`M${-mouthW / 2} 0 Q0 4 ${mouthW / 2} 0`} stroke="#5a2a22" strokeWidth={3} fill="none" strokeLinecap="round" />
              {/* labio inferior */}
              <path d={`M${-mouthW / 2 + 5} 3 Q0 12 ${mouthW / 2 - 5} 3`} stroke="#b0685a" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
            </g>
          ) : (
            <g>
              <ellipse cx="0" cy={open / 2 - 1} rx={mouthW / 2} ry={open / 2 + 2.5} fill="#4a1818" stroke="#5a2a22" strokeWidth={2.5} />
              <rect x={-mouthW / 2 + 6} y={-2} width={mouthW - 12} height={Math.min(5, open / 3)} rx={2} fill="#f2ece2" />
              <ellipse cx="0" cy={open - 1} rx={mouthW / 3.4} ry={Math.min(4.5, open / 4)} fill="#b4524b" />
              <path d={`M${-mouthW / 2 + 2} ${open + 2} Q0 ${open + 9} ${mouthW / 2 - 2} ${open + 2}`} stroke="#b0685a" strokeWidth={3} fill="none" strokeLinecap="round" />
            </g>
          )}
        </g>

        {/* nariz con volumen: puente en sombra, punta con luz, aletas */}
        <path d="M206 164 C208 184 214 200 216 210" stroke={SKIN_SH} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.7} />
        <ellipse cx="200" cy="208" rx="11" ry="8" fill={SKIN_LT} opacity={0.6} />
        <path d="M184 212 C186 220 194 222 198 219 M216 212 C214 220 206 222 202 219" stroke="#7d4f37" strokeWidth={3} fill="none" strokeLinecap="round" />

        {/* ojos con párpado, iris y brillo */}
        {[160, 240].map((x) => (
          <g key={x}>
            {blink ? (
              <path d={`M${x - 13} 178 Q${x} 184 ${x + 13} 178`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
            ) : (
              <g>
                <path d={`M${x - 14} 178 Q${x} 166 ${x + 14} 178 Q${x} 188 ${x - 14} 178 Z`} fill="#f4efe8" />
                <circle cx={x + look} cy={178} r={6.5} fill="url(#pj-iris)" />
                <circle cx={x + look} cy={178} r={3} fill="#0d0805" />
                <circle cx={x + look + 2.2} cy={175.5} r={1.7} fill="#fff" />
                {/* párpado superior marcado */}
                <path d={`M${x - 15} 178 Q${x} 165 ${x + 15} 178`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
                <path d={`M${x - 10} 187 Q${x} 190 ${x + 10} 187`} stroke={SKIN_SH} strokeWidth={1.8} fill="none" opacity={0.8} />
              </g>
            )}
          </g>
        ))}

        {/* cejas gruesas con trazos de pelo */}
        <g transform={`translate(0 ${-brow})`}>
          <path d="M134 152 C146 140 170 138 185 147 L183 155 C169 149 151 151 138 159 Z" fill={HAIR} />
          <path d="M266 152 C254 140 230 138 215 147 L217 155 C231 149 249 151 262 159 Z" fill={HAIR} />
          <g stroke={HAIR_HI} strokeWidth={1.2} opacity={0.6}>
            <path d="M146 150 l6 -5 M156 147 l6 -4 M166 146 l6 -3 M234 146 l6 3 M244 147 l6 4 M254 150 l6 5" />
          </g>
        </g>

        {/* anteojos: marco rectangular redondeado, gris oscuro, con reflejo */}
        <g stroke={FRAME} strokeWidth={6.5} fill="rgba(190,210,240,0.10)" strokeLinejoin="round">
          <rect x="126" y="154" width="70" height="50" rx="13" />
          <rect x="204" y="154" width="70" height="50" rx="13" />
          <path d="M196 172 Q200 166 204 172" fill="none" />
          <path d="M126 168 L112 162 M274 168 L288 162" fill="none" />
        </g>
        <g stroke="rgba(255,255,255,0.18)" strokeWidth={1.5} fill="none">
          <rect x="129" y="157" width="64" height="44" rx="10" />
          <rect x="207" y="157" width="64" height="44" rx="10" />
        </g>
        <g stroke="rgba(255,255,255,0.32)" strokeWidth={5} strokeLinecap="round">
          <path d="M138 196 L160 162" />
          <path d="M216 196 L238 162" />
        </g>

        {/* pelo de adelante: masa más rulos sueltos sobre la frente */}
        <path d="M120 152 C116 108 150 90 172 102 C188 90 214 88 230 102 C252 92 286 108 280 152 C270 132 254 126 240 132 C228 120 206 118 196 128 C182 118 160 122 150 134 C138 128 126 138 120 152 Z"
          fill={HAIR} stroke={INK} strokeWidth={2.5} />
        <g fill={HAIR} stroke={INK} strokeWidth={2}>
          {FRONT.map(([x, y, r], k) => <circle key={k} cx={x} cy={y} r={r} />)}
        </g>
        <g fill="none" stroke={HAIR_HI} strokeWidth={2.5} strokeLinecap="round" opacity={0.85}>
          {FRONT.map(([x, y, r], k) => (
            <path key={k} d={`M${x - r * 0.55} ${y - r * 0.1} q${r * 0.45} ${-r * 0.6} ${r * 0.9} ${-r * 0.05}`} />
          ))}
          <path d="M150 104 q8 -8 16 0 M196 90 q8 -8 16 0 M240 100 q8 -8 16 0" />
        </g>
      </g>
    </svg>
  );
};
