import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSauce, sauces } from "@/data/site";
import { RootTheme } from "@/components/layout/RootTheme";
import { ProductHero } from "@/components/product/ProductHero";
import { ProductTape } from "@/components/product/ProductTape";
import { Facts } from "@/components/product/Facts";
import { GoodOn } from "@/components/product/GoodOn";
import { NextUp } from "@/components/product/NextUp";

/**
 * Sauce pages read the slug from the URL before they can render anything,
 * so a navigation here waits for the whole page instead of streaming a
 * placeholder first. That suits this site: the page-transition curtain
 * covers the wait, and it lifts onto a finished page. Every known sauce is
 * still built ahead of time (see generateStaticParams below).
 */
export const instant = false;

/** Every sauce page is built ahead of time. */
export function generateStaticParams() {
  return sauces.map((sauce) => ({ slug: sauce.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const sauce = getSauce(slug);
  if (!sauce) return { title: "Sauce not found" };
  return {
    title: `${sauce.name}: ${sauce.madeWith}`,
    description: sauce.description,
  };
}

export default async function SaucePage({ params }: PageProps<"/shop/[slug]">) {
  const { slug } = await params;
  const sauce = getSauce(slug);
  if (!sauce) notFound();

  return (
    <main data-theme={sauce.theme}>
      {/* Carries the sauce's colours up to the header and footer too. */}
      <RootTheme theme={sauce.theme} />
      <ProductHero key={sauce.slug} sauce={sauce} />
      <ProductTape sauce={sauce} />
      <Facts sauce={sauce} />
      <GoodOn sauce={sauce} />
      <NextUp sauce={sauce} />
    </main>
  );
}
