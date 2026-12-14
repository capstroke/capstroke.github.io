import { readdirSync, readFileSync } from "node:fs";
import { chord, cluster, clusters, render, type Theme } from "../packages/core/src/index.ts";

const root = new URL("../", import.meta.url);

export const loadThemes = (): Theme[] =>
  readdirSync(new URL("themes/", root))
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => JSON.parse(readFileSync(new URL(`themes/${file}`, root), "utf8")) as Theme);

// New keys go here and into the table in the README.
export const singles = [
  ..."space enter shift leftshift rightshift esc tab click rightclick".split(" "),
  ..."up down left right".split(" "),
  ..."abcdefghijklmnopqrstuvwxyz1234",
];
export const shortcuts = ["ctrl+shift+p", "cmd+k", "shift+click"];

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
