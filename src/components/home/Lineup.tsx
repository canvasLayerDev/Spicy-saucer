"use client";

import { useId, useRef } from "react";
import { gsap, useGSAP, mq } from "@/lib/gsap";
import { sauces } from "@/data/site";
import { formatNumber } from "@/lib/format";
import { FitHeadline } from "@/components/ui/FitHeadline";
import { ButtonLink } from "@/components/ui/Button";
import { AddToBag } from "@/components/ui/AddToBag";
import { Bottle } from "@/components/art/Bottle";
import { Cut } from "@/components/art/Cuts";
import { HeatStars } from "@/components/art/Star";

/** Where the ingredient cuts sit around each bottle (percent of the stage). */
const cutSpots = [
  { left: "2%", top: "14%", size: "34%", rotate: -14 },
  { left: "66%", top: "52%", size: "30%", rotate: 12 },
  { left: "70%", top: "4%", size: "24%", rotate: 28 },
];

/**
 * The line-up, mildest to hottest. On large screens the section pins and
 * the four posters slide past sideways as you scroll; the header takes on
 * the colour of whichever sauce is on stage. On small screens, and for
 * anyone who prefers reduced motion, the posters simply stack.
 */
export function Lineup() {
  const root = useRef<HTMLElement>(null);
  const titleId = useId();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(mq.desktopMotion, () => {
        const section = root.current!;
        const track = section.querySelector<HTMLElement>("[data-track]")!;
        const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", section);
        const html = document.documentElement;
        const distance = () => track.scrollWidth - window.innerWidth;

        let current = -1;
        const setTheme = (index: number) => {
          if (index === current) return;
          current = index;
          if (index < 0) delete html.dataset.theme;
          else html.dataset.theme = panels[index].dataset.theme;
        };

        const slide = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            pin: true,
            scrub: 0.8,
            start: "top top",
            end: () => `+=${distance()}`,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate(self) {
              setTheme(
                self.isActive
                  ? Math.round(self.progress * (panels.length - 1))
                  : -1,
              );
            },
            onToggle(self) {
              if (!self.isActive) setTheme(-1);
            },
            onLeave: () => setTheme(-1),
            onLeaveBack: () => setTheme(-1),
            // Scrub keeps easing after the pin lets go; clear once it settles.
            onScrubComplete(self) {
              if (!self.isActive) setTheme(-1);
            },
          },
        });

        // Each bottle swings and each cut drifts as its poster crosses the
        // screen, tied to the same sideways movement.
        panels.forEach((panel) => {
          const across = {
            trigger: panel,
            containerAnimation: slide,
            start: "left right",
            end: "right left",
            scrub: true,
          };
          gsap.fromTo(
            panel.querySelector("[data-bottle]"),
            { rotate: -16, xPercent: 26 },
            { rotate: 12, xPercent: -26, ease: "none", scrollTrigger: across },
          );
          panel.querySelectorAll<HTMLElement>("[data-cut]").forEach((cut, i) => {
            gsap.fromTo(
              cut,
              { xPercent: 90 + i * 50, rotate: -30 },
              {
                xPercent: -90 - i * 50,
                rotate: 30,
                ease: "none",
                scrollTrigger: { ...across },
              },
            );
          });
        });

        return () => setTheme(-1);
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby={titleId} className="overflow-x-clip">
      <h2 id={titleId} className="sr-only">
        The line-up, mildest to hottest
      </h2>
      <div data-track className="lg:motion-safe:flex lg:motion-safe:w-max lg:motion-safe:will-change-transform">
        {sauces.map((sauce) => (
          <article
            key={sauce.slug}
            data-panel
            data-theme={sauce.theme}
            className="rule-b relative flex flex-col bg-stock lg:min-h-[40rem] lg:motion-safe:h-dvh lg:motion-safe:w-screen lg:motion-safe:border-b-0"
          >
            <header className="px-gutter flex items-center justify-between gap-4 border-b-[3px] border-ink py-3 text-small lg:py-4 lg:text-body">
              <p className="flex items-center gap-3">
                <span className="text-[1.25em]">
                  <HeatStars level={sauce.heat} />
                </span>
                <span>
                  Heat {sauce.heat} of {sauces.length}, {sauce.heatWord.toLowerCase()}
                </span>
              </p>
              <p className="tabular-nums">{formatNumber(sauce.scoville)} Scoville</p>
            </header>

            <div className="px-gutter grid grow items-center gap-8 py-10 lg:grid-cols-12 lg:py-16 lg:motion-safe:py-0">
              <div className="lg:col-span-7">
                <p className="display wdth-150 mb-2 text-[clamp(1.25rem,2.4vw,2.25rem)]">
                  The
                </p>
                <FitHeadline
                  as="h3"
                  reveal="none"
                  lines={[{ text: sauce.short, size: 0.36 }]}
                />
                <p className="mt-6 max-w-[30ch] text-large font-semibold lg:mt-8">
                  {sauce.madeWith}
                </p>
                <p className="mt-2 max-w-[38ch]">{sauce.blurb}</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <AddToBag
                    slug={sauce.slug}
                    variantId={sauce.variants[0].id}
                    price={sauce.variants[0].price}
                    productName={sauce.name}
                    size="lg"
                    className="min-w-[15rem]"
                  />
                  <ButtonLink href={`/shop/${sauce.slug}`} size="lg" variant="outline">
                    About {sauce.name}
                  </ButtonLink>
                </div>
              </div>

              <div className="relative mx-auto aspect-square w-full max-w-[26rem] lg:col-span-5 lg:max-w-none">
                {sauce.cuts.map((cut, i) => {
                  const spot = cutSpots[i % cutSpots.length];
                  return (
                    <div
                      key={`${cut.name}-${i}`}
                      className="absolute aspect-square"
                      style={{
                        left: spot.left,
                        top: spot.top,
                        width: spot.size,
                        rotate: `${spot.rotate}deg`,
                      }}
                    >
                      <div data-cut className="h-full w-full">
                        <Cut cut={cut} className="h-full w-full" />
                      </div>
                    </div>
                  );
                })}
                <div
                  data-bottle
                  className="absolute inset-y-[-6%] left-1/2 w-[46%] -translate-x-1/2"
                >
                  <Bottle sauce={sauce} decorative className="h-full w-full" />
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
