import { useId } from "react";
import type { Metadata } from "next";
import { brand } from "@/data/site";
import { FitHeadline } from "@/components/ui/FitHeadline";
import { ContactForm } from "@/components/contact/ContactForm";
import { Faq } from "@/components/contact/Faq";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about an order, stocking Wallop, or anything else.",
};

export default function ContactPage() {
  const titleId = useId();
  return (
    <main className="pt-header">
      <section className="px-gutter pb-16 pt-6 lg:pb-24 lg:pt-8">
        <FitHeadline
          as="h1"
          reveal="load"
          lines={[{ text: "Talk to us", size: 0.2 }]}
        />

        <div className="mt-10 grid gap-x-16 gap-y-14 lg:mt-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="mb-6 max-w-[44ch] text-lead">
              Two of us read every message. Use the form, or write to{" "}
              <a
                href={`mailto:${brand.email}`}
                className="underline underline-offset-4 hover:text-pop"
              >
                {brand.email}
              </a>
              .
            </p>
            <ContactForm />
          </div>

          <section aria-labelledby={titleId} className="lg:col-span-6">
            <h2 id={titleId} className="display wdth-125 mb-6 text-[clamp(1.75rem,3vw,2.5rem)]">
              Asked a lot
            </h2>
            <Faq />
          </section>
        </div>
      </section>
    </main>
  );
}
