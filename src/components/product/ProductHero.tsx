"use client";

import { useId, useRef, useState } from "react";
import { gsap, useGSAP, mq } from "@/lib/gsap";
import { transitionState } from "@/lib/transition-state";
import { brand, sauces, type Sauce } from "@/data/site";
import { formatNumber, formatPrice, cx } from "@/lib/format";
import { FitHeadline } from "@/components/ui/FitHeadline";
import { AddToBag } from "@/components/ui/AddToBag";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { Bottle } from "@/components/art/Bottle";
import { Cut } from "@/components/art/Cuts";
import { HeatStars } from "@/components/art/Star";

const cutSpots = [
  { className: "left-[-4%] top-[10%] w-[36%]", rotate: -16, depth: 34 },
  { className: "right-[-6%] top-[46%] w-[32%]", rotate: 14, depth: 22 },
  { className: "left-[4%] bottom-[2%] w-[26%]", rotate: 24, depth: 46 },
];

/**
 * Top of a sauce page: the name set to the full width, the bottle standing
 * in front of it, what it tastes like on one side and the buy box on the
 * other.
 */
export function ProductHero({ sauce }: { sauce: Sauce }) {
  const root = useRef<HTMLElement>(null);
  const groupId = useId();
  const [variantId, setVariantId] = useState(sauce.variants[0].id);
  const [qty, setQty] = useState(1);
  const variant = sauce.variants.find((v) => v.id === variantId) ?? sauce.variants[0];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(mq.motion, () => {
        const arriving = transitionState.covered ? 0.45 : 0;
        gsap
          .timeline({ delay: 0.35 + arriving })
          .fromTo(
            "[data-pdp-bottle]",
            { autoAlpha: 0, yPercent: 40, rotate: -18 },
            { autoAlpha: 1, yPercent: 0, rotate: 0, duration: 1.3, ease: "elastic.out(1, 0.6)" },
          )
          .fromTo(
            "[data-pdp-cut]",
            { autoAlpha: 0, scale: 0, rotate: -90 },
            {
              autoAlpha: 1,
              scale: 1,
              rotate: 0,
              duration: 0.9,
              ease: "back.out(2.2)",
              stagger: 0.09,
            },
            0.25,
          )
          .fromTo(
            "[data-pdp-in]",
            { autoAlpha: 0, y: 28 },
            { autoAlpha: 1, y: 0, duration: 0.8, ease: "expo.out", stagger: 0.09 },
            0.3,
          );

        // The bottle turns a little as the hero scrolls away.
        gsap.to("[data-pdp-tilt]", {
          rotate: 9,
          yPercent: -8,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      // Ingredients float against the pointer, each at its own depth.
      mm.add(`${mq.finePointer} and ${mq.motion}`, () => {
        const movers = gsap.utils
          .toArray<HTMLElement>("[data-pdp-float]")
          .map((el) => ({
            x: gsap.quickTo(el, "x", { duration: 1, ease: "power3.out" }),
            y: gsap.quickTo(el, "y", { duration: 1, ease: "power3.out" }),
            depth: Number(el.dataset.depth ?? 20),
          }));
        const onMove = (event: PointerEvent) => {
          const nx = event.clientX / window.innerWidth - 0.5;
          const ny = event.clientY / window.innerHeight - 0.5;
          movers.forEach((m) => {
            m.x(-nx * m.depth);
            m.y(-ny * m.depth);
          });
        };
        window.addEventListener("pointermove", onMove);
        return () => window.removeEventListener("pointermove", onMove);
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="px-gutter pt-header relative overflow-x-clip pb-14 lg:pb-20">
      <nav aria-label="Breadcrumb" className="pt-4 text-small">
        <TransitionLink href="/shop" className="underline underline-offset-4 hover:text-pop">
          All sauces
        </TransitionLink>
      </nav>

      <FitHeadline
        as="h1"
        reveal="load"
        className="pt-3"
        lines={[{ text: sauce.name, size: 0.19 }]}
      />

      <div className="grid gap-x-8 gap-y-10 lg:grid-cols-12">
        {/* What it is */}
        <div className="order-3 lg:order-1 lg:col-span-4 lg:pt-10">
          <p data-pdp-in className="pre flex flex-wrap items-center gap-x-3 gap-y-1 text-small">
            <span className="text-[1.3em]">
              <HeatStars level={sauce.heat} />
            </span>
            <span>
              Heat {sauce.heat} of {sauces.length}, {sauce.heatWord.toLowerCase()}
            </span>
            <span className="tabular-nums">{formatNumber(sauce.scoville)} Scoville</span>
          </p>
          <p data-pdp-in className="pre mt-5 text-large font-semibold">
            {sauce.madeWith}
          </p>
          <p data-pdp-in className="pre mt-3 max-w-[40ch]">
            {sauce.description}
          </p>

          <dl data-pdp-in className="pre mt-8 border-t-[3px] border-ink">
            {sauce.tasting.map((step) => (
              <div
                key={step.when}
                className="grid grid-cols-[5.5rem_1fr] items-baseline gap-3 border-b-[3px] border-ink py-3"
              >
                <dt className="display wdth-125 text-[1rem]">{step.when}</dt>
                <dd>{step.note}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* The bottle */}
        <div
          aria-hidden="true"
          className="relative order-1 mx-auto aspect-[4/5] w-full max-w-[24rem] lg:order-2 lg:col-span-4 lg:-mt-[7vw] lg:max-w-none"
        >
          {sauce.cuts.map((cut, i) => {
            const spot = cutSpots[i % cutSpots.length];
            return (
              <div
                key={`${cut.name}-${i}`}
                data-pdp-float
                data-depth={spot.depth}
                className={cx("absolute aspect-square", spot.className)}
              >
                <div data-pdp-cut className="pre h-full w-full">
                  <Cut
                    cut={cut}
                    className="h-full w-full"
                  />
                </div>
              </div>
            );
          })}
          <div
            data-pdp-float
            data-depth="12"
            className="absolute inset-y-0 left-1/2 w-[44%] -translate-x-1/2"
          >
            <div data-pdp-tilt className="h-full w-full origin-bottom">
              <div data-pdp-bottle className="pre h-full w-full origin-bottom">
                <Bottle sauce={sauce} decorative className="h-full w-full" />
              </div>
            </div>
          </div>
        </div>

        {/* Buy box */}
        <div className="order-2 lg:order-3 lg:col-span-4 lg:pt-10">
          <div data-pdp-in data-theme="paper" className="pre frame bg-stock p-5 sm:p-6">
            <p className="flex items-baseline justify-between gap-4">
              <span className="display wdth-100 text-[3.75rem] tabular-nums">
                {formatPrice(variant.price * qty)}
              </span>
              <span className="text-right text-small">
                {qty > 1 ? `${formatPrice(variant.price)} × ${qty}` : variant.note}
              </span>
            </p>

            <fieldset className="mt-5">
              <legend className="mb-2 text-small">Size</legend>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {sauce.variants.map((option) => {
                  const checked = option.id === variantId;
                  return (
                    <label
                      key={option.id}
                      className={cx(
                        "flex cursor-pointer items-center justify-between gap-3 border-[3px] border-ink px-4 py-3 transition-colors",
                        "has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2",
                        checked ? "bg-ink text-stock" : "hover:bg-ink/10",
                      )}
                    >
                      <input
                        type="radio"
                        name={`${groupId}-size`}
                        value={option.id}
                        checked={checked}
                        onChange={() => setVariantId(option.id)}
                        className="sr-only"
                      />
                      <span className="text-small">{option.label}</span>
                      <span className="display wdth-100 text-[1.125rem] tabular-nums">
                        {formatPrice(option.price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-5 flex flex-wrap items-stretch gap-2.5">
              <QuantityStepper label={sauce.name} value={qty} onChange={setQty} max={12} />
              <AddToBag
                slug={sauce.slug}
                variantId={variant.id}
                price={variant.price}
                qty={qty}
                productName={sauce.name}
                className="min-w-[11.5rem] grow"
              />
            </div>

            <p className="mt-4 text-note">
              Free shipping on orders over {formatPrice(brand.freeShippingOver)}.
              Ships in two working days.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
