"use client";

import { useRef, type ComponentProps, type ReactNode, type RefObject } from "react";
import { gsap, useGSAP, mq } from "@/lib/gsap";
import { cx } from "@/lib/format";
import { TransitionLink } from "./TransitionLink";

type Variant = "solid" | "outline" | "inverse";
type Size = "md" | "lg";

const base =
  "group relative inline-flex select-none items-center justify-center gap-3 " +
  "font-display font-extrabold uppercase leading-none " +
  "transition-colors duration-200 disabled:opacity-50";

const variants: Record<Variant, string> = {
  // Ink block. The second ink floods it on hover.
  solid: "bg-ink text-stock hover:bg-pop focus-visible:bg-pop",
  outline: "frame text-ink hover:bg-ink hover:text-stock focus-visible:bg-ink focus-visible:text-stock",
  // For use on ink-coloured panels (footer, bag summary).
  inverse: "bg-stock text-ink hover:bg-paper focus-visible:bg-paper",
};

const sizes: Record<Size, string> = {
  md: "min-h-13 px-5 text-[1rem]",
  lg: "min-h-16 px-6 text-[1.125rem]",
};

export function buttonClass(
  variant: Variant = "solid",
  size: Size = "md",
  className?: string,
) {
  return cx(base, variants[variant], sizes[size], className);
}

/**
 * Button text that widens on hover. A hidden copy at full width reserves
 * the space, so the button itself never changes size.
 */
export function StretchLabel({
  children,
  align = "center",
  rest = 92,
}: {
  children: ReactNode;
  align?: "start" | "center";
  /** Width-axis value at rest (50–150). */
  rest?: number;
}) {
  return (
    <span className="relative inline-grid whitespace-nowrap">
      <span
        aria-hidden="true"
        className="invisible col-start-1 row-start-1 [font-stretch:128%]"
      >
        {children}
      </span>
      <span
        style={{ "--wdth-rest": rest } as React.CSSProperties}
        className={cx(
          "stretchy col-start-1 row-start-1 [--wdth:var(--wdth-rest)]",
          "group-hover:[--wdth:128] group-focus-visible:[--wdth:128] group-aria-[current=page]:[--wdth:128]",
          align === "center" ? "justify-self-center" : "justify-self-start",
        )}
      >
        {children}
      </span>
    </span>
  );
}

/** Pulls an element a little way toward the pointer. Mouse users only. */
function useMagnetic(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !enabled) return;
      const mm = gsap.matchMedia();
      mm.add(`${mq.finePointer} and ${mq.motion}`, () => {
        const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
        const move = (event: PointerEvent) => {
          const box = el.getBoundingClientRect();
          xTo((event.clientX - (box.left + box.width / 2)) * 0.22);
          yTo((event.clientY - (box.top + box.height / 2)) * 0.3);
        };
        const leave = () => {
          gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" });
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      });
      return () => mm.revert();
    },
    { dependencies: [enabled] },
  );
}

type CommonProps = {
  variant?: Variant;
  size?: Size;
  magnetic?: boolean;
  /** Extra content after the label, e.g. a price. */
  trailing?: ReactNode;
};

export function Button({
  variant,
  size,
  magnetic = false,
  trailing,
  className,
  children,
  type = "button",
  ...rest
}: CommonProps & ComponentProps<"button">) {
  const ref = useRef<HTMLButtonElement>(null);
  useMagnetic(ref, magnetic);
  return (
    <button ref={ref} type={type} className={buttonClass(variant, size, className)} {...rest}>
      <StretchLabel>{children}</StretchLabel>
      {trailing}
    </button>
  );
}

export function ButtonLink({
  variant,
  size,
  magnetic = false,
  trailing,
  className,
  children,
  href,
  ...rest
}: CommonProps & Omit<ComponentProps<typeof TransitionLink>, "href"> & { href: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  useMagnetic(ref, magnetic);
  return (
    <TransitionLink
      ref={ref}
      href={href}
      className={buttonClass(variant, size, className)}
      {...rest}
    >
      <StretchLabel>{children}</StretchLabel>
      {trailing}
    </TransitionLink>
  );
}
