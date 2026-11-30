"use client";

import { useId, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { getSauce, pairings } from "@/data/site";
import { cx } from "@/lib/format";
import { FitHeadline } from "@/components/ui/FitHeadline";
import { ButtonLink } from "@/components/ui/Button";
import { AddToBag } from "@/components/ui/AddToBag";
import { Bottle } from "@/components/art/Bottle";
import { HeatStars } from "@/components/art/Star";

/**
 * "What are you eating?" Pick a food and the matching sauce steps up.
 * The motion here only ever answers a click.
 */
export function PairingPicker() {
  const root = useRef<HTMLElement>(null);
  const titleId = useId();
  const [shown, setShown] = useState(0);
  const [picked, setPicked] = useState(0);
  const busy = useRef(false);
  const lastShown = useRef(0);

  const pairing = pairings[shown];
  const sauce = getSauce(pairing.sauce)!;

  // Bring the new answer in whenever it changes.
  useGSAP(
    () => {
      busy.current = false;
      // Only animate when a pick changed the answer (not on first render,
      // and not when this page comes back from being hidden).
      if (lastShown.current === shown) return;
      lastShown.current = shown;
      if (prefersReducedMotion()) return;
      gsap
        .timeline()
        .fromTo(
          "[data-answer-bottle]",
          { y: 0, yPercent: 30, rotate: 24, opacity: 0 },
          { yPercent: 0, rotate: 0, opacity: 1, duration: 0.9, ease: "elastic.out(1, 0.6)" },
        )
        .fromTo(
          "[data-answer-text] > *",
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, ease: "expo.out", stagger: 0.06 },
          0.08,
        );
    },
    { scope: root, dependencies: [shown], revertOnUpdate: false },
  );

  const choose = (index: number) => {
    if (index === picked || busy.current) return;
    setPicked(index);
    if (prefersReducedMotion()) {
      setShown(index);
      return;
    }
    busy.current = true;
    gsap.to(
      root.current!.querySelectorAll("[data-answer-bottle], [data-answer-text] > *"),
      {
        opacity: 0,
        y: -10,
        duration: 0.18,
        ease: "power2.in",
        stagger: 0.02,
        onComplete: () => setShown(index),
      },
    );
  };

  return (
    <section
      ref={root}
      aria-labelledby={titleId}
      className="px-gutter py-20 lg:py-32"
    >
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <FitHeadline
            id={titleId}
            lines={[
              { text: "What are", size: 0.17 },
              { text: "you eating?", size: 0.19 },
            ]}
          />
          <p className="mt-6 max-w-[40ch]">
            Tell us what&rsquo;s on the plate and we&rsquo;ll tell you which
            bottle to reach for.
          </p>

          <ul className="mt-8 flex flex-wrap gap-2.5" aria-label="Foods">
            {pairings.map((item, i) => (
              <li key={item.food}>
                <button
                  type="button"
                  aria-pressed={i === picked}
                  onClick={() => choose(i)}
                  className={cx(
                    "display wdth-100 stretchy border-[3px] border-ink px-4 py-3 text-[1.0625rem] font-extrabold transition-colors",
                    i === picked
                      ? "wdth-125 bg-ink text-stock"
                      : "hover:wdth-125 hover:bg-ink hover:text-stock",
                  )}
                >
                  {item.food}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div
          data-theme={sauce.theme}
          aria-live="polite"
          className="relative grid min-h-[26rem] grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] items-center gap-4 overflow-hidden border-[length:var(--rule)] border-black bg-stock p-6 transition-colors duration-500 sm:gap-8 sm:p-10 lg:col-span-6"
        >
          <div data-answer-bottle className="mx-auto h-full max-h-[24rem] origin-bottom">
            <Bottle sauce={sauce} decorative className="h-full w-auto max-w-full" />
          </div>
          <div data-answer-text>
            <p className="text-small">On {pairing.food.toLowerCase()}, reach for</p>
            <FitHeadline
              key={sauce.slug}
              as="p"
              reveal="none"
              className="mt-2"
              lines={[{ text: sauce.name, size: 0.2 }]}
            />
            <p className="mt-3 flex items-center gap-2 text-small">
              <HeatStars level={sauce.heat} />
              <span>{sauce.heatWord}</span>
            </p>
            <p className="mt-4 max-w-[34ch]">{pairing.why}</p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <AddToBag
                slug={sauce.slug}
                variantId={sauce.variants[0].id}
                price={sauce.variants[0].price}
                productName={sauce.name}
                className="w-full sm:w-auto sm:min-w-[12.5rem]"
              />
              <ButtonLink
                href={`/shop/${sauce.slug}`}
                variant="outline"
                className="w-full sm:w-auto"
              >
                Details
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
