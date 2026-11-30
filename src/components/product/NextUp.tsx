import { sauces, type Sauce } from "@/data/site";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { FitHeadline } from "@/components/ui/FitHeadline";
import { Bottle } from "@/components/art/Bottle";
import { HeatStars } from "@/components/art/Star";

/** The next sauce up the heat scale (the hottest loops back to the mildest). */
export function NextUp({ sauce }: { sauce: Sauce }) {
  const index = sauces.findIndex((s) => s.slug === sauce.slug);
  const next = sauces[(index + 1) % sauces.length];
  const hotter = next.heat > sauce.heat;

  return (
    <section data-theme={next.theme} className="rule-t bg-stock">
      <TransitionLink
        href={`/shop/${next.slug}`}
        className="group px-gutter grid items-center gap-x-10 gap-y-4 overflow-hidden py-12 md:grid-cols-12 lg:py-16"
      >
        <div className="md:col-span-9">
          <p className="mb-4 flex items-center gap-3 text-body">
            <span>{hotter ? "Ready for more? Next up" : "Back to the start"}</span>
            <span className="text-[1.2em]">
              <HeatStars level={next.heat} />
            </span>
          </p>
          <FitHeadline as="p" lines={[{ text: next.name, size: 0.17 }]} />
          <p className="mt-5 text-large font-semibold">{next.madeWith}</p>
        </div>
        <div aria-hidden="true" className="relative hidden h-64 md:col-span-3 md:block">
          <Bottle
            sauce={next}
            decorative
            className="absolute inset-y-[-30%] left-1/2 h-[160%] w-auto origin-bottom -translate-x-1/2 translate-y-[18%] rotate-[10deg] transition-transform duration-500 ease-snap group-hover:translate-y-[6%] group-hover:rotate-[-4deg] group-focus-visible:translate-y-[6%]"
          />
        </div>
      </TransitionLink>
    </section>
  );
}
