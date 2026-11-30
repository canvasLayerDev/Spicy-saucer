import { servingSize, type Sauce } from "@/data/site";
import { cx } from "@/lib/format";

/** Ingredients and the nutrition panel. Plain on purpose: this is reference. */
export function Facts({ sauce }: { sauce: Sauce }) {
  const last = sauce.nutrition.length - 1;

  return (
    <section className="px-gutter grid gap-x-16 gap-y-12 py-16 lg:grid-cols-12 lg:py-24">
      <div className="lg:col-span-7">
        <h2 className="display wdth-125 text-[clamp(1.75rem,3vw,2.5rem)]">
          What&rsquo;s in it
        </h2>
        <p className="mt-6 max-w-[30ch] text-[clamp(1.5rem,2.6vw,2.25rem)] font-medium leading-[1.3]">
          {sauce.ingredients}
        </p>
        <p className="mt-6 max-w-[52ch] text-small">
          That&rsquo;s the whole list. No extracts, no gums, no added water.
          Vegan and gluten-free. Keep it in the fridge once it&rsquo;s open.
        </p>
      </div>

      <div className="lg:col-span-5">
        <div data-theme="paper" className="frame bg-stock">
          <table className="w-full border-separate border-spacing-0">
            <caption className="rule-b px-4 py-3 text-left">
              <span className="display wdth-110 block text-[1.75rem]">
                Nutrition facts
              </span>
              <span className="mt-2 block text-note">{servingSize}</span>
            </caption>
            <thead>
              <tr className="text-note">
                <th
                  scope="col"
                  className="border-b-2 border-ink px-4 py-2 text-left font-semibold"
                >
                  Amount per serving
                </th>
                <th
                  scope="col"
                  className="border-b-2 border-ink px-4 py-2 text-right font-semibold"
                >
                  % Daily value
                </th>
              </tr>
            </thead>
            <tbody>
              {sauce.nutrition.map((row, i) => (
                <tr key={row.label}>
                  <th
                    scope="row"
                    className={cx(
                      "px-4 py-2.5 text-left text-small font-normal",
                      i < last && "border-b border-ink",
                      row.indent && "pl-9",
                    )}
                  >
                    <span className={row.indent ? undefined : "font-bold"}>
                      {row.label}
                    </span>{" "}
                    <span className="whitespace-nowrap">{row.amount}</span>
                  </th>
                  <td
                    className={cx(
                      "px-4 py-2.5 text-right text-small font-bold tabular-nums",
                      i < last && "border-b border-ink",
                    )}
                  >
                    {row.dailyValue ?? ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-note">
          Example values for this demo. Percent daily values are based on a
          2,000 calorie diet.
        </p>
      </div>
    </section>
  );
}
