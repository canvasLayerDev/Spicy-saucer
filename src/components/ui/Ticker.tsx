"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, mq } from "@/lib/gsap";
import { Star } from "@/components/art/Star";
import { cx } from "@/lib/format";

type Props = {
  items: string[];
  /** Seconds for one full loop at rest. */
  duration?: number;
  className?: string;
};

/**
 * A ribbon of short notices that drifts sideways. It speeds up while the
 * page is scrolling and runs the other way when you scroll back up.
 * With reduced motion it's a plain, static row.
 */
export function Ticker({ items, duration = 36, className }: Props) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(mq.motion, () => {
        const track = root.current?.querySelector<HTMLElement>("[data-track]");
        if (!track) return;

        const loop = gsap.to(track, {
          xPercent: -50,
          duration,
          ease: "none",
          repeat: -1,
        });
        // Start far into the loop so it has room to run backwards.
        loop.totalTime(duration * 500);

        let direction = 1;
        const settle = gsap.delayedCall(0.25, () => {
          gsap.to(loop, { timeScale: direction, duration: 0.6, overwrite: true });
        });
        settle.pause();

        const trigger = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate(self) {
            const velocity = self.getVelocity();
            if (Math.abs(velocity) < 20) return;
            direction = velocity < 0 ? -1 : 1;
            const boost = gsap.utils.clamp(1, 6, 1 + Math.abs(velocity) / 400);
            gsap.to(loop, {
              timeScale: boost * direction,
              duration: 0.2,
              overwrite: true,
            });
            settle.restart(true);
          },
        });

        return () => {
          trigger.kill();
          settle.kill();
          loop.kill();
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [duration] },
  );

  const row = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center gap-[1.5em] pr-[1.5em]"
    >
      {items.map((item) => (
        <li key={item} className="flex items-center gap-[1.5em] whitespace-nowrap">
          <span>{item}</span>
          <Star className="h-[0.7em] w-[0.7em] shrink-0" />
        </li>
      ))}
    </ul>
  );

  return (
    <div
      ref={root}
      className={cx(
        "overflow-hidden bg-ink py-3 text-stock motion-reduce:overflow-x-auto",
        className,
      )}
    >
      <div
        data-track
        className="display wdth-125 flex w-max text-[clamp(1rem,1.6vw,1.375rem)] font-extrabold will-change-transform"
      >
        {row(false)}
        {row(true)}
        {row(true)}
        {row(true)}
      </div>
    </div>
  );
}
