"use client";

import { useId, useRef } from "react";
import { gsap, useGSAP, mq } from "@/lib/gsap";
import { process, sauces } from "@/data/site";
import { FitHeadline } from "@/components/ui/FitHeadline";
import { Bottle } from "@/components/art/Bottle";

/**
 * How a batch is made, in order. On large screens the section pins and
 * the bottle fills as you scroll through the four steps. Elsewhere it's a
 * plain numbered list beside a full bottle.
 */
export function Process() {
  const root = useRef<HTMLElement>(null);
  const titleId = useId();
  // The Uppercut goes through every step, roasting included.
  const sauce = sauces[2];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(mq.desktopMotion, () => {
        const section = root.current!;
        const steps = gsap.utils.toArray<HTMLElement>("[data-step]", section);
        const liquid = section.querySelector("[data-liquid]");
        const count = section.querySelector<HTMLElement>("[data-step-count]")!;

        gsap.set(steps, { opacity: 0.28 });
        gsap.set(steps[0], { opacity: 1 });
        gsap.set(liquid, { scaleY: 0.04, transformOrigin: "50% 100%" });

        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            pin: true,
            start: "top top",
            end: () => `+=${window.innerHeight * 2.2}`,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate(self) {
              const index = Math.min(
                steps.length - 1,
                Math.floor(self.progress * steps.length),
              );
              count.textContent = String(index + 1);
            },
          },
        });

        timeline.to(liquid, { scaleY: 1, duration: steps.length }, 0);
        timeline.to("[data-fill-bottle]", { rotate: 6, duration: steps.length }, 0);
        steps.forEach((step, i) => {
          if (i === 0) return;
          timeline
            .to(steps[i - 1], { opacity: 0.28, duration: 0.25 }, i - 0.12)
            .to(step, { opacity: 1, duration: 0.25 }, i - 0.12);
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
      <div className="px-gutter grid items-center gap-x-16 gap-y-10 py-16 lg:min-h-dvh lg:grid-cols-12 lg:py-12">
        <div className="lg:col-span-7">
          <FitHeadline
            id={titleId}
            lines={[
              { text: "How a batch", size: 0.13 },
              { text: "gets made", size: 0.16, tone: "pop" },
            ]}
          />
          <ol className="mt-8 border-t-[3px] border-ink lg:mt-10">
            {process.map((step, i) => (
              <li
                key={step.title}
                data-step
                className="grid grid-cols-[3.5rem_1fr] gap-x-4 border-b-[3px] border-ink py-5 lg:grid-cols-[5rem_1fr]"
              >
                <span
                  aria-hidden="true"
                  className="display wdth-100 text-[2.5rem] text-pop lg:text-[3.25rem]"
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="display wdth-125 text-[1.5rem] lg:text-[1.875rem]">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-[50ch]">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div aria-hidden="true" className="relative mx-auto w-full max-w-[18rem] lg:col-span-5 lg:max-w-none">
          <div data-fill-bottle className="mx-auto h-[min(70vh,34rem)] w-fit origin-bottom">
            <Bottle sauce={sauce} decorative className="h-full w-auto" />
          </div>
          <p className="display wdth-100 absolute bottom-0 right-0 hidden text-[1.25rem] lg:motion-safe:block">
            Step <span data-step-count>1</span> of {process.length}
          </p>
        </div>
      </div>
    </section>
  );
}
