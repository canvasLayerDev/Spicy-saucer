import { brand, nav, sauces } from "@/data/site";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { FitHeadline } from "@/components/ui/FitHeadline";
import { NewsletterForm } from "./NewsletterForm";

const linkClass = "underline-offset-4 hover:underline";

export function Footer() {
  return (
    <footer className="bg-ink text-stock transition-colors duration-300">
      <div className="px-gutter grid gap-12 py-14 lg:grid-cols-[1.2fr_1fr] lg:gap-20 lg:py-20">
        <section aria-labelledby="restock-title">
          <h2 id="restock-title" className="display wdth-125 text-[clamp(2rem,4vw,3rem)]">
            Get restock alerts
          </h2>
          <p className="mb-6 mt-4 max-w-[46ch] text-body">
            New batches sell out. We&rsquo;ll email you when one lands, and
            nothing else.
          </p>
          <NewsletterForm />
        </section>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          <div>
            <h3 className="display wdth-125 mb-4 text-[1.125rem]">Sauces</h3>
            <ul className="space-y-2 text-small">
              {sauces.map((sauce) => (
                <li key={sauce.slug}>
                  <TransitionLink href={`/shop/${sauce.slug}`} className={linkClass}>
                    {sauce.name}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="display wdth-125 mb-4 text-[1.125rem]">{brand.name}</h3>
            <ul className="space-y-2 text-small">
              {nav.map((item) => (
                <li key={item.href}>
                  <TransitionLink href={item.href} className={linkClass}>
                    {item.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="display wdth-125 mb-4 text-[1.125rem]">Elsewhere</h3>
            <ul className="space-y-2 text-small">
              {brand.social.map((item) => (
                <li key={item.label}>
                  <a href={item.href} className={linkClass}>
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={`mailto:${brand.email}`} className={linkClass}>
                  Email us
                </a>
              </li>
            </ul>
          </div>
        </nav>
      </div>

      <div className="px-gutter" aria-hidden="true">
        <FitHeadline as="div" lines={[{ text: brand.name, size: 0.22 }]} />
      </div>

      <div className="px-gutter flex flex-wrap justify-between gap-x-8 gap-y-1 py-6 text-note">
        <p>&copy; {brand.legalName}</p>
        <p>{brand.name} is a made-up brand. This site is a demo.</p>
      </div>
    </footer>
  );
}
