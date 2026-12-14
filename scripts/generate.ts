// Writes every image to dist/, ready to be served as static files.
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { chord, cluster, clusters, render, type Theme } from "../packages/core/src/index.ts";

const root = new URL("../", import.meta.url);

export const loadThemes = (): Theme[] =>
  readdirSync(new URL("themes/", root))
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => JSON.parse(readFileSync(new URL(`themes/${file}`, root), "utf8")) as Theme);

const singles = "space enter shift esc tab click rightclick c e f m p q r x z".split(" ");
const shortcuts = ["ctrl+shift+p", "cmd+k", "shift+click"];

/** Every image as [path, content], for example ["proof/cmd+k.svg", "<svg ...>"]. */
export function* images(themes = loadThemes()): Generator<[path: string, svg: string]> {
  for (const theme of themes) {
    for (const id of [...singles, ...shortcuts]) {
      yield [`${theme.id}/${id}.svg`, render(chord(id.split("+")), theme)];
    }
    for (const id of clusters.keys()) yield [`${theme.id}/${id}.svg`, render(cluster(id), theme)];

    // Only single keys and clusters. A table full of looping shortcuts would be hard to read.
    for (const id of singles) {
      yield [`${theme.id}/loop/${id}.svg`, render(chord([id]), theme, { loop: true })];
    }
    for (const id of clusters.keys()) {
      yield [`${theme.id}/loop/${id}.svg`, render(cluster(id), theme, { loop: true })];
    }
  }
}

if (import.meta.main) {
  const dist = new URL("dist/", root);
  rmSync(dist, { recursive: true, force: true });
  cpSync(new URL("site/public/", root), dist, { recursive: true });
  const paths: string[] = [];
  for (const [path, svg] of images()) {
    const file = new URL(path, dist);
    mkdirSync(new URL("./", file), { recursive: true });
    writeFileSync(file, svg);
    paths.push(path);
  }
  const list = paths.map((path) => `<p><img src="${path}" alt=""> <code>/${path}</code></p>`);
  writeFileSync(
    new URL("index.html", dist),
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">` +
      `<meta name="color-scheme" content="light dark"><title>capstroke</title>` +
      `<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" href="/favicon.svg" type="image/svg+xml">` +
      `<link rel="apple-touch-icon" href="/apple-touch-icon.png">` +
      `<h1>capstroke</h1>${list.join("")}</html>\n`,
  );
  console.log(`${paths.length} images`);
}
