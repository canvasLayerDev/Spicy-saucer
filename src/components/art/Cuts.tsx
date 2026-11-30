import type { Cut as CutSpec, CutName } from "@/data/site";

/**
 * Ingredient illustrations, drawn the way a jobbing printer's stock cuts
 * look: one flat colour, one heavy black outline, a single highlight.
 */

const OUTLINE = {
  stroke: "#000",
  strokeWidth: 5,
  strokeLinejoin: "round",
  strokeLinecap: "round",
} as const;

const SHINE = {
  fill: "none",
  stroke: "#fff",
  strokeOpacity: 0.55,
  strokeWidth: 5,
  strokeLinecap: "round",
} as const;

const LEAF = "#2f8f3a";

const shapes: Record<CutName, (color: string) => React.ReactNode> = {
  chili: (color) => (
    <>
      <path
        d="M30 30c14-8 32 0 42 16 10 16 14 32 18 46-16-4-36-10-50-24C28 56 22 40 30 30Z"
        fill={color}
        {...OUTLINE}
      />
      <path d="M21 35c2-10 12-15 21-9-4 7-12 11-21 9Z" fill={LEAF} {...OUTLINE} strokeWidth={4} />
      <path d="M28 26C24 18 22 12 13 8" fill="none" {...OUTLINE} strokeWidth={7} />
      <path d="M46 38c10 4 18 14 22 26" {...SHINE} />
    </>
  ),
  bonnet: (color) => (
    <>
      <path
        d="M50 31c14-10 36-2 38 17 2 14-6 24-12 32-6 10-16 6-20 0-2 8-12 8-14 0-4 8-16 8-20-2C14 68 10 58 12 46c2-18 24-26 38-15Z"
        fill={color}
        {...OUTLINE}
      />
      <path d="M50 31c-6 16-8 34-8 49" fill="none" {...OUTLINE} strokeWidth={3.5} />
      <path d="M50 31c6 16 8 34 6 49" fill="none" {...OUTLINE} strokeWidth={3.5} />
      <path
        d="M50 33l-13-6 5 10-9 5 12 1 5 9 5-9 12-1-9-5 5-10Z"
        fill={LEAF}
        {...OUTLINE}
        strokeWidth={3.5}
      />
      <path d="M50 28c0-8 3-13 9-17" fill="none" {...OUTLINE} strokeWidth={7} />
      <path d="M23 54c1-7 4-12 9-15" {...SHINE} />
    </>
  ),
  lime: (color) => (
    <>
      <circle cx="50" cy="50" r="40" fill="#2f8f3a" {...OUTLINE} />
      <circle cx="50" cy="50" r="30" fill={color} stroke="#000" strokeWidth={3} />
      <g stroke="#000" strokeWidth={3} strokeLinecap="round">
        <path d="M50 22v56" />
        <path d="M25.8 36l48.4 28" />
        <path d="M25.8 64l48.4-28" />
      </g>
      <circle cx="50" cy="50" r="5" fill="#000" />
    </>
  ),
  mango: (color) => (
    <>
      <path
        d="M20 60c-4-24 16-44 40-40 24 3 34 28 22 48-12 22-56 22-62-8Z"
        fill={color}
        {...OUTLINE}
      />
      <path d="M60 20c2-10 14-16 28-12-2 12-14 18-28 12Z" fill={LEAF} {...OUTLINE} />
      <path d="M34 44c4-8 11-13 20-14" {...SHINE} />
    </>
  ),
  tomato: (color) => (
    <>
      <path
        d="M50 28c24-8 44 12 40 34-4 20-22 30-40 28-18 2-36-8-40-28-4-22 16-42 40-34Z"
        fill={color}
        {...OUTLINE}
      />
      <path
        d="M50 30l-16-9 5 14-14 5 15 4-4 13 14-10 14 10-4-13 15-4-14-5 5-14Z"
        fill={LEAF}
        {...OUTLINE}
        strokeWidth={4}
      />
      <path d="M22 58c1-8 5-14 11-17" {...SHINE} />
    </>
  ),
  garlic: (color) => (
    <>
      <path
        d="M50 12c2 12 10 18 22 30 18 18 10 46-22 46S10 60 28 42c12-12 20-18 22-30Z"
        fill={color}
        {...OUTLINE}
      />
      <path d="M50 30c-8 18-8 40-2 58" fill="none" {...OUTLINE} strokeWidth={4} />
      <path d="M50 30c10 18 10 40 6 58" fill="none" {...OUTLINE} strokeWidth={4} />
    </>
  ),
  plum: (color) => (
    <>
      <path
        d="M50 24c24-2 40 16 38 38-2 20-18 30-38 30S14 82 12 62c-2-22 14-40 38-38Z"
        fill={color}
        {...OUTLINE}
      />
      <path d="M50 24c-6 16-6 36-2 52" fill="none" {...OUTLINE} strokeWidth={4} />
      <path d="M50 24c0-8 3-13 9-16" fill="none" {...OUTLINE} strokeWidth={6} />
      <path d="M59 9c8-6 20-5 28 2-8 8-20 7-28-2Z" fill={LEAF} {...OUTLINE} strokeWidth={4} />
      <path d="M24 56c1-8 5-14 12-17" {...SHINE} />
    </>
  ),
};

export function Cut({ cut, className }: { cut: CutSpec; className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={className}
      style={{ overflow: "visible" }}
    >
      {shapes[cut.name](cut.color)}
    </svg>
  );
}
