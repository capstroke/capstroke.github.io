import { expect, test } from "vitest";
import { images, loadThemes } from "../scripts/images.ts";
import { missingPage, overviewPage } from "../scripts/page.ts";

const themes = loadThemes();
const overview = overviewPage(themes);

test("the overview shows every image and theme", () => {
  const shown = [...overview.matchAll(/data-id="([^"]+)"/g)].map(([, id]) => id);
  const existing = [...images(themes.slice(0, 1))]
    .map(([path]) => path.replace(/^[^/]+\/|\.svg$/g, ""))
    .filter((id) => !id.startsWith("loop/"));
  expect(shown.sort()).toEqual(existing.sort());
  for (const { id } of themes) expect(overview).toContain(`name="theme" value="${id}"`);
});

test("pages allow no inline code and load nothing from other sites", () => {
  for (const page of [overview, missingPage()]) {
    const [, policy] = page.match(/Content-Security-Policy" content="([^"]+)"/) ?? [];
    expect(policy?.split("; ")).toEqual([
      "default-src 'none'",
      "img-src 'self'",
      "style-src 'self'",
      "script-src 'self'",
      "base-uri 'none'",
      "form-action 'none'",
    ]);
    for (const [, source] of page.matchAll(/(?:src|srcset)="([^"]+)"/g)) {
      expect(source).toMatch(/^\/?[a-z][^:]*$/);
    }
  }
});
