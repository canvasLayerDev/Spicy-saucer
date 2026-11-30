"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

type ScrollApi = {
  /** Jump or glide to a position, element or selector. */
  scrollTo: (target: number | string | HTMLElement, immediate?: boolean) => void;
  /** Freeze page scroll (used while the menu or bag is open). */
  lock: () => void;
  unlock: () => void;
};

const ScrollContext = createContext<ScrollApi>({
  scrollTo: () => {},
  lock: () => {},
  unlock: () => {},
});

export const useScroll = () => useContext(ScrollContext);

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger and the
 * scroll position never drift apart. People who ask for reduced motion get
 * plain native scrolling.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const locks = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      smoothWheel: true,
      autoRaf: false,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const api = useMemo<ScrollApi>(
    () => ({
      scrollTo(target, immediate = false) {
        const lenis = lenisRef.current;
        if (lenis) {
          lenis.scrollTo(target, { immediate, force: true });
          return;
        }
        if (typeof target === "number") {
          window.scrollTo({ top: target, behavior: "auto" });
          return;
        }
        const el =
          typeof target === "string" ? document.querySelector(target) : target;
        el?.scrollIntoView({ behavior: "auto", block: "start" });
      },
      lock() {
        locks.current += 1;
        if (locks.current > 1) return;
        const lenis = lenisRef.current;
        if (lenis) {
          // Lenis can hold the page still without hiding the scrollbar,
          // so nothing shifts sideways.
          lenis.stop();
          return;
        }
        const root = document.documentElement;
        const scrollbar = window.innerWidth - root.clientWidth;
        root.style.overflow = "hidden";
        if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
      },
      unlock() {
        locks.current = Math.max(0, locks.current - 1);
        if (locks.current > 0) return;
        lenisRef.current?.start();
        document.documentElement.style.overflow = "";
        document.documentElement.style.paddingRight = "";
      },
    }),
    [],
  );

  return <ScrollContext.Provider value={api}>{children}</ScrollContext.Provider>;
}

/** Lock page scroll for as long as `locked` is true. */
export function useScrollLock(locked: boolean) {
  const { lock, unlock } = useScroll();
  useEffect(() => {
    if (!locked) return;
    lock();
    return unlock;
  }, [locked, lock, unlock]);
}
