/**
 * Everything brand-specific lives in this file: the name, the copy, the
 * products, the colours. Swap these values to turn the site into your own.
 *
 * Wallop Sauce Co. is a made-up brand. None of the products, numbers or
 * claims below are real.
 */

export const brand = {
  name: "Wallop",
  legalName: "Wallop Sauce Co.",
  tagline: "Sauce that hits back",
  description:
    "Four small-batch hot sauces, named for how hard they land. Start with a jab. Work up to the haymaker.",
  email: "hello@wallop.example",
  currency: "USD",
  /** Orders at or above this subtotal ship free. */
  freeShippingOver: 40,
  /** Replace these with your real profiles. */
  social: [
    { label: "Instagram", href: "#" },
    { label: "TikTok", href: "#" },
  ],
} as const;

export const nav = [
  { label: "Shop", href: "/shop" },
  { label: "Our story", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

/* ------------------------------------------------------------------ */
/* Colour                                                              */
/* ------------------------------------------------------------------ */

/**
 * Every page is printed on a coloured "stock" with two inks, like a
 * letterpress poster. `stock` is the page colour, `ink` is the text colour,
 * `pop` is the second ink for accents, `liquid` is the sauce in the bottle.
 */
export type Theme = {
  stock: string;
  ink: string;
  pop: string;
  liquid: string;
};

export type ThemeName =
  | "house"
  | "paper"
  | "jab"
  | "hook"
  | "uppercut"
  | "haymaker";

export const themes: Record<ThemeName, Theme> = {
  house: { stock: "#ffd21e", ink: "#000000", pop: "#e4231b", liquid: "#e4231b" },
  /** Neutral panels that sit on top of any page: the bag, forms. */
  paper: { stock: "#fff6dc", ink: "#000000", pop: "#e4231b", liquid: "#e4231b" },
  jab: { stock: "#bfe54a", ink: "#000000", pop: "#0b6b3b", liquid: "#4f9d2d" },
  hook: { stock: "#ffa127", ink: "#000000", pop: "#b5200f", liquid: "#f0681a" },
  uppercut: { stock: "#f0412f", ink: "#000000", pop: "#ffd21e", liquid: "#a3140f" },
  haymaker: { stock: "#4c1d7a", ink: "#ffd21e", pop: "#ff6fb5", liquid: "#c2185b" },
};

/* ------------------------------------------------------------------ */
/* Products                                                            */
/* ------------------------------------------------------------------ */

export type CutName =
  | "chili"
  | "bonnet"
  | "lime"
  | "mango"
  | "tomato"
  | "garlic"
  | "plum";

export type Cut = {
  name: CutName;
  /** Main fill colour of the illustration. */
  color: string;
};

export type TapeStat = "heat" | "sweet" | "smoke" | "tang" | "garlic";

export const tapeStats: { key: TapeStat; label: string }[] = [
  { key: "heat", label: "Heat" },
  { key: "sweet", label: "Sweet" },
  { key: "smoke", label: "Smoke" },
  { key: "tang", label: "Tang" },
  { key: "garlic", label: "Garlic" },
];

export type NutritionRow = {
  label: string;
  amount: string;
  dailyValue?: string;
  indent?: boolean;
};

export type Variant = {
  id: string;
  label: string;
  /** A short line shown beside the price. */
  note: string;
  price: number;
};

export type Sauce = {
  slug: string;
  theme: Exclude<ThemeName, "house" | "paper">;
  /** Full name, e.g. "The Jab". */
  name: string;
  /** The word that goes big on the label, e.g. "Jab". */
  short: string;
  /** 1 (mildest) to 4 (hottest). Sets the order of the line-up. */
  heat: 1 | 2 | 3 | 4;
  heatWord: string;
  scoville: number;
  madeWith: string;
  blurb: string;
  description: string;
  /** What you taste, in the order you taste it. */
  tasting: { when: string; note: string }[];
  /** Each stat is scored 0–10. */
  tape: Record<TapeStat, number>;
  goodOn: string[];
  ingredients: string;
  nutrition: NutritionRow[];
  cuts: Cut[];
  variants: Variant[];
};

const servingNote = "Serving size 1 tsp (5 ml). About 30 servings per bottle.";

function nutrition(
  calories: number,
  sodiumMg: number,
  carbsG: number,
  sugarsG: number,
): NutritionRow[] {
  return [
    { label: "Calories", amount: String(calories) },
    { label: "Total fat", amount: "0 g", dailyValue: "0%" },
    {
      label: "Sodium",
      amount: `${sodiumMg} mg`,
      dailyValue: `${Math.round((sodiumMg / 2300) * 100)}%`,
    },
    {
      label: "Total carbohydrate",
      amount: `${carbsG} g`,
      dailyValue: `${Math.round((carbsG / 275) * 100)}%`,
    },
    { label: "Total sugars", amount: `${sugarsG} g`, indent: true },
    { label: "Protein", amount: "0 g" },
  ];
}

const bottleVariants = (single: number, three: number): Variant[] => [
  { id: "single", label: "1 bottle", note: "5 fl oz (148 ml)", price: single },
  {
    id: "three",
    label: "3 bottles",
    note: `Saves $${single * 3 - three} on three singles`,
    price: three,
  },
];

export const sauces: Sauce[] = [
  {
    slug: "the-jab",
    theme: "jab",
    name: "The Jab",
    short: "Jab",
    heat: 1,
    heatWord: "Mild",
    scoville: 2500,
    madeWith: "Jalapeño, lime and cilantro",
    blurb: "Quick, green and bright. The one you'll finish first.",
    description:
      "Fresh jalapeños, a lot of lime and a handful of cilantro, blended raw so it stays loud and grassy. It wakes food up without hurting anyone.",
    tasting: [
      { when: "First", note: "Lime zest and cut grass" },
      { when: "Then", note: "Green jalapeño, a little garlic" },
      { when: "Finish", note: "Clean, salty, gone in seconds" },
    ],
    tape: { heat: 2, sweet: 1, smoke: 0, tang: 9, garlic: 4 },
    goodOn: ["Eggs", "Avocado toast", "Fish tacos", "Oysters", "Rice bowls", "Micheladas"],
    ingredients:
      "Jalapeño peppers, distilled vinegar, lime juice, onion, cilantro, garlic, sea salt, cane sugar.",
    nutrition: nutrition(0, 75, 0, 0),
    cuts: [
      { name: "chili", color: "#3f9b2e" },
      { name: "lime", color: "#8fd13f" },
    ],
    variants: bottleVariants(11, 30),
  },
  {
    slug: "the-hook",
    theme: "hook",
    name: "The Hook",
    short: "Hook",
    heat: 2,
    heatWord: "Medium",
    scoville: 18000,
    madeWith: "Mango, scotch bonnet and allspice",
    blurb: "Sweet up front, then it swings round and catches you.",
    description:
      "Ripe mango and scotch bonnets cooked down with allspice and a little mustard, the way Caribbean pepper sauce has always been made. Fruity first. Then it turns.",
    tasting: [
      { when: "First", note: "Ripe mango, orange peel" },
      { when: "Then", note: "Scotch bonnet, warm allspice" },
      { when: "Finish", note: "A slow glow at the back of the throat" },
    ],
    tape: { heat: 5, sweet: 7, smoke: 1, tang: 6, garlic: 2 },
    goodOn: ["Fried chicken", "Grilled fish", "Jerk anything", "Cheese toasties", "Pork chops", "Rum punch"],
    ingredients:
      "Mango, scotch bonnet peppers, cider vinegar, carrot, onion, yellow mustard seed, lime juice, sea salt, allspice, garlic.",
    nutrition: nutrition(5, 65, 1, 1),
    cuts: [
      { name: "mango", color: "#ffc02e" },
      { name: "bonnet", color: "#e4231b" },
    ],
    variants: bottleVariants(11, 30),
  },
  {
    slug: "the-uppercut",
    theme: "uppercut",
    name: "The Uppercut",
    short: "Uppercut",
    heat: 3,
    heatWord: "Hot",
    scoville: 45000,
    madeWith: "Fire-roasted tomato, chile de árbol and garlic",
    blurb: "Smoke, garlic and a straight shot of red chile.",
    description:
      "We char tomatoes and garlic over an open flame until they blister, then blend them with toasted chile de árbol. It tastes like the bottom of a very good salsa, only hotter.",
    tasting: [
      { when: "First", note: "Charred tomato, toasted garlic" },
      { when: "Then", note: "Dry red chile, black pepper" },
      { when: "Finish", note: "Smoke that hangs around" },
    ],
    tape: { heat: 7, sweet: 2, smoke: 8, tang: 5, garlic: 9 },
    goodOn: ["Pizza", "Burgers", "Breakfast burritos", "Beans", "Roast potatoes", "Bloody Marys"],
    ingredients:
      "Fire-roasted tomatoes, chile de árbol, distilled vinegar, roasted garlic, onion, sea salt, smoked paprika, cumin.",
    nutrition: nutrition(0, 85, 0, 0),
    cuts: [
      { name: "tomato", color: "#ff5a3c" },
      { name: "garlic", color: "#fff6dc" },
      { name: "chili", color: "#a3140f" },
    ],
    variants: bottleVariants(11, 30),
  },
  {
    slug: "the-haymaker",
    theme: "haymaker",
    name: "The Haymaker",
    short: "Haymaker",
    heat: 4,
    heatWord: "Very hot",
    scoville: 120000,
    madeWith: "Ghost pepper, black plum and tamarind",
    blurb: "Dark, jammy and not messing around.",
    description:
      "Ghost peppers stewed with black plums and tamarind until it turns the colour of a bruise. It's sweet and sour for about four seconds. After that you're on your own.",
    tasting: [
      { when: "First", note: "Stewed plum, sour tamarind" },
      { when: "Then", note: "Ghost pepper, building fast" },
      { when: "Finish", note: "Long, loud, a little smoky" },
    ],
    tape: { heat: 10, sweet: 6, smoke: 3, tang: 7, garlic: 3 },
    goodOn: ["Wings", "Noodles", "Chilli", "Mac and cheese", "Burritos", "Dares"],
    ingredients:
      "Black plums, ghost peppers, cider vinegar, tamarind, onion, cane sugar, sea salt, garlic, ginger.",
    nutrition: nutrition(5, 60, 1, 1),
    cuts: [
      { name: "plum", color: "#8e44ad" },
      { name: "chili", color: "#e4231b" },
    ],
    variants: bottleVariants(11, 30),
  },
];

export const servingSize = servingNote;

export function getSauce(slug: string): Sauce | undefined {
  return sauces.find((s) => s.slug === slug);
}

/** The box of all four. It can be added to the bag but has no page of its own. */
export const bundle = {
  slug: "the-full-card",
  name: "The Full Card",
  description: "All four sauces in one box, mild to very hot.",
  price: 38,
  /** What four single bottles cost, for the "instead of" line. */
  fullPrice: 44,
} as const;

/* ------------------------------------------------------------------ */
/* Home page                                                           */
/* ------------------------------------------------------------------ */

export const ticker = [
  "Free shipping on orders over $40",
  "400 bottles in every batch",
  "No extracts, no gums, no water added",
  "All four sauces for $38",
];

export const houseRules = [
  {
    title: "Things that grew, first",
    body: "The first two ingredients in every bottle are peppers and fruit. Vinegar comes third. Water doesn't come at all.",
  },
  {
    title: "No extracts",
    body: "All the heat comes from the pepper itself. If we want it hotter, we pick a hotter pepper.",
  },
  {
    title: "No gums or thickeners",
    body: "If a sauce is thick, that's because there is a lot of fruit in it.",
  },
  {
    title: "400 bottles at a time",
    body: "Small batches mean nothing sits in a warehouse. The batch date is printed on every cap.",
  },
];

/** "What are you eating?" Each food points at one sauce. */
export const pairings: { food: string; sauce: string; why: string }[] = [
  {
    food: "Eggs",
    sauce: "the-jab",
    why: "Lime and jalapeño wake up a soft scramble without burying it.",
  },
  {
    food: "Avocado toast",
    sauce: "the-jab",
    why: "It does the job of the lime wedge and the chilli flakes at once.",
  },
  {
    food: "Fish tacos",
    sauce: "the-hook",
    why: "Mango loves anything off the grill, and the bonnet cuts through crema.",
  },
  {
    food: "Fried chicken",
    sauce: "the-hook",
    why: "Sweet, sour and hot on something crunchy. Hard to beat.",
  },
  {
    food: "Pizza",
    sauce: "the-uppercut",
    why: "It's a smokier, angrier pizza sauce. It belongs here.",
  },
  {
    food: "Burgers",
    sauce: "the-uppercut",
    why: "Roasted garlic and smoke, right where the ketchup used to go.",
  },
  {
    food: "Wings",
    sauce: "the-haymaker",
    why: "Toss with melted butter, two parts sauce to one. The plum goes sticky.",
  },
  {
    food: "Noodles",
    sauce: "the-haymaker",
    why: "A teaspoon in the broth is plenty. Tamarind does the rest.",
  },
];

/* ------------------------------------------------------------------ */
/* About page                                                          */
/* ------------------------------------------------------------------ */

export const story = [
  "Wallop started in 2019 at a Saturday market, with one pot of green sauce and a hand-written sign. The sign said “mild”.",
  "People kept asking for something that hit harder, so we kept making it. Three sauces later we ran out of words for “hotter” and borrowed them from boxing.",
  "We're still two cooks and one kettle. We still make 400 bottles at a time, and we still taste every batch before it leaves.",
];

/** How a batch is made, in order. */
export const process = [
  {
    title: "Roast",
    body: "Tomatoes, garlic and peppers go over an open flame until the skins blister. The green ones skip this step and go in raw.",
  },
  {
    title: "Blend",
    body: "Everything is blended with vinegar, citrus and salt. Nothing is strained out and no water goes in.",
  },
  {
    title: "Rest",
    body: "Each batch rests for 14 days so the heat settles down and the flavours get to know each other.",
  },
  {
    title: "Bottle",
    body: "400 bottles are filled, capped and labelled by hand. Then the kettle gets scrubbed and we start again.",
  },
];

/* ------------------------------------------------------------------ */
/* Contact page                                                        */
/* ------------------------------------------------------------------ */

export const contactTopics = [
  "An order",
  "Stocking Wallop in a shop",
  "Press",
  "Something else",
];

export const faq = [
  {
    q: "How hot is each sauce?",
    a: "The Jab is mild, about 2,500 Scoville, roughly a fresh jalapeño. The Hook is around 18,000, The Uppercut 45,000 and The Haymaker 120,000, which is properly hot. Each sauce page has the full numbers.",
  },
  {
    q: "How long does a bottle keep?",
    a: "Unopened, 18 months from the batch date on the cap. Once it's open, keep it in the fridge and use it within six months.",
  },
  {
    q: "Where do you ship?",
    a: "Anywhere in the United States. Orders over $40 ship free. Under that, shipping is a flat $6.",
  },
  {
    q: "Are the sauces vegan and gluten-free?",
    a: "Yes to both. There are no animal products and no wheat in any of them.",
  },
  {
    q: "Can my shop stock Wallop?",
    a: "Yes. Choose “Stocking Wallop in a shop” in the form on this page and tell us where you are.",
  },
];
