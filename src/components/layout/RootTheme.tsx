"use client";

import { useLayoutEffect } from "react";
import type { ThemeName } from "@/data/site";

/**
 * Puts a page's theme on <html>, so the header, footer and page background
 * take the page's colours too. Render it once, near the top of a page:
 *
 *   <RootTheme theme="jab" />
 *
 * Two things keep it in step:
 * - The inline script runs while the HTML is being parsed, so the very
 *   first paint already has the right colours.
 * - The layout effect covers client-side navigation. Next.js keeps recent
 *   pages mounted but hidden; React cleans effects up when a page is
 *   hidden and runs them again when it comes back, so the theme follows
 *   whichever page is actually on screen.
 */
export function RootTheme({ theme }: { theme: ThemeName }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    return () => {
      if (root.dataset.theme === theme) delete root.dataset.theme;
    };
  }, [theme]);

  return (
    <script
      // Runs on the server-rendered document only; inert on the client.
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `document.documentElement.dataset.theme=${JSON.stringify(theme)}`,
      }}
    />
  );
}
