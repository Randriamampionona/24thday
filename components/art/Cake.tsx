"use client";

import { AnimatePresence, motion } from "motion/react";

function Flame({ lit }: { lit: boolean }) {
  return (
    <g>
      <AnimatePresence>
        {lit && (
          <motion.g
            key="flame"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0, transition: { duration: 0.25 } }}
            style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
          >
            <circle cx="0" cy="-14" r="26" fill="url(#cake-flameglow)" />
            <motion.path
              d="M0 -30 C 10 -16, 11 -4, 0 3 C -11 -4, -10 -16, 0 -30 Z"
              fill="url(#cake-flame)"
              animate={{ scaleY: [1, 1.12, 0.94, 1.06, 1], scaleX: [1, 0.92, 1.05, 0.96, 1], rotate: [0, -3, 2, -1, 0] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
              style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
            />
            <path d="M0 -12 C 4 -7, 4 -2, 0 1 C -4 -2, -4 -7, 0 -12 Z" fill="#ffffff" opacity="0.9" />
          </motion.g>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {!lit &&
          [0, 1, 2].map((i) => (
            <motion.circle
              key={`smoke-${i}`}
              cx={0}
              cy={-4}
              r={4 + i * 2}
              fill="#e7dcff"
              initial={{ opacity: 0.55, y: 0, x: 0 }}
              animate={{ opacity: 0, y: -70 - i * 20, x: (i - 1) * 10 }}
              transition={{ duration: 1.8 + i * 0.3, delay: i * 0.15, ease: "easeOut" }}
            />
          ))}
      </AnimatePresence>
    </g>
  );
}

/** Two-tier violet cake with "2" and "4" number candles (or any two digits). */
export default function Cake({
  digits,
  lit,
  onCandle,
  label,
  className,
}: {
  digits: string[];
  lit: boolean[];
  onCandle: (i: number) => void;
  label: string;
  className?: string;
}) {
  const xs = digits.length === 1 ? [130] : [102, 158];
  return (
    <svg viewBox="0 0 260 310" className={className} overflow="visible" role="img" aria-label={label}>
      <defs>
        <linearGradient id="cake-bottom" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8f55f0" />
          <stop offset="1" stopColor="#4c2a9a" />
        </linearGradient>
        <linearGradient id="cake-top" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffa3d2" />
          <stop offset="1" stopColor="#d9468a" />
        </linearGradient>
        <linearGradient id="cake-flame" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.5" stopColor="#ffc35a" />
          <stop offset="1" stopColor="#ff7a59" />
        </linearGradient>
        <radialGradient id="cake-flameglow">
          <stop offset="0" stopColor="#ffd27a" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cake-candle" x1="0" x2="1">
          <stop offset="0" stopColor="#fbf4ff" />
          <stop offset="1" stopColor="#c9b6ff" />
        </linearGradient>
        <pattern id="cake-stripes" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="10" height="10" fill="url(#cake-candle)" />
          <rect width="4" height="10" fill="#ff8fc7" opacity="0.75" />
        </pattern>
      </defs>

      {/* plate */}
      <ellipse cx="130" cy="288" rx="124" ry="12" fill="#5b2bbf" opacity="0.12" />
      <ellipse cx="130" cy="282" rx="128" ry="16" fill="#e4d4fa" />
      <ellipse cx="130" cy="278" rx="118" ry="11" fill="#ffffff" stroke="#e9dcfb" strokeWidth="1" />

      {/* bottom tier */}
      <rect x="28" y="196" width="204" height="82" rx="14" fill="url(#cake-bottom)" />
      <path
        d="M28 210 Q28 196 42 196 H218 Q232 196 232 210 V218 q-8 14 -16 0 t-16 4 t-18 -2 t-16 8 t-18 -6 t-16 2 t-18 10 t-16 -8 t-18 4 t-16 -6 t-16 6 t-12 -2 Z"
        fill="#fbf4ff"
      />
      {[50, 82, 114, 146, 178, 210].map((x, i) => (
        <circle key={x} cx={x} cy={248 + (i % 2) * 10} r="5" fill={i % 2 ? "#ff8fc7" : "#ffd27a"} opacity="0.95" />
      ))}

      {/* top tier */}
      <rect x="62" y="138" width="136" height="64" rx="12" fill="url(#cake-top)" />
      <path
        d="M62 150 Q62 138 74 138 H186 Q198 138 198 150 V156 q-7 12 -14 0 t-14 6 t-14 -4 t-14 8 t-14 -6 t-14 4 t-14 -2 t-14 6 t-12 -4 Z"
        fill="#e7dcff"
      />
      {/* sprinkles */}
      {[
        [80, 176, 20], [98, 186, -30], [120, 174, 60], [142, 188, 10], [164, 176, -50], [184, 186, 30],
      ].map(([x, y, r], i) => (
        <rect key={i} x={x} y={y} width="10" height="3" rx="1.5" fill={["#fbf4ff", "#ffd27a", "#7b3fe4"][i % 3]} transform={`rotate(${r} ${x} ${y})`} />
      ))}

      {/* candles */}
      {digits.map((d, i) => (
        <g key={i} style={{ cursor: lit[i] ? "pointer" : "default" }} onClick={() => lit[i] && onCandle(i)}>
          <rect x={xs[i] - 30} y={40} width="60" height="104" fill="transparent" />
          <text
            x={xs[i]}
            y={140}
            textAnchor="middle"
            fontFamily="'Fraunces Variable', Georgia, serif"
            fontWeight="800"
            fontSize="86"
            fill="url(#cake-stripes)"
            stroke="#ffffff"
            strokeOpacity="0.5"
            strokeWidth="1.5"
            style={{ fontVariationSettings: '"SOFT" 100, "WONK" 0, "opsz" 144' }}
          >
            {d}
          </text>
          <line x1={xs[i]} y1={78} x2={xs[i]} y2={66} stroke="#3b1a7a" strokeWidth="2.4" strokeLinecap="round" />
          <g transform={`translate(${xs[i]} 64)`}>
            <Flame lit={lit[i]} />
          </g>
        </g>
      ))}
    </svg>
  );
}
