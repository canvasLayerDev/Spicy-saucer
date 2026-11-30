"use client";

import { useId, useRef } from "react";
import { gsap, useGSAP, mq } from "@/lib/gsap";
import { bundle, sauces } from "@/data/site";
import { formatPrice } from "@/lib/format";
import { FitHeadline } from "@/components/ui/FitHeadline";
import { AddToBag } from "@/components/ui/AddToBag";
import { Bottle } from "@/components/art/Bottle";
import { Burst } from "@/components/art/Star";

const tilt = [-10, -3, 4, 11];

/** The box of all four. Sits on the second ink so it reads as an offer. */
export function BundleBand() {
  const root = useRef<HTMLElement>(null);
  const titleId = useId();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(mq.motion, () => {
        const scrub = {
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        };
        // The seal turns and the bottles fan out as the band passes.
        gsap.to("[data-burst-shape]", { rotate: 200, ease: "none", scrollTrigger: scrub });
        gsap.utils.toArray<HTMLElement>("[data-fan]").forEach((el, i) => {
          gsap.fromTo(
            el,
            { rotate: 0, yPercent: 14 },
            { rotate: tilt[i], yPercent: -6, ease: "none", scrollTrigger: { ...scrub, end: "center center" } },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const saving = bundle.fullPrice - bundle.price;

  return (
    <section
      ref={root}
      aria-labelledby={titleId}
      className="rule-y overflow-hidden bg-pop text-stock"
    >
      <div className="px-gutter grid items-center gap-10 py-16 lg:grid-cols-12 lg:py-24">
        <div className="lg:col-span-6">
          <FitHeadline
            id={titleId}
            lines={[
              { text: "The full", size: 0.2 },
              { text: "card", size: 0.34, tone: "ink" },
            ]}
          />
          <p className="mt-6 max-w-[38ch] text-lead">
            {bundle.description} {formatPrice(bundle.price)} for the box,
            instead of {formatPrice(bundle.fullPrice)} bought one by one.
          </p>
          <div className="mt-7">
            <AddToBag
              slug={bundle.slug}
              variantId="box"
              price={bundle.price}
              productName={bundle.name}
              variant="inverse"
              size="lg"
              className="min-w-[17rem]"
            />
          </div>
        </div>

        <div className="relative lg:col-span-6">
          <ul className="flex items-end justify-center gap-[1.5vw] text-ink" aria-hidden="true">
            {sauces.map((sauce) => (
              <li key={sauce.slug} data-fan className="origin-bottom">
                <Bottle sauce={sauce} decorative className="h-[clamp(11rem,24vw,22rem)] w-auto" />
              </li>
            ))}
          </ul>
          <Burst className="display wdth-100 absolute -top-4 right-0 h-28 w-28 rotate-12 text-stock sm:h-36 sm:w-36 lg:-top-10 lg:right-4 lg:h-44 lg:w-44">
            <span className="block text-center text-[1.125rem] leading-[0.9] text-ink sm:text-[1.5rem] lg:text-[1.875rem]">
              Save
              <br />
              {formatPrice(saving)}
            </span>
          </Burst>
        </div>
      </div>
    </section>
  );
}
