import { forwardRef } from "react";

type Props = {
  box?: string;
  ribbon?: string;
  tag?: string;
  idPrefix?: string;
  className?: string;
};

/**
 * SVG gift box. The lid is a separate group (data-part="lid") so it can be
 * animated away, and rays (data-part="rays") sit behind for the reveal.
 */
const GiftBox = forwardRef<SVGSVGElement, Props>(function GiftBox(
  { box = "#7b3fe4", ribbon = "#ff8fc7", tag, idPrefix = "g", className },
  ref,
) {
  const id = (s: string) => `${idPrefix}-${s}`;
  return (
    <svg ref={ref} viewBox="0 0 240 250" className={className} aria-hidden overflow="visible">
      <defs>
        <linearGradient id={id("body")} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={box} stopOpacity="1" />
          <stop offset="1" stopColor="#2a1250" stopOpacity="1" />
        </linearGradient>
        <linearGradient id={id("lid")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="0.25" stopColor={box} />
          <stop offset="1" stopColor={box} />
        </linearGradient>
        <linearGradient id={id("rib")} x1="0" x2="1">
          <stop offset="0" stopColor={ribbon} />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="1" stopColor={ribbon} />
        </linearGradient>
        <radialGradient id={id("ray")} gradientUnits="userSpaceOnUse" cx="120" cy="112" r="200">
          <stop offset="0" stopColor="#ffd27a" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#ff9ccb" stopOpacity="0.6" />
          <stop offset="1" stopColor="#c9b6ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("glow")}>
          <stop offset="0" stopColor="#fff6d8" />
          <stop offset="0.4" stopColor="#ffd27a" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ff8fc7" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* rays */}
      <g data-part="rays" style={{ transformOrigin: "120px 112px", opacity: 0 }}>
        {Array.from({ length: 14 }, (_, i) => (
          <path
            key={i}
            d="M120 112 L112 -90 L128 -90 Z"
            fill={`url(#${id("ray")})`}
            opacity={i % 2 ? 0.7 : 0.45}
            transform={`rotate(${(i * 360) / 14} 120 112)`}
          />
        ))}
        <circle cx="120" cy="112" r="70" fill={`url(#${id("glow")})`} />
      </g>

      {/* shadow */}
      <ellipse cx="120" cy="236" rx="92" ry="10" fill="#5b2bbf" opacity="0.16" />

      {/* body */}
      <g data-part="body">
        <rect x="38" y="112" width="164" height="118" rx="10" fill={`url(#${id("body")})`} />
        <rect x="38" y="112" width="164" height="14" fill="#000" opacity="0.18" />
        <rect x="108" y="112" width="24" height="118" fill={`url(#${id("rib")})`} />
        {/* polka dots */}
        {[
          [62, 150], [80, 196], [160, 146], [178, 198], [64, 214], [176, 170], [88, 160], [152, 212],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="4" fill="#ffffff" opacity="0.16" />
        ))}
      </g>

      {/* lid */}
      <g data-part="lid" style={{ transformOrigin: "120px 100px" }}>
        <rect x="28" y="86" width="184" height="34" rx="9" fill={`url(#${id("lid")})`} />
        <rect x="106" y="86" width="28" height="34" fill={`url(#${id("rib")})`} />
        {/* bow */}
        <path d="M120 86 C 92 40, 46 52, 70 80 C 82 92, 108 90, 120 86 Z" fill={ribbon} />
        <path d="M120 86 C 148 40, 194 52, 170 80 C 158 92, 132 90, 120 86 Z" fill={ribbon} />
        <path d="M120 86 C 100 62, 76 62, 82 76" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M120 86 C 140 62, 164 62, 158 76" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M114 90 L 96 122 L 106 120 L 110 128 Z" fill={ribbon} />
        <path d="M126 90 L 144 122 L 134 120 L 130 128 Z" fill={ribbon} />
        <ellipse cx="120" cy="86" rx="12" ry="10" fill={ribbon} />
        <ellipse cx="117" cy="83" rx="4" ry="3" fill="#fff" opacity="0.6" />

        {tag && (
          <g transform="rotate(-12 196 112)">
            <path d="M150 94 C 170 100, 184 104, 196 112" stroke="#b893ef" strokeWidth="1.5" fill="none" />
            <g transform="translate(184 108)">
              <path d="M0 10 L14 0 H84 a6 6 0 0 1 6 6 V34 a6 6 0 0 1 -6 6 H14 L0 30 Z" fill="#ffffff" stroke="#e6d6fb" strokeWidth="1.2" />
              <circle cx="10" cy="20" r="3" fill="#c9b6ff" />
              <text x="52" y="26" textAnchor="middle" fontFamily="Caveat, cursive" fontSize="17" fontWeight="700" fill="#4c2a9a">
                {tag}
              </text>
            </g>
          </g>
        )}
      </g>
    </svg>
  );
});

export default GiftBox;
