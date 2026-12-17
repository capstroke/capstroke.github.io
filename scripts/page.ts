// The overview page and the page for wrong links. The demo site will replace them later.
import {
  chord,
  cluster,
  clusters,
  imageSize,
  type Drawing,
  type Theme,
} from "../packages/core/src/index.ts";
import { lettering } from "../packages/core/src/lettering.ts";
import { shortcuts, singles } from "./images.ts";

const REPO = "https://github.com/capstroke/capstroke.github.io";
const DESCRIPTION = "Keycaps for the Controls section of your README. Every image is one link.";

/** A word in the same single-line lettering as the keys. */
function word(text: string): string {
  const { width, path } = lettering(text);
  return `<svg viewBox="-1 -11.2 ${(width + 2).toFixed(2)} 15.2" aria-hidden="true"><path d="${path}"/></svg>`;
}

const heading = (text: string) =>
  `<h1><span class="hidden">${text}</span>${text.split(" ").map(word).join("")}</h1>`;

/** Lazy images with their real size, so a long page only loads what is on screen. */
function tile(id: string, drawing: Drawing, loops: boolean, theme: Theme): string {
  const { title } = drawing;
  const { width, height } = imageSize(drawing);
  return (
    `<button class="tile" data-id="${id}" data-title="${title}"${loops ? " data-loops" : ""}>` +
    `<img src="${theme.id}/${id}.svg" alt="${title}" width="${width}" height="${height}" loading="lazy">` +
    `<code>${id}</code></button>`
  );
}

const tiles = (list: string[]) => `<div class="tiles">${list.join("")}</div>`;
const section = (title: string, content: string) =>
  `<section><h2>${title}</h2>${content}</section>`;

/** `base` is empty where relative links work, so the page also opens straight from the disk. */
function layout(title: string, content: string, base = ""): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="color-scheme" content="light dark">
<title>${title}</title>
<meta name="description" content="${DESCRIPTION}">
<meta property="og:title" content="capstroke">
<meta property="og:description" content="${DESCRIPTION}">
<meta property="og:url" content="https://capstroke.github.io/">
<meta property="og:image" content="https://capstroke.github.io/social-preview.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}favicon.ico" sizes="32x32">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${base}apple-touch-icon.png">
<link rel="stylesheet" href="${base}style.css">
</head>
<body>
<header>
<a href="${base || "#"}"><picture><source media="(prefers-color-scheme: dark)" srcset="${base}wordmark-dark.svg"><img src="${base}wordmark-light.svg" alt="capstroke" width="206" height="44"></picture></a>
<a class="key" href="${REPO}">GitHub</a>
</header>
${content}
</body>
</html>
`;
}

export function overviewPage(themes: Theme[]): string {
  const [first] = themes;
  if (!first) throw new Error("There are no themes");
  const single = (id: string) => tile(id, chord([id]), true, first);
  const shortcut = (id: string) => tile(id, chord(id.split("+")), false, first);
  const themeChoices = themes.map(
    ({ id, name }, index) =>
      `<label><input type="radio" name="theme" value="${id}"${index === 0 ? " checked" : ""}><span class="key">${name}</span></label>`,
  );

  return layout(
    "capstroke: keycaps for your README",
    `<main>
<div class="intro">
${heading("Keycaps for your README")}
<p>One link per image. They press themselves, so you don't have to.</p>
</div>
<div class="sheet">
<img class="stray one" src="greenhouse/esc.svg" alt="">
<img class="stray two" src="proof/click.svg" alt="">
<img class="stray three" src="greenhouse/wasd.svg" alt="">
<form>
<fieldset><legend>Theme</legend>${themeChoices.join("")}</fieldset>
<fieldset><legend>Press</legend><label><input type="radio" name="press" value="once" checked><span class="key">Once</span></label><label><input type="radio" name="press" value="loop"><span class="key">Again and again</span></label></fieldset>
</form>
<p class="hint">Click a key to copy it as Markdown.<span class="keyboard"> Or press one on your keyboard and see what happens.</span></p>
${section("Groups", tiles([...clusters.keys()].map((id) => tile(id, cluster(id), true, first))))}
${Object.entries(singles)
  .map(([topic, ids]) => section(topic, tiles(ids.map(single))))
  .join("\n")}
${section(
  "Shortcuts",
  `<p class="note">These always press once.</p>` +
    Object.entries(shortcuts)
      .map(([topic, ids]) => `<h3>${topic}</h3>${tiles(ids.map(shortcut))}`)
      .join(""),
)}
</div>
<p class="copied" role="status"></p>
</main>
<footer>
<p>This is an early preview. Links can still change until the first release.</p>
<p>Is your favorite key missing? <a href="${REPO}/issues/new?template=missing-key.yml">Tell me which one.</a> The images are free to use anywhere, without credit.</p>
</footer>
<script src="script.js"></script>`,
  );
}

export const missingPage = (): string =>
  layout(
    "Key not found",
    `<main>
<div class="intro">
${heading("This key fell off")}
<p>There is no image at this address. Maybe it's a typo, maybe the key doesn't exist yet.</p>
<p class="actions"><a class="key" href="/">See all keys</a> <a class="key light" href="${REPO}/issues/new?template=missing-key.yml">Ask for a key</a></p>
</div>
</main>`,
    "/",
  );
