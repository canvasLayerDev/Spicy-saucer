"use client";

import { useRef } from "react";
import { gsap, useGSAP, mq } from "@/lib/gsap";
import { transitionState } from "@/lib/transition-state";
import { brand, sauces, ticker } from "@/data/site";
import { FitHeadline } from "@/components/ui/FitHeadline";
import { ButtonLink } from "@/components/ui/Button";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { Ticker } from "@/components/ui/Ticker";
import { Bottle } from "@/components/art/Bottle";

/** How each bottle leans while it stands in the line-up. */
const lean = [-7, 4, -3, 8];

/**
 * The bill. Two lines of type set to the full measure, with the four
 * bottles standing along the bottom like a weigh-in.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(mq.motion, () => {
        const arriving = transitionState.covered ? 0.45 : 0;

        // One page-load sequence: type sets itself (FitHeadline), then the
        // bottles drop into place, then the copy.
        gsap
          .timeline({ delay: 0.45 + arriving })
          .fromTo(
            "[data-hero-drop]",
            { autoAlpha: 0, yPercent: -140, rotate: (i) => (i % 2 ? 24 : -24) },
            {
              autoAlpha: 1,
              yPercent: 0,
              rotate: 0,
              duration: 1.1,
              ease: "bounce.out",
              stagger: 0.1,
            },
          )
          .fromTo(
            "[data-hero-copy]",
            { autoAlpha: 0, y: 28 },
            { autoAlpha: 1, y: 0, duration: 0.8, ease: "expo.out", stagger: 0.1 },
            0.55,
          );

        // The bottles drift at different speeds as the hero scrolls away.
        gsap.utils.toArray<HTMLElement>("[data-hero-rise]").forEach((el, i) => {
          gsap.to(el, {
            yPercent: -10 - i * 7,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        });
      });

      // They also lean away from the pointer, nearer ones further.
      mm.add(`${mq.finePointer} and ${mq.motion}`, () => {
        const movers = gsap.utils
          .toArray<HTMLElement>("[data-hero-float]")
          .map((el, i) => ({
            x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }),
            y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }),
            depth: 14 + i * 9,
          }));
        const onMove = (event: PointerEvent) => {
          const nx = event.clientX / window.innerWidth - 0.5;
          const ny = event.clientY / window.innerHeight - 0.5;
          movers.forEach((m) => {
            m.x(-nx * m.depth);
            m.y(-ny * m.depth * 0.6);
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
    <section ref={root} className="relative overflow-x-clip">
      <div className="px-gutter pt-header">
        <FitHeadline
          as="h1"
          reveal="load"
          className="pt-5 lg:pt-7"
          lines={[
            { text: "Sauce that", size: 0.085 },
            { text: "Hits back", size: 0.19, tone: "pop" },
          ]}
        />

        <div className="grid items-end gap-x-8 gap-y-8 pb-10 pt-6 lg:grid-cols-12 lg:pb-14 lg:pt-0">
          <div className="order-2 lg:order-1 lg:col-span-5 lg:pb-3">
            <p data-hero-copy className="pre max-w-[32ch] text-lead lg:text-large">
              {brand.description}
            </p>
            <div data-hero-copy className="pre mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/shop" size="lg" magnetic>
                Shop the sauces
              </ButtonLink>
              <ButtonLink href="/about" size="lg" variant="outline">
                How it&rsquo;s made
              </ButtonLink>
            </div>
          </div>

          <ul className="order-1 flex items-end justify-between gap-[2vw] lg:order-2 lg:col-span-7 lg:-mt-[6vw] lg:justify-end lg:gap-[2.5vw]">
            {sauces.map((sauce, i) => (
              <li key={sauce.slug} data-hero-float>
                <div data-hero-rise>
                  <div data-hero-drop className="pre">
                    <TransitionLink
                      href={`/shop/${sauce.slug}`}
                      aria-label={`${sauce.name}: ${sauce.madeWith}`}
                      className="group block"
                      style={{ rotate: `${lean[i % lean.length]}deg` }}
                    >
                      <Bottle
                        sauce={sauce}
                        decorative
                        className="h-[clamp(10.5rem,26vw,25rem)] w-auto origin-bottom transition-transform duration-500 ease-snap group-hover:-translate-y-5 group-hover:rotate-[-4deg] group-focus-visible:-translate-y-5"
                      />
                    </TransitionLink>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Ticker items={ticker} />
    </section>
  );
}
