import { themes, type ThemeName } from "@/data/site";

/**
 * Turns the themes in src/data/site.ts into CSS custom properties.
 *
 * - `:root` gets the house colours.
 * - Any element with `data-theme="jab"` re-colours its own subtree.
 * - `<html data-theme="jab">` re-colours the whole page, header and footer
 *   included. <RootTheme> sets that for sauce pages.
 */
function buildCss(): string {
  const rules = (Object.keys(themes) as ThemeName[]).map((name) => {
    const t = themes[name];
    const vars = `--stock:${t.stock};--ink:${t.ink};--pop:${t.pop};--liquid:${t.liquid}`;
    const selector =
      name === "house"
        ? `:root,[data-theme="house"]`
        : `[data-theme="${name}"]`;
    return `${selector}{${vars}}`;
  });
  rules.push(`[data-theme]{color:var(--ink)}`);
  return rules.join("\n");
}

export function ThemeStyles() {
  return (
    <style href="wallop-themes" precedence="high">
      {buildCss()}
    </style>
  );
}
