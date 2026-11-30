"use client";

import { Suspense, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, useGSAP, mq, prefersReducedMotion } from "@/lib/gsap";
import { brand, nav } from "@/data/site";
import { useBag } from "@/components/providers/BagProvider";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { StretchLabel } from "@/components/ui/Button";
import { Star } from "@/components/art/Star";
import { Menu } from "./Menu";

function NavItems({ pathname }: { pathname?: string }) {
  return (
    <>
      {nav.map((item) => {
        const current =
          !!pathname &&
          (pathname === item.href || pathname.startsWith(`${item.href}/`));
        return (
          <li key={item.href}>
            <TransitionLink
              href={item.href}
              aria-current={current ? "page" : undefined}
              className="group display block py-2 text-[1.0625rem] font-extrabold"
            >
              <StretchLabel rest={84}>
                {item.label}
              </StretchLabel>
            </TransitionLink>
          </li>
        );
      })}
    </>
  );
}

/** Reads the URL to mark the current section. Kept apart so it can suspend. */
function NavItemsForPath() {
  return <NavItems pathname={usePathname()} />;
}

export function Header() {
  const root = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const badge = useRef<HTMLSpanElement>(null);
  const lastCount = useRef<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { count, open: openBag } = useBag();

  // Slide away on the way down the page, come back on the way up.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(mq.motion, () => {
        let hidden = false;
        const set = (hide: boolean) => {
          if (hide === hidden) return;
          hidden = hide;
          gsap.to(root.current, {
            yPercent: hide ? -105 : 0,
            duration: hide ? 0.4 : 0.55,
            ease: hide ? "power3.in" : "power3.out",
            overwrite: true,
          });
        };
        const trigger = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate(self) {
            set(self.scroll() > 160 && self.direction > 0);
          },
        });
        return () => trigger.kill();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // Give the bag count a knock whenever something lands in it.
  useGSAP(
    () => {
      const previous = lastCount.current;
      lastCount.current = count;
      if (previous === null || count <= previous || prefersReducedMotion()) return;
      gsap.fromTo(
        badge.current,
        { scale: 1.7, rotate: -12 },
        { scale: 1, rotate: 0, duration: 0.8, ease: "elastic.out(1, 0.4)" },
      );
    },
    { dependencies: [count] },
  );

  return (
    <>
      <header
        ref={root}
        className="rule-b fixed inset-x-0 top-0 z-50 bg-stock text-ink transition-colors duration-300"
      >
        <div className="px-gutter flex h-[var(--header-h)] items-center justify-between gap-3 sm:gap-6">
          <TransitionLink
            href="/"
            aria-label={`${brand.name}, home`}
            className="group flex items-center gap-2 sm:gap-2.5"
          >
            <Star className="h-5 w-5 text-pop transition-transform duration-500 ease-snap group-hover:rotate-[72deg] max-[359px]:hidden sm:h-6 sm:w-6 lg:h-7 lg:w-7" />
            <span className="display wdth-125 translate-y-[0.04em] text-[1.3125rem] sm:wdth-150 sm:text-[1.5rem] lg:text-[1.875rem]">
              {brand.name}
            </span>
          </TransitionLink>

          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-7 lg:gap-10">
              <Suspense fallback={<NavItems />}>
                <NavItemsForPath />
              </Suspense>
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openBag}
              aria-haspopup="dialog"
              aria-label={`Open bag, ${count} ${count === 1 ? "item" : "items"}`}
              className="group display flex h-11 items-center gap-2 bg-ink pl-3 pr-2 text-[1rem] font-extrabold text-stock transition-colors hover:bg-pop sm:gap-2.5 sm:pl-4"
            >
              <span className="wdth-110 stretchy" aria-hidden="true">
                Bag
              </span>
              <span
                ref={badge}
                aria-hidden="true"
                className="grid h-7 min-w-7 place-items-center bg-stock px-1 text-[0.9375rem] tabular-nums text-ink"
              >
                {count}
              </span>
            </button>
            <button
              ref={menuButton}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              className="frame display wdth-100 stretchy grid h-11 place-items-center px-3 text-[1rem] font-extrabold md:hidden"
              style={{ borderWidth: 3 }}
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      <Menu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        returnFocusTo={menuButton}
      />
    </>
  );
}
