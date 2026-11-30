import type { SVGProps } from "react";

const STAR =
  "M50 4l11.2 31.5 33.4.9-26.5 20.4 9.5 32L50 69.9 22.4 88.8l9.5-32L5.4 36.4l33.4-.9z";

/** A five-point printer's star. Sized by its font-size (1em) unless given a class. */
export function Star({
  outline = false,
  className,
  ...props
}: SVGProps<SVGSVGElement> & { outline?: boolean }) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={className ?? "inline-block h-[1em] w-[1em]"}
      {...props}
    >
      <path
        d={STAR}
        fill={outline ? "none" : "currentColor"}
        stroke="currentColor"
        strokeWidth={outline ? 7 : 0}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Heat shown as stars: `level` filled out of `max`. */
export function HeatStars({
  level,
  max = 4,
  className,
}: {
  level: number;
  max?: number;
  className?: string;
}) {
  return (
    <span
      role="img"
      aria-label={`Heat ${level} of ${max}`}
      className={className ?? "inline-flex gap-[0.15em]"}
    >
      {Array.from({ length: max }, (_, i) => (
        <Star key={i} outline={i >= level} />
      ))}
    </span>
  );
}

/** A many-pointed seal, the kind that shouts a price on a bill. */
export function Burst({
  points = 18,
  className,
  children,
}: {
  points?: number;
  className?: string;
  children?: React.ReactNode;
}) {
  const coords: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? 50 : 41;
    const a = (Math.PI * i) / points - Math.PI / 2;
    // Rounded so server and client render the same string.
    coords.push(
      `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`,
    );
  }
  return (
    <span className={`relative inline-grid place-items-center ${className ?? ""}`}>
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
        data-burst-shape
      >
        <polygon points={coords.join(" ")} fill="currentColor" />
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
}
