import { brand } from "@/data/site";

const whole = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: brand.currency,
  maximumFractionDigits: 0,
});

const cents = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: brand.currency,
  minimumFractionDigits: 2,
});

/** 11 -> "$11", 11.5 -> "$11.50" */
export function formatPrice(amount: number): string {
  return Number.isInteger(amount) ? whole.format(amount) : cents.format(amount);
}

const number = new Intl.NumberFormat("en-US");

/** 120000 -> "120,000" */
export function formatNumber(value: number): string {
  return number.format(value);
}

/** Join class names, skipping anything falsy. */
export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}
