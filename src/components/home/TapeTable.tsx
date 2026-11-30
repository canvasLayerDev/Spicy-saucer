"use client";

import { useId, useRef } from "react";
import { gsap, useGSAP, mq } from "@/lib/gsap";
import { sauces, tapeStats, themes } from "@/data/site";
import { formatNumber } from "@/lib/format";
import { FitHeadline } from "@/components/ui/FitHeadline";
import { TransitionLink } from "@/components/ui/TransitionLink";

/**
 * Tale of the tape: the four sauces side by side, scored out of ten.
 * It's a real table, so it reads properly with a screen reader. The bars
 * grow once, when the table scrolls into view.
 */
export function TapeTable() {
  const root = useRef<HTMLElement>(null);
  const titleId = useId();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(mq.motion, () => {
        const table = root.current!.querySelector("table");
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: table, start: "top 78%", once: true },
        });
        timeline.from("[data-bar]", {
          scaleX: 0,
          duration: 1.1,
          ease: "expo.out",
          stagger: { each: 0.035, from: "start" },
        });
        // Count the Scoville numbers up alongside the bars.
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const target = Number(el.dataset.count);
          const state = { value: 0 };
          timeline.to(
            state,
            {
              value: target,
              duration: 1.4,
              ease: "power2.out",
              onUpdate: () => {
                el.textContent = formatNumber(Math.round(state.value));
              },
            },
            0.2,
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-theme="paper"
      aria-labelledby={titleId}
      className="rule-y bg-stock"
    >
      <div className="px-gutter py-20 lg:py-28">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <FitHeadline
            id={titleId}
            className="lg:col-span-7"
            lines={[
              { text: "Tale of", size: 0.13 },
              { text: "the tape", size: 0.2 },
            ]}
          />
          <p className="max-w-[40ch] lg:col-span-5 lg:pb-3">
            How the four stack up, scored out of ten by the two people who
            make them. Scoville numbers are measured per batch and move a
            little with the harvest.
          </p>
        </div>

        <table className="mt-12 w-full table-fixed border-collapse lg:mt-16">
          <caption className="sr-only">
            Heat, sweetness, smoke, tang and garlic for each sauce, out of ten
          </caption>
          <colgroup>
            <col className="w-[3.75rem] sm:w-28 lg:w-48" />
          </colgroup>
          <thead>
            <tr className="rule-b">
              <td />
              {sauces.map((sauce) => (
                <th key={sauce.slug} scope="col" className="px-1.5 pb-4 text-left align-bottom sm:px-3">
                  <TransitionLink
                    href={`/shop/${sauce.slug}`}
                    className="display wdth-50 block text-[clamp(1.0625rem,3.2vw,2.75rem)] hover:text-pop sm:wdth-75"
                  >
                    <span className="sr-only">The </span>
                    {sauce.short}
                  </TransitionLink>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tapeStats.map((stat) => (
              <tr key={stat.key} className="border-b-2 border-ink">
                <th
                  scope="row"
                  className="display wdth-75 py-4 pr-2 text-left align-bottom text-[0.875rem] sm:wdth-110 sm:align-middle sm:text-[1.25rem] lg:py-5"
                >
                  {stat.label}
                </th>
                {sauces.map((sauce) => {
                  const value = sauce.tape[stat.key];
                  return (
                    <td key={sauce.slug} className="px-1.5 py-4 align-middle sm:px-3 lg:py-5">
                      <div className="flex flex-col-reverse gap-1 sm:flex-row sm:items-center sm:gap-3">
                        <div
                          className="h-4 border-2 border-ink sm:h-6 sm:grow"
                          aria-hidden="true"
                        >
                          <div
                            data-bar
                            className="h-full origin-left"
                            style={{
                              width: `${value * 10}%`,
                              background: themes[sauce.theme].stock,
                              boxShadow: value > 0 && value < 10 ? "2px 0 0 #000" : undefined,
                            }}
                          />
                        </div>
                        <span className="display wdth-100 shrink-0 text-[0.9375rem] tabular-nums sm:w-[2ch] sm:text-right sm:text-[1.125rem]">
                          {value}
                        </span>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr>
              <th
                scope="row"
                className="display wdth-75 py-4 pr-2 text-left align-bottom text-[0.875rem] sm:wdth-110 sm:align-middle sm:text-[1.25rem] lg:py-5"
              >
                Scoville
              </th>
              {sauces.map((sauce) => (
                <td
                  key={sauce.slug}
                  className="display wdth-50 px-1.5 py-4 text-[clamp(1.0625rem,2.6vw,2.25rem)] tabular-nums sm:wdth-75 sm:px-3 lg:py-5"
                >
                  <span data-count={sauce.scoville}>{formatNumber(sauce.scoville)}</span>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
