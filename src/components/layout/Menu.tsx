"use client";

import { useEffect, useRef, type RefObject } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { brand, nav } from "@/data/site";
import { useScrollLock } from "@/components/providers/SmoothScroll";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { FitHeadline } from "@/components/ui/FitHeadline";
import { Star } from "@/components/art/Star";

type Props = {
  open: boolean;
  onClose: () => void;
  returnFocusTo: RefObject<HTMLElement | null>;
};

const links = [{ label: "Home", href: "/" }, ...nav];

/** Full-screen menu for small screens. Each link is set to the full width. */
export function Menu({ open, onClose, returnFocusTo }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const wasOpen = useRef(false);

  useScrollLock(open);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const reduced = prefersReducedMotion();
      timeline.current = gsap
        .timeline({ paused: true, defaults: { ease: "power4.inOut" } })
        .set(el, { visibility: "visible" })
        .fromTo(
          el,
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: reduced ? 0 : 0.7 },
        )
        .fromTo(
          "[data-menu-link]",
          { yPercent: 60, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: reduced ? 0 : 0.7,
            ease: "expo.out",
            stagger: reduced ? 0 : 0.07,
          },
          reduced ? 0 : 0.35,
        )
        .fromTo(
          "[data-menu-foot]",
          { opacity: 0 },
          { opacity: 1, duration: reduced ? 0 : 0.4, ease: "none" },
          "<0.2",
        );
      timeline.current.eventCallback("onReverseComplete", () => {
        gsap.set(el, { visibility: "hidden" });
      });
    },
    { scope: root },
  );

  useEffect(() => {
    const tl = timeline.current;
    if (!tl) return;
    if (open) {
      wasOpen.current = true;
      tl.timeScale(1).play();
      closeButton.current?.focus({ preventScroll: true });
    } else if (wasOpen.current) {
      wasOpen.current = false;
      tl.timeScale(1.6).reverse();
      returnFocusTo.current?.focus({ preventScroll: true });
    }
  }, [open, returnFocusTo]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    // Close if the screen grows past the point where the menu button exists.
    const wide = window.matchMedia("(min-width: 768px)");
    const onWide = () => {
      if (wide.matches) onClose();
    };
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open, onClose]);

  return (
    <div
      ref={root}
      id="site-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      inert={!open}
      data-lenis-prevent
      className="invisible fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-ink text-stock"
    >
      <div className="px-gutter flex h-[var(--header-h)] shrink-0 items-center justify-between">
        <span className="flex items-center gap-2.5">
          <Star className="h-6 w-6" />
          <span className="display wdth-150 translate-y-[0.04em] text-[1.5rem]">
            {brand.name}
          </span>
        </span>
        <button
          ref={closeButton}
          type="button"
          onClick={onClose}
          className="display wdth-110 stretchy grid h-11 place-items-center border-[3px] border-stock px-3.5 text-[1rem] font-extrabold"
        >
          Close
        </button>
      </div>

      <nav aria-label="Menu" className="px-gutter flex grow flex-col justify-center py-6">
        <ul className="flex flex-col gap-3">
          {links.map((item) => (
            <li key={item.href} data-menu-link>
              <TransitionLink
                href={item.href}
                onClick={onClose}
                className="block transition-colors hover:text-paper"
              >
                <FitHeadline
                  as="span"
                  reveal="none"
                  lines={[{ text: item.label, size: 0.2 }]}
                />
              </TransitionLink>
            </li>
          ))}
        </ul>
      </nav>

      <div
        data-menu-foot
        className="px-gutter flex shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t-[3px] border-stock py-5 text-small"
      >
        <a href={`mailto:${brand.email}`} className="underline underline-offset-4">
          {brand.email}
        </a>
        <ul className="flex gap-5">
          {brand.social.map((s) => (
            <li key={s.label}>
              <a href={s.href} className="underline underline-offset-4">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
