import type { Metadata } from "next";
import { FitHeadline } from "@/components/ui/FitHeadline";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main className="pt-header">
      <section className="px-gutter pb-20 pt-6 lg:pb-28 lg:pt-8">
        <FitHeadline
          as="h1"
          reveal="load"
          lines={[
            { text: "Down for", size: 0.17 },
            { text: "the count", size: 0.18, tone: "pop" },
          ]}
        />
        <p className="mt-8 max-w-[44ch] text-lead">
          There&rsquo;s no page at this address. The link may be old, or the
          address may have a typo in it.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <ButtonLink href="/shop" size="lg">
            Shop the sauces
          </ButtonLink>
          <ButtonLink href="/" size="lg" variant="outline">
            Go to the home page
          </ButtonLink>
        </div>
      </section>
    </main>
  );
}
