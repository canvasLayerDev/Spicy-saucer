"use client";

import {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap, prefersReducedMotion, queueRefresh } from "@/lib/gsap";
import { transitionState } from "@/lib/transition-state";
import { useScroll } from "./SmoothScroll";
import { Star } from "@/components/art/Star";
import { brand } from "@/data/site";

type TransitionApi = {
  /** Go to an internal URL behind the curtain. */
  navigate: (href: string) => void;
};

const TransitionContext = createContext<TransitionApi>({ navigate: () => {} });

export const usePageTransition = () => useContext(TransitionContext);

/**
 * Reports route changes. usePathname can suspend while a page with unknown
 * params is prerendered, so it lives in its own component behind Suspense.
 */
function RouteWatcher({ onChange }: { onChange: (pathname: string) => void }) {
  const pathname = usePathname();
  useEffect(() => {
    onChange(pathname);
  }, [pathname, onChange]);
  return null;
}

/**
 * Page transitions: an ink curtain rises over the old page, the route
 * changes underneath, and the curtain lifts off the top of the new one.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { scrollTo } = useScroll();
  const curtain = useRef<HTMLDivElement>(null);
  const star = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const lastPath = useRef<string | null>(null);
  const safety = useRef<ReturnType<typeof setTimeout> | null>(null);

  const lift = useCallback(() => {
    if (safety.current) clearTimeout(safety.current);
    safety.current = null;
    if (!transitionState.covered) return;
    gsap.to(curtain.current, {
      yPercent: -100,
      duration: 0.7,
      ease: "power4.inOut",
      delay: 0.12,
      onComplete: () => {
        gsap.set(curtain.current, { yPercent: 100, visibility: "hidden" });
        transitionState.covered = false;
        busy.current = false;
      },
    });
  }, []);

  const navigate = useCallback(
    (href: string) => {
      if (busy.current) return;
      const url = new URL(href, window.location.href);
      const samePage =
        url.pathname === window.location.pathname &&
        url.search === window.location.search;

      if (samePage) {
        scrollTo(url.hash || 0);
        return;
      }
      if (prefersReducedMotion() || !curtain.current) {
        router.push(href);
        return;
      }

      busy.current = true;
      gsap
        .timeline({
          onComplete: () => {
            transitionState.covered = true;
            router.push(href);
            // If the route never changes (it failed, or was cancelled),
            // don't leave the visitor staring at the curtain.
            safety.current = setTimeout(lift, 4000);
          },
        })
        .set(curtain.current, { yPercent: 100, visibility: "visible" })
        .to(curtain.current, { yPercent: 0, duration: 0.6, ease: "power4.inOut" })
        .fromTo(
          star.current,
          { rotate: -90, scale: 0.4 },
          { rotate: 0, scale: 1, duration: 0.6, ease: "back.out(2)" },
          0.15,
        );
    },
    [router, scrollTo, lift],
  );

  const onRouteChange = useCallback(
    (pathname: string) => {
      const previous = lastPath.current;
      lastPath.current = pathname;
      if (previous === null || previous === pathname) return;
      if (transitionState.covered) scrollTo(0, true);
      queueRefresh();
      lift();
    },
    [scrollTo, lift],
  );

  useEffect(
    () => () => {
      if (safety.current) clearTimeout(safety.current);
    },
    [],
  );

  const api = useMemo(() => ({ navigate }), [navigate]);

  return (
    <TransitionContext.Provider value={api}>
      <Suspense fallback={null}>
        <RouteWatcher onChange={onRouteChange} />
      </Suspense>
      {children}
      <div
        ref={curtain}
        aria-hidden="true"
        className="pointer-events-none invisible fixed inset-0 z-[90] grid place-items-center bg-ink text-stock"
      >
        <div className="flex flex-col items-center gap-4">
          <span ref={star} className="block text-[clamp(4rem,12vw,9rem)] leading-none">
            <Star />
          </span>
          <span className="display wdth-150 text-[clamp(1.5rem,4vw,3rem)]">
            {brand.name}
          </span>
        </div>
      </div>
    </TransitionContext.Provider>
  );
}
