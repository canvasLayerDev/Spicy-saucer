import type { Metadata } from "next";
import { sauces, story } from "@/data/site";
import { FitHeadline } from "@/components/ui/FitHeadline";
import { ButtonLink } from "@/components/ui/Button";
import { Process } from "@/components/about/Process";

export const metadata: Metadata = {
  title: "Our story",
  description:
    "Two cooks, one kettle and 400 bottles at a time. How Wallop hot sauce gets made.",
};

export default function AboutPage() {
  const mildest = sauces[0];

  return (
    <main className="pt-header">
      <section className="px-gutter pb-16 pt-6 lg:pb-24 lg:pt-8">
        <FitHeadline
          as="h1"
          reveal="load"
          lines={[
            { text: "Two cooks,", size: 0.15 },
            { text: "one kettle,", size: 0.15, tone: "pop" },
            { text: "four sauces", size: 0.13 },
          ]}
        />
        <div className="mt-10 grid gap-x-16 gap-y-8 lg:mt-14 lg:grid-cols-12">
          <p className="max-w-[26ch] text-[clamp(1.5rem,2.7vw,2.375rem)] font-medium leading-[1.28] lg:col-span-7">
            {story[0]}
          </p>
          <div className="max-w-[46ch] space-y-5 lg:col-span-5 lg:pt-2">
            {story.slice(1).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <Process />

      <section className="px-gutter grid items-end gap-x-16 gap-y-8 py-16 lg:grid-cols-12 lg:py-28">
        <FitHeadline
          className="lg:col-span-7"
          lines={[
            { text: "Start with", size: 0.16 },
            { text: "a jab", size: 0.3, tone: "pop" },
          ]}
        />
        <div className="lg:col-span-5 lg:pb-4">
          <p className="max-w-[40ch] text-lead">
            Most people start mild and work their way up. {mildest.name} is{" "}
            {mildest.madeWith.toLowerCase()}, and it goes on nearly everything.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href={`/shop/${mildest.slug}`} size="lg" magnetic>
              Meet {mildest.name}
            </ButtonLink>
            <ButtonLink href="/shop" size="lg" variant="outline">
              See all four
            </ButtonLink>
          </div>
        </div>
      </section>
    </main>
  );
}
