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

function say(text) {
  status.textContent = text;
  clearTimeout(hide);
  hide = setTimeout(() => (status.textContent = ""), 4000);
}

for (const tile of tiles) {
  tile.addEventListener("click", async () => {
    const markdown = `![${tile.dataset.title}](${SITE}${path(tile)})`;
    try {
      await navigator.clipboard.writeText(markdown);
      say(`Copied: ${markdown}`);
    } catch {
      say(markdown);
    }
  });
}

// The browser keeps its own shortcuts. The page only shows which key was pressed.
const names = { " ": "space", Escape: "esc" };
const arrows = /^Arrow/;

function find(key) {
  if (arrows.test(key)) return "arrows";
  const id = names[key] ?? key.toLowerCase();
  if (tiles.some(({ dataset }) => dataset.id === id)) return id;
  return id.length === 1 ? ["wasd", "hjkl"].find((group) => group.includes(id)) : undefined;
}

function press(event, pressed) {
  const id = find(event.key);
  for (const tile of tiles) {
    if (tile.dataset.id === id) tile.classList.toggle("pressed", pressed);
  }
}

addEventListener("keydown", (event) => press(event, true));
addEventListener("keyup", (event) => press(event, false));
addEventListener("blur", () => tiles.forEach((tile) => tile.classList.remove("pressed")));
form.addEventListener("change", update);
// Browsers restore the last choice after a reload.
update();
