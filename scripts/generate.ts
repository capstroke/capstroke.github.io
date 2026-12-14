// Writes every image and the overview page to dist/, ready to be served as static files.
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { images, loadThemes } from "./images.ts";
import { missingPage, overviewPage } from "./page.ts";

const root = new URL("../", import.meta.url);
const dist = new URL("dist/", root);
const themes = loadThemes();

rmSync(dist, { recursive: true, force: true });
cpSync(new URL("site/public/", root), dist, { recursive: true });

let count = 0;
for (const [path, svg] of images(themes)) {
  const file = new URL(path, dist);
  mkdirSync(new URL("./", file), { recursive: true });
  writeFileSync(file, svg);
  count++;
}

writeFileSync(new URL("index.html", dist), overviewPage(themes));
writeFileSync(new URL("404.html", dist), missingPage());
console.log(`${count} images`);
