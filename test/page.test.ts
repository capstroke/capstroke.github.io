import { expect, test } from "vitest";
import { images, loadThemes, shortcuts, singles } from "../scripts/images.ts";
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

// The planned topics in the order of the overview page and the README (#22). A new topic is
// added together with its first key, so none is ever empty.
const planned = [
  "Keys",
  "Modifiers",
  "Arrows",
  "Editing",
  "Letters",
  "Numbers",
  "Function keys",
  "Symbols",
  "Numpad",
  "Mouse",
  "Ctrl and a letter",
  "Ctrl+Shift and a letter",
  "Alt and a letter",
  "Ctrl+Alt and Option+Cmd",
  "Shift and a letter",
  "Cmd and a letter",
  "Shift+Cmd and a letter",
  "Digits with modifiers",
  "Arrows with modifiers",
  "Editing keys with modifiers",
  "Function keys with modifiers",
  "Mouse with modifiers",
  "Windows and Linux",
  "macOS",
  // Shortcuts that wait for their own topic.
  "Other",
];

test("topics come in the planned order and none is empty", () => {
  const topics = [...Object.keys(singles), ...Object.keys(shortcuts)];
  expect(topics).toEqual(planned.filter((topic) => topics.includes(topic)));
  for (const ids of [...Object.values(singles), ...Object.values(shortcuts)]) {
    expect(ids.length).toBeGreaterThan(0);
  }
});

test("the overview has a heading for each topic", () => {
  const headings = (level: number) =>
    [...overview.matchAll(new RegExp(`<h${level}>([^<]+)</h${level}>`, "g"))].map(
      ([, text]) => text,
    );
  expect(headings(2)).toEqual(["Groups", ...Object.keys(singles), "Shortcuts"]);
  expect(headings(3)).toEqual(Object.keys(shortcuts));
});

test("tiles load lazily and know their size", () => {
  const svgs = new Map(images(themes.slice(0, 1)));
  const tiles = [...overview.matchAll(/<button class="tile"[^>]*><img ([^>]+)>/g)];
  expect(tiles.length).toBeGreaterThan(40);
  for (const [, attributes = ""] of tiles) {
    const [, src = "", width, height] =
      attributes.match(/^src="([^"]+)" alt="[^"]*" width="(\d+)" height="(\d+)" loading="lazy"$/) ??
      [];
    expect(svgs.get(src), src).toContain(` width="${width}" height="${height}" `);
  }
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
