import type { Metadata, Viewport } from "next";
import "@fontsource-variable/anybody/wdth.css";
import "@fontsource-variable/besley/wght.css";
import "@fontsource-variable/besley/wght-italic.css";
import "./globals.css";
import { brand, themes } from "@/data/site";
import { ThemeStyles } from "@/components/layout/ThemeStyles";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { BagProvider } from "@/components/providers/BagProvider";
import { TransitionProvider } from "@/components/providers/TransitionProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BagDrawer } from "@/components/layout/BagDrawer";

export const metadata: Metadata = {
  title: {
    default: `${brand.name} | ${brand.tagline}`,
    template: `%s | ${brand.name}`,
  },
  description: brand.description,
};

export const viewport: Viewport = {
  themeColor: themes.house.stock,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeStyles />
        <noscript>
          <style>{`.pre,.fit:not([data-ready]){visibility:visible!important}`}</style>
        </noscript>
        <SmoothScroll>
          <BagProvider>
            <TransitionProvider>
              <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:bg-ink focus:px-4 focus:py-3 focus:text-stock"
              >
                Skip to content
              </a>
              <Header />
              {/* Skip-link target. It lives here, not on each page's <main>,
                  because Next.js keeps recent pages in the DOM (hidden) and
                  ids must stay unique. */}
              <div id="main" tabIndex={-1} className="outline-none">
                {children}
              </div>
              <Footer />
              <BagDrawer />
            </TransitionProvider>
          </BagProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
