"use client";

import { useId, useRef } from "react";
import { gsap, useGSAP, mq } from "@/lib/gsap";
import type { Sauce } from "@/data/site";
import { Star } from "@/components/art/Star";

/**
 * "Good on": the foods, set big, in two rows that slide in opposite
 * directions as you scroll past. The real list is read out once for
 * screen readers; the big rows are decoration.
 */
export function GoodOn({ sauce }: { sauce: Sauce }) {
  const root = useRef<HTMLElement>(null);
  const titleId = useId();
  const half = Math.ceil(sauce.goodOn.length / 2);
  const rows = [sauce.goodOn.slice(0, half), sauce.goodOn.slice(half)];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(mq.motion, () => {
        gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row, i) => {
          const from = i % 2 === 0 ? 0 : -28;
          const to = i % 2 === 0 ? -28 : 0;
          gsap.fromTo(
            row,
            { xPercent: from },
            {
              xPercent: to,
              ease: "none",
              scrollTrigger: {
                trigger: root.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby={titleId} className="rule-t overflow-hidden py-14 lg:py-20">
      <h2 id={titleId} className="px-gutter mb-6 text-lead">
        Good on
      </h2>
      <p className="sr-only">{sauce.goodOn.join(", ")}.</p>
      <div aria-hidden="true" className="space-y-3">
        {rows.map((row, r) => (
          <div
            key={r}
            data-row
            className="display flex w-max items-center gap-[0.5em] whitespace-nowrap pl-[var(--gutter)] text-[clamp(3rem,10vw,9rem)] will-change-transform motion-reduce:w-auto motion-reduce:flex-wrap motion-reduce:whitespace-normal motion-reduce:text-[clamp(2rem,6vw,4rem)]"
            style={{ ["--wdth" as string]: r === 0 ? 140 : 62 }}
          >
            {/* Repeated so the row never runs out while it slides. */}
            {[0, 1, 2].map((copy) =>
              row.map((food) => (
                <span
                  key={`${copy}-${food}`}
                  className={
                    copy > 0
                      ? "flex items-center gap-[0.5em] motion-reduce:hidden"
                      : "flex items-center gap-[0.5em]"
                  }
                >
                  {food}
                  <Star className="h-[0.45em] w-[0.45em] text-pop" />
                </span>
              )),
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
