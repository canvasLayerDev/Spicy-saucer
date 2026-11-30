import { useId } from "react";
import { themes, brand, type Sauce } from "@/data/site";

const BODY =
  "M88 72V150C88 196 40 200 40 256V518Q40 546 68 546H152Q180 546 180 518V256C180 200 132 196 132 150V72Z";

const STAR =
  "M50 4l11.2 31.5 33.4.9-26.5 20.4 9.5 32L50 69.9 22.4 88.8l9.5-32L5.4 36.4l33.4-.9z";

/** Label type is sized by how many letters the name has, then pinned to the
    label width with textLength so every name sits flush left and right. */
function nameType(short: string): { size: number; wdth: number } {
  const n = short.length;
  if (n <= 3) return { size: 64, wdth: 118 };
  if (n <= 4) return { size: 58, wdth: 92 };
  if (n <= 6) return { size: 44, wdth: 72 };
  return { size: 35, wdth: 62 };
}

type BottleProps = {
  sauce: Sauce;
  className?: string;
  /** Hide from assistive tech when the bottle sits next to its own name. */
  decorative?: boolean;
};

/**
 * The Wallop bottle, drawn as a flat printed cut. The outline takes the
 * current text colour; the sauce colour comes from the sauce's theme.
 * `[data-liquid]` is the sauce level, exposed so it can be animated.
 */
export function Bottle({ sauce, className, decorative = false }: BottleProps) {
  const clipId = useId();
  const theme = themes[sauce.theme];
  const type = nameType(sauce.short);
  const paper = "#fff6dc";
  const black = "#000";

  return (
    <svg
      viewBox="0 0 220 560"
      className={className}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : `A bottle of ${sauce.name}`}
      style={{ overflow: "visible" }}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={BODY} />
        </clipPath>
      </defs>

      {/* glass */}
      <path d={BODY} fill={paper} fillOpacity="0.6" />

      {/* sauce */}
      <g clipPath={`url(#${clipId})`}>
        <rect
          data-liquid
          x="30"
          y="168"
          width="160"
          height="390"
          fill={theme.liquid}
          style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
        />
        {/* shine */}
        <path
          d="M58 268V470"
          stroke="#fff"
          strokeOpacity="0.4"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M60 236C63 222 72 212 82 204"
          stroke="#fff"
          strokeOpacity="0.4"
          strokeWidth="8"
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* outline */}
      <path
        d={BODY}
        fill="none"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinejoin="round"
      />

      {/* cap */}
      <rect x="82" y="58" width="56" height="16" rx="4" fill="currentColor" />
      <rect x="76" y="12" width="68" height="50" rx="8" fill="currentColor" />
      <g stroke={theme.stock} strokeOpacity="0.55" strokeWidth="4" strokeLinecap="round">
        <path d="M92 24V50" />
        <path d="M104 24V50" />
        <path d="M116 24V50" />
        <path d="M128 24V50" />
      </g>

      {/* label */}
      <rect x="40" y="292" width="140" height="196" fill={paper} stroke={black} strokeWidth="5" />
      <rect x="40" y="292" width="140" height="40" fill={black} />
      <g
        fontFamily='"Anybody Variable", "Arial Narrow", sans-serif'
        fontWeight="900"
        style={{ textTransform: "uppercase" }}
      >
        <text
          x="52"
          y="321"
          fontSize="25"
          fill={paper}
          textLength="116"
          lengthAdjust="spacingAndGlyphs"
          style={{ fontStretch: "110%" }}
        >
          {brand.name}
        </text>
        <text x="52" y="360" fontSize="19" fill={black} style={{ fontStretch: "150%" }}>
          The
        </text>
        <text
          x="52"
          y="414"
          fontSize={type.size}
          fill={black}
          textLength="116"
          lengthAdjust="spacingAndGlyphs"
          style={{ fontStretch: `${type.wdth}%` }}
        >
          {sauce.short}
        </text>
        <text x="52" y="476" fontSize="13" fill={black} style={{ fontStretch: "125%" }}>
          {sauce.heatWord}
        </text>
      </g>
      <rect x="52" y="424" width="116" height="4" fill={black} />
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={STAR}
          transform={`translate(${52 + i * 24} 434) scale(0.2)`}
          fill={i < sauce.heat ? theme.liquid : "none"}
          stroke={black}
          strokeWidth="9"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
