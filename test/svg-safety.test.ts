import { SaxesParser } from "saxes";
import { expect, test } from "vitest";
import { render, type Drawing } from "../packages/core/src/index.ts";
import { images, loadThemes } from "../scripts/generate.ts";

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

function problems(svg: string): string[] {
  const found: string[] = [];
  let element = "";
  const parser = new SaxesParser();
  parser.on("error", (error) => found.push(error.message));
  parser.on("doctype", () => found.push("doctype"));
  parser.on("processinginstruction", () => found.push("processing instruction"));
  parser.on("cdata", () => found.push("cdata"));
  parser.on("comment", () => found.push("comment"));
  parser.on("opentag", ({ name, attributes }) => {
    element = name;
    const attributeNames = allowed[name];
    if (!attributeNames) return found.push(`<${name}>`);
    for (const [attribute, value] of Object.entries(attributes)) {
      if (!attributeNames.includes(attribute)) found.push(`${name}[${attribute}]`);
      if (attribute === "clip-path" && !/^url\(#c\d+\)$/.test(value)) found.push(value);
    }
  });
  parser.on("text", (text) => {
    if (element !== "style") return;
    if (/url\(|@import|@font-face|expression|\\|</i.test(text)) found.push("style content");
  });
  parser.write(svg).close();
  return found;
}

test.each([...images()])("%s is safe and small", (_, svg) => {
  expect(problems(svg)).toEqual([]);
  expect(Buffer.byteLength(svg)).toBeLessThanOrEqual(4096);
});

test("the check catches unsafe files", () => {
  const wrap = (content: string) => `<svg xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
  for (const bad of [
    "<script>alert(1)</script>",
    '<path onload="alert(1)"/>',
    '<image href="https://example.com/a.png"/>',
    "<foreignObject/>",
    "<style>@import 'https://example.com/a.css';</style>",
    "<style>.a{fill:url(https://example.com/a)}</style>",
    '<g clip-path="url(https://example.com/a#b)"/>',
    "<g>",
  ]) {
    expect(problems(wrap(bad)), bad).not.toEqual([]);
  }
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
