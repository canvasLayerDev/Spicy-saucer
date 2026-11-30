import { bundle, getSauce, type Sauce } from "@/data/site";

/**
 * The bag (cart) lives outside React in a tiny store and is mirrored to
 * localStorage, so it survives reloads and stays in sync across tabs.
 * Components read it with useSyncExternalStore (see useBag).
 */

export type BagLine = {
  /** Product slug, or the bundle's slug. */
  slug: string;
  variantId: string;
  qty: number;
};

export type ResolvedLine = BagLine & {
  key: string;
  name: string;
  detail: string;
  unitPrice: number;
  total: number;
  href: string | null;
  sauce: Sauce | null;
};

const KEY = "wallop.bag.v1";
const MAX_QTY = 24;
const EMPTY: BagLine[] = [];

let lines: BagLine[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

export const lineKey = (line: Pick<BagLine, "slug" | "variantId">) =>
  `${line.slug}:${line.variantId}`;

function isKnown(line: BagLine): boolean {
  if (line.slug === bundle.slug) return true;
  const sauce = getSauce(line.slug);
  return !!sauce && sauce.variants.some((v) => v.id === line.variantId);
}

function sanitize(value: unknown): BagLine[] {
  if (!Array.isArray(value)) return EMPTY;
  const clean: BagLine[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const { slug, variantId, qty } = item as Record<string, unknown>;
    if (typeof slug !== "string" || typeof variantId !== "string") continue;
    const n = Math.floor(Number(qty));
    if (!Number.isFinite(n) || n < 1) continue;
    const line = { slug, variantId, qty: Math.min(n, MAX_QTY) };
    if (isKnown(line)) clean.push(line);
  }
  return clean;
}

function read(): BagLine[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? sanitize(JSON.parse(raw)) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function commit(next: BagLine[]) {
  lines = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage can be unavailable (private mode, quota). The bag still works
    // for this visit; it just won't be remembered.
  }
  listeners.forEach((listener) => listener());
}

function onStorage(event: StorageEvent) {
  if (event.key !== KEY) return;
  lines = read();
  listeners.forEach((listener) => listener());
}

export const bagStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    if (listeners.size === 1) window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) window.removeEventListener("storage", onStorage);
    };
  },
  getSnapshot(): BagLine[] {
    if (!loaded) {
      loaded = true;
      lines = read();
    }
    return lines;
  },
  getServerSnapshot(): BagLine[] {
    return EMPTY;
  },
  add(slug: string, variantId: string, qty = 1) {
    const current = bagStore.getSnapshot();
    const key = lineKey({ slug, variantId });
    const existing = current.find((l) => lineKey(l) === key);
    const next = existing
      ? current.map((l) =>
          lineKey(l) === key ? { ...l, qty: Math.min(l.qty + qty, MAX_QTY) } : l,
        )
      : [...current, { slug, variantId, qty: Math.min(qty, MAX_QTY) }];
    commit(next);
  },
  setQty(key: string, qty: number) {
    const current = bagStore.getSnapshot();
    const next =
      qty < 1
        ? current.filter((l) => lineKey(l) !== key)
        : current.map((l) =>
            lineKey(l) === key ? { ...l, qty: Math.min(qty, MAX_QTY) } : l,
          );
    commit(next);
  },
  remove(key: string) {
    commit(bagStore.getSnapshot().filter((l) => lineKey(l) !== key));
  },
  clear() {
    commit(EMPTY);
  },
};

/** Attach names and prices from the catalogue to a stored line. */
export function resolveLine(line: BagLine): ResolvedLine | null {
  if (line.slug === bundle.slug) {
    return {
      ...line,
      key: lineKey(line),
      name: bundle.name,
      detail: "Box of four, one of each",
      unitPrice: bundle.price,
      total: bundle.price * line.qty,
      href: null,
      sauce: null,
    };
  }
  const sauce = getSauce(line.slug);
  const variant = sauce?.variants.find((v) => v.id === line.variantId);
  if (!sauce || !variant) return null;
  return {
    ...line,
    key: lineKey(line),
    name: sauce.name,
    detail: variant.label,
    unitPrice: variant.price,
    total: variant.price * line.qty,
    href: `/shop/${sauce.slug}`,
    sauce,
  };
}

export const MAX_LINE_QTY = MAX_QTY;
