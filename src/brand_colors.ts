import { colorWithAlphaChannel } from "./component_colors";

const SCHEMAVAULTS_COLOR_KEYS = [
  "schemavaults-brand-blue",
  "schemavaults-brand-red",
] as const satisfies readonly string[];

export type SchemaVaultsBrandColor = (typeof SCHEMAVAULTS_COLOR_KEYS)[number];

/**
 * The brand colours as plain CSS values, for inline styles, SVG attributes and
 * the like. In a Tailwind config use `brandTailwindColors` instead: Tailwind
 * cannot fit an alpha channel into a bare `var()`, so with these values
 * `bg-schemavaults-brand-blue/10` silently emits no rule.
 */
export const brandColors: Record<SchemaVaultsBrandColor, string> = {
  "schemavaults-brand-blue": "var(--schemavaults-brand-blue)",
  "schemavaults-brand-red": "var(--schemavaults-brand-red)",
};

/**
 * The brand colours as Tailwind colours, on which the opacity modifier works
 * (`bg-schemavaults-brand-blue/10`). The values contain Tailwind's
 * `<alpha-value>` placeholder, so they only mean something in a Tailwind
 * config; everywhere else use `brandColors` or `getSchemaVaultsBrandColor()`.
 */
export const brandTailwindColors: Record<SchemaVaultsBrandColor, string> = {
  "schemavaults-brand-blue": colorWithAlphaChannel("--schemavaults-brand-blue"),
  "schemavaults-brand-red": colorWithAlphaChannel("--schemavaults-brand-red"),
};

export function getSchemaVaultsBrandColor(
  colorName: SchemaVaultsBrandColor,
): string {
  const brandColorCssValue: string = brandColors[colorName];
  if (typeof brandColorCssValue !== "string") {
    throw new Error(
      `Failed to find CSS value for brand color! Are you using a valid key (${SCHEMAVAULTS_COLOR_KEYS.map((k) => `'${k}'`).join(", ")})?`,
      {
        cause: `Bad color name: '${colorName}'`,
      },
    );
  }
  return brandColorCssValue;
}
