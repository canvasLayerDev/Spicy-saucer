"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { brand } from "@/data/site";
import { formatPrice } from "@/lib/format";
import { useBag } from "@/components/providers/BagProvider";
import { useScrollLock } from "@/components/providers/SmoothScroll";
import { Button, ButtonLink } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { Bottle } from "@/components/art/Bottle";
import { Star } from "@/components/art/Star";

/** The bag: a panel that slides in from the right edge. */
export function BagDrawer() {
  const { lines, count, subtotal, toFreeShipping, setQty, remove, isOpen, close } =
    useBag();
  const root = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const meter = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const wasOpen = useRef(false);
  const lastFocus = useRef<HTMLElement | null>(null);
  const [checkoutNote, setCheckoutNote] = useState(false);

  useScrollLock(isOpen);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const reduced = prefersReducedMotion();
      timeline.current = gsap
        .timeline({ paused: true })
        .set(el, { visibility: "visible" })
        .fromTo(
          "[data-backdrop]",
          { opacity: 0 },
          { opacity: 1, duration: reduced ? 0 : 0.4, ease: "none" },
        )
        .fromTo(
          "[data-panel]",
          { xPercent: 104 },
          { xPercent: 0, duration: reduced ? 0 : 0.7, ease: "expo.out" },
          0,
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
    if (isOpen) {
      wasOpen.current = true;
      lastFocus.current = document.activeElement as HTMLElement | null;
      tl.timeScale(1).play();
      closeButton.current?.focus({ preventScroll: true });
      if (!prefersReducedMotion()) {
        gsap.fromTo(
          root.current!.querySelectorAll("[data-line]"),
          { x: 36, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.6, ease: "expo.out", stagger: 0.06, delay: 0.2 },
        );
      }
    } else if (wasOpen.current) {
      wasOpen.current = false;
      tl.timeScale(1.5).reverse();
      lastFocus.current?.focus({ preventScroll: true });
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  // Free-shipping meter follows the subtotal.
  const progress = Math.min(1, subtotal / brand.freeShippingOver);
  const hasLines = lines.length > 0;
  useGSAP(
    () => {
      if (!meter.current) return;
      gsap.to(meter.current, {
        scaleX: progress,
        duration: prefersReducedMotion() ? 0 : 0.8,
        ease: "expo.out",
      });
    },
    { dependencies: [progress, hasLines] },
  );

  const handleClose = () => {
    setCheckoutNote(false);
    close();
  };

  return (
    <div
      ref={root}
      inert={!isOpen}
      className="invisible fixed inset-0 z-[85]"
    >
      <div
        data-backdrop
        onClick={handleClose}
        className="absolute inset-0 bg-black/60"
      />
      <aside
        data-panel
        data-theme="paper"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bag-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-[30rem] flex-col border-l-[length:var(--rule)] border-ink bg-stock"
      >
        <div className="rule-b flex shrink-0 items-center justify-between px-5 py-4">
          <h2 id="bag-title" className="display wdth-125 text-[1.75rem]">
            Your bag{" "}
            <span className="tabular-nums text-pop">({count})</span>
          </h2>
          <button
            ref={closeButton}
            type="button"
            onClick={handleClose}
            className="display wdth-110 stretchy grid h-11 place-items-center border-[3px] border-ink px-3.5 text-[1rem] font-extrabold transition-colors hover:bg-ink hover:text-stock"
          >
            Close
          </button>
        </div>

        {!hasLines ? (
          <div className="flex grow flex-col items-start justify-center gap-5 px-5 py-10">
            <p className="display wdth-125 text-[2.25rem]">Nothing in here yet</p>
            <p className="max-w-[32ch] text-body">
              Pick a sauce and it will show up here, ready for checkout.
            </p>
            <ButtonLink href="/shop" onClick={handleClose}>
              Shop the sauces
            </ButtonLink>
          </div>
        ) : (
          <>
            <div className="shrink-0 border-b-2 border-ink px-5 py-4">
              <p className="text-small" aria-live="polite">
                {toFreeShipping > 0 ? (
                  <>
                    Spend <strong>{formatPrice(toFreeShipping)}</strong> more and
                    shipping is free.
                  </>
                ) : (
                  <>
                    <Star className="mr-1 inline-block h-[0.9em] w-[0.9em] -translate-y-px text-pop" />
                    Shipping is free on this order.
                  </>
                )}
              </p>
              <div className="mt-2 h-3 border-2 border-ink">
                <div
                  ref={meter}
                  className="h-full origin-left bg-pop"
                  style={{ transform: "scaleX(0)" }}
                />
              </div>
            </div>

            <ul data-lenis-prevent className="grow divide-y-2 divide-ink overflow-y-auto">
              {lines.map((line) => (
                <li key={line.key} data-line className="flex gap-4 px-5 py-5">
                  <div className="grid h-28 w-16 shrink-0 place-items-center">
                    {line.sauce ? (
                      <Bottle sauce={line.sauce} decorative className="h-full w-auto" />
                    ) : (
                      <span className="grid h-16 w-16 grid-cols-2 place-items-center border-[3px] border-ink bg-pop p-1.5 text-stock">
                        <Star />
                        <Star />
                        <Star />
                        <Star />
                      </span>
                    )}
                  </div>
                  <div className="flex min-w-0 grow flex-col gap-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        {line.href ? (
                          <TransitionLink
                            href={line.href}
                            onClick={handleClose}
                            className="display wdth-110 block text-[1.5rem] hover:text-pop"
                          >
                            {line.name}
                          </TransitionLink>
                        ) : (
                          <p className="display wdth-110 text-[1.5rem]">{line.name}</p>
                        )}
                        <p className="mt-1.5 text-note">{line.detail}</p>
                      </div>
                      <p className="display wdth-110 shrink-0 text-[1.25rem] tabular-nums">
                        {formatPrice(line.total)}
                      </p>
                    </div>
                    <div className="mt-auto flex items-center justify-between gap-3">
                      <QuantityStepper
                        size="sm"
                        label={line.name}
                        value={line.qty}
                        onChange={(qty) => setQty(line.key, qty)}
                      />
                      <button
                        type="button"
                        onClick={() => remove(line.key)}
                        className="text-note underline underline-offset-4 hover:text-pop"
                        aria-label={`Remove ${line.name} from bag`}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="rule-t shrink-0 space-y-3 px-5 py-5">
              <div className="flex items-baseline justify-between">
                <span className="display wdth-125 text-[1.25rem]">Subtotal</span>
                <span className="display wdth-110 text-[2rem] tabular-nums">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <p className="text-note">Shipping and tax are added at checkout.</p>
              <Button
                size="lg"
                className="w-full"
                onClick={() => setCheckoutNote(true)}
              >
                Go to checkout
              </Button>
              <p role="status" className="text-note">
                {checkoutNote
                  ? "Checkout isn't connected on this demo site, so nothing was charged."
                  : ""}
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
