import { useId } from "react";
import { houseRules } from "@/data/site";
import { FitHeadline } from "@/components/ui/FitHeadline";
import { Star } from "@/components/art/Star";

/** What does and doesn't go in a bottle. Quiet on purpose: type and rules. */
export function HouseRules() {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="px-gutter grid gap-x-16 gap-y-10 py-20 lg:grid-cols-12 lg:py-32"
    >
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-28">
          <FitHeadline
            id={titleId}
            lines={[
              { text: "What goes", size: 0.17 },
              { text: "in the", size: 0.3, tone: "pop" },
              { text: "bottle", size: 0.22 },
            ]}
          />
          <p className="mt-6 max-w-[36ch]">
            Four rules. We wrote them on the kitchen wall in 2019 and
            haven&rsquo;t had a reason to change them.
          </p>
        </div>
      </div>

      <ul className="rule-t lg:col-span-7">
        {houseRules.map((rule) => (
          <li
            key={rule.title}
            className="rule-b grid gap-x-6 gap-y-2 py-7 sm:grid-cols-[2.5rem_1fr] lg:py-9"
          >
            <Star className="mt-1 h-8 w-8 text-pop" />
            <div>
              <h3 className="display wdth-110 text-[clamp(1.75rem,3.2vw,2.75rem)]">
                {rule.title}
              </h3>
              <p className="mt-3 max-w-[48ch]">{rule.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
