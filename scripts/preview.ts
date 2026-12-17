// Puts every key of every theme on one page, on GitHub's light and dark background.
// Writes dist/preview.html and prints its size, so that a browser can turn it into a picture.
// Themes stand side by side, because headless Chrome hangs on a screenshot 24,000 px tall.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const dist = new URL("../dist/", import.meta.url);
const SCALE = 2;
const GAP = 16;
const PADDING = 32;
/** Width of one half. */
const HALF = 800;

const folders = readdirSync(dist, { withFileTypes: true }).filter((entry) => entry.isDirectory());
let content = "";
let tallest = 0;

for (const [column, { name }] of folders.entries()) {
  let x = PADDING;
  let y = PADDING + 40;
  let rowHeight = 0;
  let keys = "";
  for (const file of readdirSync(new URL(`${name}/`, dist)).filter((f) => f.endsWith(".svg"))) {
    const svg = readFileSync(new URL(`${name}/${file}`, dist), "utf8");
    const [, width = 0, height = 0] = (svg.match(/ width="(\d+)" height="(\d+)"/) ?? []).map(
      (size) => Number(size) * SCALE,
    );
    if (!width || !height) throw new Error(`No size in ${name}/${file}`);
    if (x + width > HALF - PADDING) {
      x = PADDING;
      y += rowHeight + GAP;
      rowHeight = 0;
    }
    keys += `<img src="${name}/${file}" width="${width}" style="left:${x}px;top:${y}px">`;
    x += width + GAP;
    rowHeight = Math.max(rowHeight, height);
  }
  const height = y + rowHeight + PADDING;
  for (const [index, mode] of ["light", "dark"].entries()) {
    const left = (column * 2 + index) * HALF;
    content += `<section class="${mode}" style="left:${left}px"><h2>${name}</h2>${keys}</section>`;
  }
  tallest = Math.max(tallest, height);
}

writeFileSync(
  new URL("preview.html", dist),
  `<!doctype html><meta charset="utf-8"><title>Preview</title><style>
body { margin: 0; font: 20px sans-serif }
section { position: absolute; top: 0; width: ${HALF}px; height: ${tallest}px }
h2 { position: absolute; left: ${PADDING}px; margin: 24px 0; font-size: 20px }
img { position: absolute }
.light { color-scheme: light; background: #fff; color: #1f2328 }
.dark { color-scheme: dark; background: #0d1117; color: #f0f6fc }
</style>${content}\n`,
);
console.log(`${folders.length * HALF * 2},${tallest}`);
