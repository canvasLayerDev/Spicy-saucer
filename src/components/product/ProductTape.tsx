"use client";

import { useId, useRef } from "react";
import { gsap, useGSAP, mq } from "@/lib/gsap";
import { tapeStats, type Sauce } from "@/data/site";
import { formatNumber } from "@/lib/format";
import { FitHeadline } from "@/components/ui/FitHeadline";

/** One sauce's numbers. Bars grow and the Scoville count runs up once, on arrival. */
export function ProductTape({ sauce }: { sauce: Sauce }) {
  const root = useRef<HTMLElement>(null);
  const titleId = useId();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(mq.motion, () => {
        const counter = root.current!.querySelector<HTMLElement>("[data-count]")!;
        const state = { value: 0 };
        gsap
          .timeline({
            scrollTrigger: { trigger: "[data-bars]", start: "top 80%", once: true },
          })
          .from("[data-bar]", {
            scaleX: 0,
            duration: 1.2,
            ease: "expo.out",
            stagger: 0.09,
          })
          .to(
            state,
            {
              value: sauce.scoville,
              duration: 1.6,
              ease: "power3.out",
              onUpdate: () => {
                counter.textContent = formatNumber(Math.round(state.value));
              },
            },
            0,
          );
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [sauce.scoville] },
  );

  return (
    <section
      ref={root}
      aria-labelledby={titleId}
      className="rule-y bg-ink text-stock"
    >
      <div className="px-gutter grid gap-x-16 gap-y-10 py-16 lg:grid-cols-12 lg:py-24">
        <div className="lg:col-span-5">
          <FitHeadline
            id={titleId}
            lines={[
              { text: "Tale of", size: 0.19 },
              { text: "the tape", size: 0.29 },
            ]}
          />
          <p className="mt-8 text-small">Scoville heat units</p>
          <p className="display wdth-100 text-[clamp(3.5rem,8vw,7rem)] tabular-nums text-paper">
            <span data-count>{formatNumber(sauce.scoville)}</span>
          </p>
          <p className="mt-3 max-w-[36ch] text-small">
            Measured per batch. It moves a little with the harvest.
          </p>
        </div>

        <dl data-bars className="self-center lg:col-span-7">
          {tapeStats.map((stat) => {
            const value = sauce.tape[stat.key];
            return (
              <div
                key={stat.key}
                className="grid grid-cols-[5.5rem_1fr_2.5rem] items-center gap-4 border-b-2 border-stock/40 py-5 first:border-t-2 sm:grid-cols-[8rem_1fr_3rem]"
              >
                <dt className="display wdth-125 text-[1.125rem] sm:text-[1.375rem]">
                  {stat.label}
                </dt>
                <dd className="contents">
                  <span className="block h-6 border-2 border-stock sm:h-8" aria-hidden="true">
                    <span
                      data-bar
                      className="block h-full origin-left bg-stock"
                      style={{ width: `${value * 10}%` }}
                    />
                  </span>
                  <span className="display wdth-100 text-right text-[1.375rem] tabular-nums sm:text-[1.75rem]">
                    {value}
                    <span className="sr-only"> out of 10</span>
                  </span>
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
