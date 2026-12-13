import { readdirSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { contrast, type Palette } from "../packages/core/src/index.ts";
import { loadThemes } from "../scripts/generate.ts";

const GITHUB_LIGHT = "#ffffff";
const GITHUB_DARK = "#0d1117";
const roles = ["base", "modifier", "accent"] as const;

const themes = loadThemes();

test("every theme id matches its file name", () => {
  const files = readdirSync(new URL("../themes/", import.meta.url)).sort();
  expect(themes.map(({ id }) => `${id}.json`)).toEqual(files);
  for (const { id } of themes) expect(id).toMatch(/^[a-z]+(-[a-z]+)*$/);
});

describe.each(themes)("theme $id", (theme) => {
  const palettes: Palette[] = theme.dark ? [theme.colors, theme.dark] : [theme.colors];

  test("uses six-digit lower case hex colors", () => {
    for (const palette of palettes) {
      const colors = roles.flatMap((role) => [palette[role].cap, palette[role].legend]);
      for (const color of [...colors, palette.edge]) expect(color).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  test("has readable legends", () => {
    for (const palette of palettes) {
      for (const role of roles) {
        expect(contrast(palette[role].cap, palette[role].legend)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  test("has an outline that shows on light and dark pages", () => {
    for (const { edge } of palettes) {
      expect(contrast(edge, GITHUB_LIGHT)).toBeGreaterThanOrEqual(3);
      expect(contrast(edge, GITHUB_DARK)).toBeGreaterThanOrEqual(3);
    }
  });
});
