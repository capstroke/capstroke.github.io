const SITE = "https://capstroke.github.io/";

const tiles = [...document.querySelectorAll(".tile")];
const form = document.querySelector("form");
const status = document.querySelector(".copied");
let hide;

const path = ({ dataset }) => {
  const choice = new FormData(form);
  const loop = choice.get("press") === "loop" && "loops" in dataset;
  return `${choice.get("theme")}/${loop ? "loop/" : ""}${dataset.id}.svg`;
};

function update() {
  for (const tile of tiles) tile.querySelector("img").src = path(tile);
}

function say(text, stay = false) {
  status.textContent = text;
  clearTimeout(hide);
  if (!stay) hide = setTimeout(() => (status.textContent = ""), 4000);
}

for (const tile of tiles) {
  tile.addEventListener("click", async () => {
    const markdown = `![${tile.dataset.title}](${SITE}${path(tile)})`;
    try {
      await navigator.clipboard.writeText(markdown);
      say(`Copied: ${markdown}`);
    } catch {
      say(`Your browser didn't allow copying. Here is the text: ${markdown}`, true);
    }
  });
}

// The browser keeps its own shortcuts. The page only shows which key was pressed.
const names = { " ": "space", Escape: "esc" };
const arrows = /^Arrow/;
/** Keys that exist twice and also have an image for each side. */
const sides = { ShiftLeft: "leftshift", ShiftRight: "rightshift" };

function find(key, code) {
  if (arrows.test(key)) return ["arrows"];
  const id = names[key] ?? key.toLowerCase();
  const ids = [id, sides[code]].filter((id) => tiles.some(({ dataset }) => dataset.id === id));
  if (ids.length || id.length > 1) return ids;
  return ["wasd", "hjkl"].filter((group) => group.includes(id)).slice(0, 1);
}

/** Which physical key holds down which images. One image can be held by several keys. */
const held = new Map();

function show() {
  const ids = [...held.values()].flat();
  for (const tile of tiles) tile.classList.toggle("pressed", ids.includes(tile.dataset.id));
}

addEventListener("keydown", ({ key, code }) => {
  const ids = find(key, code);
  if (ids.length) held.set(code, ids);
  show();
});
addEventListener("keyup", ({ key, code, shiftKey }) => {
  // macOS doesn't report the release of other keys while Cmd is down.
  if (key === "Meta") held.clear();
  else held.delete(code);
  // Windows only reports the last Shift that is released.
  if (key === "Shift" && !shiftKey) for (const side in sides) held.delete(side);
  show();
});
addEventListener("blur", () => {
  held.clear();
  show();
});

form.addEventListener("change", update);
// Browsers restore the last choice when you come back, some of them only after this script ran.
addEventListener("pageshow", update);
