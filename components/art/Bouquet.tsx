function Rose({ x, y, r, c, d, p }: { x: number; y: number; r: number; c: string; d: string; p: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={c} />
      <circle r={r} fill={`url(#${p}-shade)`} />
      <path
        d={`M ${-r * 0.15} ${-r * 0.1} a ${r * 0.25} ${r * 0.25} 0 1 1 ${r * 0.35} ${r * 0.2} a ${r * 0.45} ${r * 0.45} 0 1 1 ${-r * 0.75} ${-r * 0.35} a ${r * 0.65} ${r * 0.65} 0 1 1 ${r * 1.15} ${r * 0.45}`}
        fill="none"
        stroke={d}
        strokeWidth={r * 0.09}
        strokeLinecap="round"
        opacity="0.8"
      />
      <ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.25} ry={r * 0.15} fill="#fff" opacity="0.3" />
    </g>
  );
}

function Lavender({ x, y, h, rot, c = "#8f5cf0" }: { x: number; y: number; h: number; rot: number; c?: string }) {
  const buds = Math.round(h / 9);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <line x1="0" y1="0" x2="0" y2={h + 40} stroke="#5f8f73" strokeWidth="2" />
      {Array.from({ length: buds }, (_, i) => (
        <g key={i} transform={`translate(0 ${i * 9})`}>
          <ellipse cx={-3.5} cy="0" rx="3.6" ry="5" fill={i % 2 ? c : "#a56bff"} transform="rotate(-25)" />
          <ellipse cx={3.5} cy="3" rx="3.6" ry="5" fill={i % 2 ? "#a56bff" : c} transform="rotate(25)" />
        </g>
      ))}
    </g>
  );
}

export default function Bouquet({ className, id = "bq" }: { className?: string; id?: string }) {
  return (
    <svg viewBox="0 0 200 260" className={className} aria-hidden overflow="visible">
      <defs>
        <radialGradient id={`${id}-shade`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.25" />
          <stop offset="1" stopColor="#3b0f3a" stopOpacity="0.35" />
        </radialGradient>
        <linearGradient id={`${id}-paper`} x1="0" x2="1">
          <stop offset="0" stopColor="#e7dcff" />
          <stop offset="0.5" stopColor="#fbf4ff" />
          <stop offset="1" stopColor="#c9b6ff" />
        </linearGradient>
      </defs>

      <g className="sway">
        {/* leaves */}
        <path d="M60 120 C 20 100, 10 70, 30 60 C 45 80, 55 95, 70 118 Z" fill="#6fa58a" />
        <path d="M140 120 C 180 100, 190 72, 172 60 C 156 80, 146 95, 130 118 Z" fill="#5f8f73" />
        <path d="M100 110 C 90 70, 96 40, 108 30 C 112 60, 110 85, 104 112 Z" fill="#6fa58a" />

        <Lavender x={58} y={20} h={70} rot={-18} />
        <Lavender x={142} y={18} h={72} rot={16} c="#7b3fe4" />
        <Lavender x={100} y={0} h={64} rot={2} />

        {/* baby's breath */}
        {[
          [40, 90], [46, 78], [160, 92], [154, 80], [72, 52], [130, 50], [118, 36], [84, 38],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.2" fill="#fff" opacity="0.9" />
        ))}

        <Rose x={72} y={96} r={22} c="#f25c9a" d="#a2275e" p={id} />
        <Rose x={128} y={94} r={22} c="#a56bff" d="#4c2a9a" p={id} />
        <Rose x={100} y={72} r={25} c="#ff8fc7" d="#c23c7c" p={id} />
        <Rose x={100} y={118} r={20} c="#7b3fe4" d="#3b1a7a" p={id} />
      </g>

      {/* paper cone */}
      <path d="M40 112 L100 250 L160 112 Q100 132 40 112 Z" fill={`url(#${id}-paper)`} stroke="#cdb6f2" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M40 112 L100 250 L72 120 Z" fill="#fff" opacity="0.35" />
      <path d="M160 112 L100 250 L128 122 Z" fill="#7b3fe4" opacity="0.18" />
      {/* bow */}
      <path d="M100 190 C 80 170, 64 180, 74 194 C 82 204, 96 196, 100 190 Z" fill="#f25c9a" />
      <path d="M100 190 C 120 170, 136 180, 126 194 C 118 204, 104 196, 100 190 Z" fill="#f25c9a" />
      <path d="M97 193 L 86 226 M103 193 L 116 224" stroke="#f25c9a" strokeWidth="5" strokeLinecap="round" />
      <circle cx="100" cy="191" r="6" fill="#ff8fc7" />
    </svg>
  );
}
