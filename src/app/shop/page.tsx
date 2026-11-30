import type { Metadata } from "next";
import { sauces } from "@/data/site";
import { formatPrice } from "@/lib/format";
import { FitHeadline } from "@/components/ui/FitHeadline";
import { ShopRow } from "@/components/shop/ShopRow";
import { BundleBand } from "@/components/home/BundleBand";

export const metadata: Metadata = {
  title: "Shop",
  description: "All four Wallop hot sauces, from mild to very hot.",
};

export default function ShopPage() {
  const single = sauces[0].variants[0];
  const three = sauces[0].variants[1];

  return (
    <main className="pt-header">
      <section className="px-gutter grid items-end gap-x-12 gap-y-6 pb-12 pt-6 lg:grid-cols-12 lg:pb-16 lg:pt-8">
        <FitHeadline
          as="h1"
          reveal="load"
          className="lg:col-span-8"
          lines={[
            { text: "Four sauces,", size: 0.13 },
            { text: "mild to very hot", size: 0.14, tone: "pop" },
          ]}
        />
        <p className="max-w-[36ch] text-lead lg:col-span-4 lg:pb-2">
          Every bottle is 5 fl oz, vegan and gluten-free.{" "}
          {formatPrice(single.price)} each, or three of the same for{" "}
          {formatPrice(three.price)}.
        </p>
      </section>

      <ul>
        {sauces.map((sauce) => (
          <ShopRow key={sauce.slug} sauce={sauce} />
        ))}
      </ul>

      <BundleBand />
    </main>
  );
}
