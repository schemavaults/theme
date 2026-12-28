import { describe, expect, test } from "bun:test";
import { createRequire } from "node:module";
import type { Config as TailwindConfig } from "tailwindcss";
import { brandColors, getSchemaVaultsBrandColor, type SchemaVaultsBrandColor } from "./brand_colors";
import SchemaVaultsTailwindConfigFactory from "./TailwindConfigFactory";

const require_ = createRequire(import.meta.url);
const postcss = require_("postcss") as (
  plugins: readonly import("postcss").AcceptedPlugin[],
) => import("postcss").Processor;
const tailwind = require_("tailwindcss") as (
  config: TailwindConfig,
) => import("postcss").AcceptedPlugin;

/** The declarations Tailwind emits for each class, keyed by class name (see component_colors.test.ts). */
async function compileUtilities(classNames: readonly string[]): Promise<Map<string, string>> {
  const config: TailwindConfig = new SchemaVaultsTailwindConfigFactory().createConfig({
    content: ["./src/**/*.tsx"],
  });
  config.content = [{ raw: classNames.join(" "), extension: "html" }];
  const compiled = await postcss([tailwind(config)]).process("@tailwind utilities;", { from: undefined });
  const emitted = new Map<string, string>();
  compiled.root.walkRules((rule) => {
    const declarations: string[] = [];
    rule.walkDecls((declaration) => {
      declarations.push(`${declaration.prop}: ${declaration.value}`);
    });
    emitted.set(rule.selector.replace(/^\./, "").replace(/\\/g, ""), declarations.join("; "));
  });
  return emitted;
}

const BRAND_COLORS = Object.keys(brandColors) as SchemaVaultsBrandColor[];

describe("brand colours", () => {
  test.each(BRAND_COLORS)("'%s' emits a rule with and without an opacity modifier", async (color) => {
    const classNames = ["bg", "text", "border", "ring", "fill", "from", "via", "to"].flatMap((utility) => [
      `${utility}-${color}`,
      `${utility}-${color}/10`,
    ]);
    const emitted = await compileUtilities(classNames);
    expect(classNames.filter((className) => !emitted.has(className))).toEqual([]);
    for (const className of classNames) {
      expect(emitted.get(className)).toContain(`var(--${color})`);
      // Tailwind's placeholder must never reach the stylesheet.
      expect(emitted.get(className)).not.toContain("<alpha-value>");
    }
  });

  test.each(BRAND_COLORS)("'%s' carries the requested alpha into the emitted value", async (color) => {
    const emitted = await compileUtilities([`bg-${color}`, `bg-${color}/10`]);
    expect(emitted.get(`bg-${color}/10`)).toBe(
      `background-color: color-mix(in oklab, var(--${color}) calc(0.1 * 100%), transparent)`,
    );
    // Without a modifier the colour stays fully opaque.
    expect(emitted.get(`bg-${color}`)).toContain("--tw-bg-opacity: 1");
  });

  test.each(BRAND_COLORS)("'%s' is still a plain CSS value outside of Tailwind", (color) => {
    // Used in inline styles and SVG attributes, where `<alpha-value>` would be invalid CSS.
    expect(getSchemaVaultsBrandColor(color)).toBe(`var(--${color})`);
    expect(brandColors[color]).toBe(`var(--${color})`);
  });
});
