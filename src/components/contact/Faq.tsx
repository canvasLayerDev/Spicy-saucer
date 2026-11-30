"use client";

import { useId, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion, queueRefresh } from "@/lib/gsap";
import { faq } from "@/data/site";

function Item({ q, a, defaultOpen = false }: { q: string; a: string; defaultOpen?: boolean }) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const icon = useRef<SVGPathElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  const first = useRef(true);

  // Open and close by animating to and from the panel's natural height.
  useGSAP(
    () => {
      const el = panel.current;
      if (!el) return;
      const instant = first.current || prefersReducedMotion();
      first.current = false;
      gsap.to(el, {
        height: open ? "auto" : 0,
        duration: instant ? 0 : 0.55,
        ease: "expo.out",
        onComplete: queueRefresh,
      });
      gsap.to(icon.current, {
        scaleY: open ? 0 : 1,
        transformOrigin: "50% 50%",
        duration: instant ? 0 : 0.35,
        ease: "power3.out",
      });
    },
    { dependencies: [open] },
  );

  return (
    <li className="border-b-[3px] border-ink">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-button`}
          onClick={() => setOpen((value) => !value)}
          className="group flex w-full items-center justify-between gap-6 py-5 text-left"
        >
          <span className="display wdth-100 stretchy text-[1.25rem] group-hover:wdth-110 sm:text-[1.5rem]">
            {q}
          </span>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 shrink-0">
            <path d="M2 12h20" stroke="currentColor" strokeWidth="4" />
            <path ref={icon} d="M12 2v20" stroke="currentColor" strokeWidth="4" />
          </svg>
        </button>
      </h3>
      <div
        ref={panel}
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-button`}
        inert={!open}
        className="overflow-hidden"
        style={{ height: defaultOpen ? "auto" : 0 }}
      >
        <p className="max-w-[58ch] pb-6">{a}</p>
      </div>
    </li>
  );
}

export function Faq() {
  return (
    <ul className="border-t-[3px] border-ink">
      {faq.map((item, i) => (
        <Item key={item.q} q={item.q} a={item.a} defaultOpen={i === 0} />
      ))}
    </ul>
  );
}
