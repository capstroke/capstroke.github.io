import { SaxesParser } from "saxes";
import { expect, test } from "vitest";
import { render, type Drawing } from "../packages/core/src/index.ts";
import { images, loadThemes } from "../scripts/images.ts";

// These files end up in other people's READMEs, so anything not listed here fails.
const allowed: Record<string, readonly string[]> = {
  svg: ["xmlns", "width", "height", "viewBox", "role", "aria-labelledby"],
  title: ["id"],
  style: [],
  defs: [],
  clipPath: ["id"],
  g: ["class", "transform", "clip-path"],
  rect: ["class", "x", "y", "width", "height", "rx"],
  path: ["class", "transform", "d"],
};

/** Returns what is left of the CSS after removing everything the renderer may use. */
const unknownCss = (css: string) =>
  css
    .replace(/@media \(prefers-(color-scheme:dark|reduced-motion:no-preference)\)/g, "")
    .replace(/@keyframes [a-z]+/g, "")
    .replace(/\b(translate[XY]|cubic-bezier)\([-\d.,a-z]+\)/g, "")
    .match(/[\w-]*\(|@[\w-]*|[\\<"'/]|NaN|undefined|null|Infinity/g) ?? [];

function problems(svg: string): string[] {
  const found: string[] = [];
  const open: string[] = [];
  const ids: string[] = [];
  const references: string[] = [];
  const parser = new SaxesParser();
  parser.on("error", (error) => found.push(error.message));
  parser.on("doctype", () => found.push("doctype"));
  parser.on("processinginstruction", () => found.push("processing instruction"));
  parser.on("cdata", () => found.push("cdata"));
  parser.on("comment", () => found.push("comment"));
  parser.on("opentag", ({ name, attributes }) => {
    const parent = open.at(-1);
    open.push(name);
    if (parent === "style" || parent === "title") found.push(`<${name}> inside <${parent}>`);
    const attributeNames = allowed[name];
    if (!attributeNames) return found.push(`<${name}>`);
    for (const [attribute, value] of Object.entries(attributes)) {
      if (!attributeNames.includes(attribute)) found.push(`${name}[${attribute}]`);
      if (/NaN|undefined|null|Infinity/.test(value)) found.push(`${name}[${attribute}]: ${value}`);
      if (attribute === "id") ids.push(value);
      if (attribute === "aria-labelledby") references.push(value);
      if (attribute === "clip-path") {
        const reference = /^url\(#(c\d+)\)$/.exec(value)?.[1];
        if (reference) references.push(reference);
        else found.push(value);
      }
    }
  });
  parser.on("closetag", () => open.pop());
  parser.on("text", (text) => {
    if (open.at(-1) === "style") found.push(...unknownCss(text).map((part) => `css: ${part}`));
  });
  parser.write(svg).close();

  if (!svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" ')) found.push("namespace");
  if (!/<title id="t">(?!undefined)[^<]*[^<\s][^<]*<\/title>/.test(svg)) found.push("title");
  if (!/^<svg [^>]*role="img" aria-labelledby="t">/.test(svg)) found.push("label");
  if (new Set(ids).size !== ids.length) found.push("duplicate id");
  for (const id of references) if (!ids.includes(id)) found.push(`missing id: ${id}`);
  return found;
}

test.each([...images()])("%s is safe and small", (_, svg) => {
  expect(problems(svg)).toEqual([]);
  expect(Buffer.byteLength(svg)).toBeLessThanOrEqual(4096);
});

test("the check catches unsafe files", () => {
  const start = `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="t">`;
  const wrap = (content: string) => `${start}<title id="t">Test</title>${content}</svg>`;
  expect(problems(wrap(""))).toEqual([]);
  for (const bad of [
    "<script>alert(1)</script>",
    '<path onload="alert(1)"/>',
    '<image href="https://example.com/a.png"/>',
    "<foreignObject/>",
    "<style>@import 'https://example.com/a.css';</style>",
    "<style>.a{fill:url(https://example.com/a)}</style>",
    "<style><g/>@import 'https://example.com/a.css';</style>",
    '<style>.a{background:image-set("https://example.com/a")}</style>',
    "<style>.a{background:src(https://example.com/a)}</style>",
    "<style>.a{fill:#NaNNaNNaN}</style>",
    '<g clip-path="url(https://example.com/a#b)"/>',
    '<g clip-path="url(#c22)"/>',
    '<g transform="translate(NaN 0)"/>',
    '<path d="undefined"/>',
    '<path d="null"/>',
    '<clipPath id="t"/>',
    "<g>",
  ]) {
    expect(problems(wrap(bad)), bad).not.toEqual([]);
  }
  expect(problems(`${start}</svg>`)).toContain("title");
  expect(problems(`${start}<title id="t"> </title></svg>`)).toContain("title");
  expect(problems(wrap("").replace(' role="img"', ""))).toContain("label");
  expect(problems(wrap("<style>.a{transform:scale(2)}</style>"))).toEqual(["css: scale("]);
  expect(problems(wrap("<style>.a{transform:rotate(9deg)}</style>"))).toEqual(["css: rotate("]);
  expect(problems(wrap("<style>.a{transform:translate(1px,2px)}</style>"))).toEqual([
    "css: translate(",
  ]);
  expect(problems('<svg xmlns="http://example.com"><title id="t">Test</title></svg>')).toContain(
    "namespace",
  );
});

test("titles are escaped", () => {
  const [theme] = loadThemes();
  const title = `</title><script>alert("x")</script>&'`;
  const key = {
    id: "k",
    name: title,
    role: "base",
    width: 1,
    legend: { text: "K" },
  } as const;
  const drawing: Drawing = { title, keys: [{ key, x: 0, y: 0, down: 0, up: 1 }] };
  expect(problems(render(drawing, theme!))).toEqual([]);
});
