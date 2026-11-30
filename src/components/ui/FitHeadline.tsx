"use client";

import { useRef, type ElementType } from "react";
import {
  gsap,
  ScrollTrigger,
  useGSAP,
  prefersReducedMotion,
  queueRefresh,
} from "@/lib/gsap";
import { transitionState } from "@/lib/transition-state";
import { cx } from "@/lib/format";

/**
 * A headline set like a letterpress bill: every line is squeezed or
 * stretched along the font's width axis until it fills the full measure.
 *
 * Each line gets a starting type size (a fraction of the block's width).
 * Short text at a small size comes out wide; long text at a big size comes
 * out condensed. If the width axis runs out (50–150) the size is nudged to
 * finish the fit.
 */

const MIN_WDTH = 50;
const MAX_WDTH = 150;
const FONT = '900 1em "Anybody Variable"';

export type FitLine = {
  text: string;
  /** Starting type size as a fraction of the block width. Default 0.16. */
  size?: number;
  /** Colour of the line. Leave unset to inherit the surrounding text colour. */
  tone?: "ink" | "pop" | "paper" | "stock";
};

type Fitted = { wdth: number; size: number };

const tones: Record<NonNullable<FitLine["tone"]>, string> = {
  ink: "text-ink",
  pop: "text-pop",
  paper: "text-paper",
  stock: "text-stock",
};

function fitLine(line: HTMLElement, width: number, startSize: number): Fitted {
  const inner = line.firstElementChild as HTMLElement;
  line.style.fontSize = `${startSize}px`;

  const widthAt = (wdth: number) => {
    line.style.setProperty("--wdth", String(wdth));
    return inner.getBoundingClientRect().width;
  };

  let lo = MIN_WDTH;
  let hi = MAX_WDTH;
  let wdth: number;

  if (widthAt(hi) <= width) {
    wdth = hi;
  } else if (widthAt(lo) >= width) {
    wdth = lo;
  } else {
    for (let i = 0; i < 9; i++) {
      const mid = (lo + hi) / 2;
      if (widthAt(mid) < width) lo = mid;
      else hi = mid;
    }
    wdth = (lo + hi) / 2;
  }

  // Close the last fraction of a pixel (or the whole gap, if the width
  // axis was clamped) with the type size.
  const measured = widthAt(wdth);
  const size = measured > 0 ? startSize * (width / measured) : startSize;
  line.style.fontSize = `${size}px`;
  return { wdth, size };
}

type Props = {
  as?: ElementType;
  lines: (FitLine | string)[];
  /**
   * "load": set the type as soon as the font is ready.
   * "scroll": set it when the headline scrolls into view.
   * "none": fit only, no animation.
   */
  reveal?: "load" | "scroll" | "none";
  delay?: number;
  className?: string;
  id?: string;
};

export function FitHeadline({
  as: Tag = "h2",
  lines,
  reveal = "scroll",
  delay = 0,
  className,
  id,
}: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;

      const lineEls = gsap.utils.toArray<HTMLElement>(".fit-line", el);
      const inners = lineEls.map((l) => l.firstElementChild as HTMLElement);
      const animate = reveal !== "none" && !prefersReducedMotion();

      // A page coming back from hidden still has its old fit. Hide the
      // headline until it is fitted again so the reveal starts clean.
      if (animate) delete el.dataset.ready;

      let fitted: Fitted[] = [];
      let lastWidth = 0;
      let shown = !animate;
      let timeline: gsap.core.Timeline | null = null;
      let disposed = false;

      const fit = () => {
        const width = el.clientWidth;
        if (!width) return;
        lastWidth = width;
        timeline?.kill();
        timeline = null;
        fitted = lineEls.map((line) =>
          fitLine(line, width, Number(line.dataset.size) * width),
        );
        el.dataset.ready = "";
        if (shown) {
          gsap.set(inners, { yPercent: 0 });
        } else {
          // Parked below the line's clip, squeezed to the narrowest face.
          gsap.set(inners, { yPercent: 112 });
          lineEls.forEach((l) => l.style.setProperty("--wdth", String(MIN_WDTH)));
        }
        queueRefresh();
      };

      const play = () => {
        if (shown || disposed) return;
        shown = true;
        const arriving = transitionState.covered ? 0.45 : 0;
        timeline = gsap.timeline({ delay: delay + arriving });
        lineEls.forEach((line, i) => {
          const at = i * 0.1;
          timeline!
            .to(inners[i], { yPercent: 0, duration: 0.9, ease: "expo.out" }, at)
            .fromTo(
              line,
              { "--wdth": MIN_WDTH },
              { "--wdth": fitted[i].wdth, duration: 1.25, ease: "expo.out" },
              at + 0.05,
            );
        });
      };

      let trigger: ScrollTrigger | null = null;

      const start = () => {
        if (disposed) return;
        fit();
        if (!animate) return;
        if (reveal === "load") {
          play();
        } else {
          trigger = ScrollTrigger.create({
            trigger: el,
            start: "top 88%",
            once: true,
            onEnter: play,
          });
        }
      };

      // Wait for the display face so the first fit uses real metrics, but
      // never hold the headline back for long.
      const sample = lineEls.map((l) => l.textContent ?? "").join("");
      const fontReady = document.fonts?.load
        ? document.fonts.load(FONT, sample).catch(() => undefined)
        : Promise.resolve();
      const timeout = new Promise((resolve) => setTimeout(resolve, 1500));
      Promise.race([fontReady, timeout]).then(start);

      // If the font arrives after the timeout, fit again with real metrics.
      Promise.resolve(fontReady).then(() => {
        if (!disposed && el.dataset.ready !== undefined) fit();
      });

      const observer = new ResizeObserver(() => {
        if (el.dataset.ready === undefined) return;
        if (Math.abs(el.clientWidth - lastWidth) < 1) return;
        fit();
      });
      observer.observe(el);

      return () => {
        disposed = true;
        observer.disconnect();
        trigger?.kill();
        timeline?.kill();
      };
    },
    { scope: root, dependencies: [reveal, delay, lines.length] },
  );

  return (
    <Tag ref={root} id={id} className={cx("fit display", className)}>
      {lines.map((entry, i) => {
        const line = typeof entry === "string" ? { text: entry } : entry;
        return (
          <span
            key={`${i}-${line.text}`}
            className="fit-line"
            data-size={line.size ?? 0.16}
            style={{ fontSize: `${(line.size ?? 0.16) * 100}cqw` }}
          >
            <span className={cx("fit-inner", line.tone && tones[line.tone])}>
              {line.text}
            </span>
            {/* keeps the lines apart for screen readers and copy/paste */}
            {i < lines.length - 1 ? " " : null}
          </span>
        );
      })}
    </Tag>
  );
}
