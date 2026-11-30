# Wallop

A complete, animated storefront for a small hot-sauce brand, built with
Next.js, Tailwind CSS and GSAP.

Wallop Sauce Co. is a made-up brand. The name, copy, products, numbers and
artwork were all created for this project, so you are free to keep them,
change them, or replace them with your own.

## Run it

You need Node.js 20.9 or newer.

```bash
npm install     # installs Next.js, Tailwind, GSAP, Lenis and the fonts
npm run dev     # http://localhost:3000
```

For a production build:

```bash
npm run build
npm start
```

`npm run lint` runs ESLint.

## What's installed

| Package | What it does here |
| --- | --- |
| `next` 16, `react` 19 | App Router, TypeScript, static pages |
| `tailwindcss` 4 | All styling. Tokens are in `src/app/globals.css` |
| `gsap` + `@gsap/react` | Every animation, including ScrollTrigger |
| `lenis` | Smooth scrolling, driven by GSAP's ticker |
| `@fontsource-variable/anybody` | Display type. A variable font with a width axis |
| `@fontsource-variable/besley` | Text type |

The fonts are served from your own site. Nothing is loaded from Google
Fonts or any other third party at runtime.

## Pages

| Route | File |
| --- | --- |
| `/` | `src/app/page.tsx` |
| `/shop` | `src/app/shop/page.tsx` |
| `/shop/the-jab` and the other three sauces | `src/app/shop/[slug]/page.tsx` |
| `/about` | `src/app/about/page.tsx` |
| `/contact` | `src/app/contact/page.tsx` |
| Anything else (404) | `src/app/not-found.tsx` |

The header, mobile menu, bag drawer and footer are in
`src/components/layout` and are added once, in `src/app/layout.tsx`.

## Make it yours

Almost everything brand-specific is in one file: **`src/data/site.ts`**.

- `brand`: name, tagline, email, free-shipping threshold, social links.
- `themes`: the colours. Each theme is a page colour (`stock`), a text
  colour (`ink`), an accent (`pop`) and the sauce colour (`liquid`).
- `sauces`: the products. Add, remove or edit entries and the shop, the
  product pages, the line-up, the comparison table and the footer all
  follow. Each sauce points at one of the themes, so a new sauce needs a
  new theme too.
- `bundle`, `ticker`, `houseRules`, `pairings`, `story`, `process`, `faq`:
  the copy for each section.

The artwork is drawn in code, so there are no image files to replace:

- `src/components/art/Bottle.tsx`: the bottle and its label.
- `src/components/art/Cuts.tsx`: the ingredient illustrations.
- `src/components/art/Star.tsx`: stars, heat ratings and the price seal.

To use photographs instead, swap `<Bottle />` for `next/image` where it
appears.

To change the fonts, replace the two `@fontsource-variable` imports in
`src/app/layout.tsx` and the `--font-display` / `--font-text` values in
`src/app/globals.css`. The fitted headlines need a display font with a
width axis; without one they still fit, by size only.

## Where the animation lives

All GSAP setup is in `src/lib/gsap.ts`. Components import `gsap`,
`ScrollTrigger` and `useGSAP` from there.

| What you see | Where |
| --- | --- |
| Headlines that stretch to fill the line | `components/ui/FitHeadline.tsx` |
| Smooth scrolling | `components/providers/SmoothScroll.tsx` |
| Curtain between pages | `components/providers/TransitionProvider.tsx`, used through `components/ui/TransitionLink.tsx` |
| Home hero: bottles drop in, follow the pointer, drift on scroll | `components/home/Hero.tsx` |
| Ticker that speeds up and reverses with scroll | `components/ui/Ticker.tsx` |
| Pinned, sideways-scrolling line-up with colour change | `components/home/Lineup.tsx` |
| Bars and numbers that count up | `components/home/TapeTable.tsx`, `components/product/ProductTape.tsx` |
| "What are you eating?" picker | `components/home/PairingPicker.tsx` |
| Bundle band: bottles fan out, seal turns | `components/home/BundleBand.tsx` |
| Shop rows: bottle leans toward the pointer | `components/shop/ShopRow.tsx` |
| Product hero, floating ingredients | `components/product/ProductHero.tsx` |
| Food names sliding in opposite directions | `components/product/GoodOn.tsx` |
| Pinned "how it's made" with a filling bottle | `components/about/Process.tsx` |
| Menu, bag drawer, FAQ, add-to-bag button, magnetic buttons | `components/layout/Menu.tsx`, `BagDrawer.tsx`, `components/contact/Faq.tsx`, `components/ui/AddToBag.tsx`, `Button.tsx` |

Every animation checks `prefers-reduced-motion`. With reduced motion on,
smooth scrolling, pinning and intro sequences are switched off and the
content is simply there.

### How the fitted headlines work

The display font has a width axis that runs from 50 (very narrow) to 150
(very wide). `FitHeadline` measures each line and picks the width that
makes it exactly fill the space, then fine-tunes the size. Give each line a
starting `size` (a fraction of the block's width): small sizes come out
wide, big sizes come out condensed.

```tsx
<FitHeadline
  as="h1"
  reveal="load"
  lines={[
    { text: "Sauce that", size: 0.085 },
    { text: "Hits back", size: 0.19, tone: "pop" },
  ]}
/>
```

## What is not connected yet

The site has no backend. Three things stop at the browser and are marked
with a `TODO` in the code:

- **Checkout.** The bag works and is remembered in the browser
  (`src/lib/bag-store.ts`), but "Go to checkout" only shows a notice. Hand
  the bag's lines to Shopify, Stripe Checkout or your own API in
  `src/components/layout/BagDrawer.tsx`.
- **Restock sign-up** in the footer: `src/components/layout/NewsletterForm.tsx`.
- **Contact form**: `src/components/contact/ContactForm.tsx`.

The social links in `src/data/site.ts` are placeholders (`#`).

## Good to know

- This version of Next.js keeps recently visited pages mounted but hidden,
  so going back is instant and form drafts survive. That is why a sauce
  page sets its colours on `<html>` with the small `RootTheme` component,
  and why section ids are generated with `useId`.
- `AGENTS.md` came with the Next.js project template. It tells AI coding
  tools to read the bundled Next.js docs before editing. Keep or delete it.
- Anybody and Besley are open-source fonts (SIL Open Font License). GSAP,
  including ScrollTrigger, is free to use under GSAP's standard licence.
