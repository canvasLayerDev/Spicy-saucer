"use client";

import { useRef } from "react";
import { gsap, useGSAP, mq } from "@/lib/gsap";
import { sauces, type Sauce } from "@/data/site";
import { formatNumber } from "@/lib/format";
import { FitHeadline } from "@/components/ui/FitHeadline";
import { ButtonLink } from "@/components/ui/Button";
import { AddToBag } from "@/components/ui/AddToBag";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { Bottle } from "@/components/art/Bottle";
import { Cut } from "@/components/art/Cuts";
import { HeatStars } from "@/components/art/Star";

/**
 * One sauce on the shop page: a full-width strip in the sauce's own
 * colour. With a mouse, the bottle leans toward the pointer as it moves
 * along the strip.
 */
export function ShopRow({ sauce }: { sauce: Sauce }) {
  const root = useRef<HTMLLIElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${mq.finePointer} and ${mq.motion}`, () => {
        const row = root.current!;
        const bottle = row.querySelector<HTMLElement>("[data-bottle]")!;
        const lean = gsap.quickTo(bottle, "rotation", { duration: 0.7, ease: "power3.out" });
        const lift = gsap.quickTo(bottle, "yPercent", { duration: 0.7, ease: "power3.out" });

        const move = (event: PointerEvent) => {
          const box = row.getBoundingClientRect();
          const across = (event.clientX - box.left) / box.width; // 0 → 1
          lean(gsap.utils.mapRange(0, 1, -16, 16, across));
          lift(-6);
        };
        const leave = () => {
          gsap.to(bottle, {
            rotate: 8,
            yPercent: 0,
            duration: 1.1,
            ease: "elastic.out(1, 0.45)",
            overwrite: true,
          });
        };
        gsap.set(bottle, { rotate: 8 });
        row.addEventListener("pointermove", move);
        row.addEventListener("pointerleave", leave);
        return () => {
          row.removeEventListener("pointermove", move);
          row.removeEventListener("pointerleave", leave);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const first = sauce.variants[0];

  return (
    <li
      ref={root}
      data-theme={sauce.theme}
      className="rule-t relative overflow-hidden bg-stock"
    >
      <div className="px-gutter grid items-center gap-x-10 gap-y-6 py-9 md:grid-cols-12 lg:py-12">
        <div className="md:col-span-8">
          <p className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-small">
            <span className="text-[1.25em]">
              <HeatStars level={sauce.heat} />
            </span>
            <span>
              Heat {sauce.heat} of {sauces.length}, {sauce.heatWord.toLowerCase()}
            </span>
            <span className="tabular-nums opacity-80">
              {formatNumber(sauce.scoville)} Scoville
            </span>
          </p>
          <TransitionLink href={`/shop/${sauce.slug}`} className="block">
            <FitHeadline lines={[{ text: sauce.name, size: 0.17 }]} />
          </TransitionLink>
          <div className="mt-6 grid gap-x-10 gap-y-5 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="text-large font-semibold">{sauce.madeWith}</p>
              <p className="mt-1 max-w-[44ch]">{sauce.blurb}</p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <AddToBag
                slug={sauce.slug}
                variantId={first.id}
                price={first.price}
                productName={sauce.name}
                className="min-w-[13.5rem]"
              />
              <ButtonLink href={`/shop/${sauce.slug}`} variant="outline">
                Details
              </ButtonLink>
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="relative mx-auto h-64 w-full max-w-[20rem] md:col-span-4 md:h-full md:min-h-[19rem]"
        >
          {sauce.cuts.slice(0, 2).map((cut, i) => (
            <Cut
              key={`${cut.name}-${i}`}
              cut={cut}
              className={
                i === 0
                  ? "absolute left-[2%] top-[6%] w-[32%] -rotate-12"
                  : "absolute bottom-[4%] right-[2%] w-[28%] rotate-12"
              }
            />
          ))}
          <div
            data-bottle
            className="absolute inset-y-[-12%] left-1/2 w-[40%] origin-bottom -translate-x-1/2 md:inset-y-[-22%]"
          >
            <Bottle sauce={sauce} decorative className="h-full w-full" />
          </div>
        </div>
      </div>
    </li>
  );
}
