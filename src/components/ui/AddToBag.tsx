"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useBag } from "@/components/providers/BagProvider";
import { formatPrice, cx } from "@/lib/format";
import { buttonClass } from "./Button";

type Props = {
  slug: string;
  variantId: string;
  /** Unit price, shown on the button. */
  price: number;
  qty?: number;
  /** Used in the accessible name: "Add The Jab to bag". */
  productName: string;
  variant?: "solid" | "outline" | "inverse";
  size?: "md" | "lg";
  className?: string;
  /** Open the bag after adding. On by default. */
  openBag?: boolean;
};

/**
 * Adds a product to the bag. The label flips to "Added" for a moment so
 * the button itself confirms what happened, then the bag slides open.
 */
export function AddToBag({
  slug,
  variantId,
  price,
  qty = 1,
  productName,
  variant = "solid",
  size = "md",
  className,
  openBag = true,
}: Props) {
  const { add, open } = useBag();
  const [added, setAdded] = useState(false);
  const root = useRef<HTMLButtonElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Next.js keeps recent pages mounted but hidden. If this page is hidden
  // (or unmounted) while the button still says "Added", put it back.
  useLayoutEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
      setAdded(false);
    },
    [],
  );

  // Roll the label over whenever the state flips.
  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        gsap.set("[data-label]", { yPercent: added ? -100 : 0 });
        return;
      }
      gsap.to("[data-label]", {
        yPercent: added ? -100 : 0,
        duration: 0.5,
        ease: "expo.out",
      });
    },
    { scope: root, dependencies: [added] },
  );

  const handleClick = () => {
    if (added) return;
    add(slug, variantId, qty);
    setAdded(true);
    if (!prefersReducedMotion()) {
      gsap.fromTo(
        root.current,
        { scale: 0.96 },
        { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.45)" },
      );
    }
    timers.current.push(
      setTimeout(() => openBag && open(), 450),
      setTimeout(() => setAdded(false), 1800),
    );
  };

  return (
    <button
      ref={root}
      type="button"
      onClick={handleClick}
      aria-label={`Add ${productName} to bag, ${formatPrice(price * qty)}`}
      className={buttonClass(variant, size, cx("justify-between", className))}
    >
      <span className="relative block overflow-hidden whitespace-nowrap" aria-hidden="true">
        <span data-label className="wdth-110 stretchy block py-1">
          Add to bag
        </span>
        <span data-label className="wdth-110 stretchy absolute inset-x-0 top-full block py-1">
          Added
        </span>
      </span>
      <span aria-hidden="true" className="wdth-110 stretchy tabular-nums">
        {formatPrice(price * qty)}
      </span>
      <span className="sr-only" role="status">
        {added ? `${productName} added to bag` : ""}
      </span>
    </button>
  );
}
