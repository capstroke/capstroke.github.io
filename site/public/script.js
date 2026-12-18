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
const names = {
  " ": "space",
  Control: "ctrl",
  Meta: "cmd",
  // Firefox before version 118.
  OS: "cmd",
  Escape: "esc",
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  ",": "comma",
  ".": "period",
  "/": "slash",
  ";": "semicolon",
  "'": "apostrophe",
  "[": "leftbracket",
  "]": "rightbracket",
  "\\": "backslash",
  "-": "minus",
  "=": "equals",
  // By key and never by code: macOS swaps the codes of the keys left of 1 and left of Z on ISO keyboards.
  "`": "backtick",
  "+": "plus",
  "?": "question",
  "!": "exclamation",
  ":": "colon",
  "~": "tilde",
  "<": "less",
  ">": "greater",
  "*": "asterisk",
};
const groups = {
  wasd: ["w", "a", "s", "d"],
  arrows: ["up", "down", "left", "right"],
  hjkl: ["h", "j", "k", "l"],
};
/** One physical key with a different print on Mac, Windows and Linux keyboards. */
const prints = { alt: ["opt"], cmd: ["win", "super"], enter: ["return"] };
/** Keys that exist twice and also have an image for each side. */
const sides = {
  ShiftLeft: "leftshift",
  ShiftRight: "rightshift",
  ControlLeft: "leftctrl",
  ControlRight: "rightctrl",
};
const pairs = { Shift: ["ShiftLeft", "ShiftRight"], Control: ["ControlLeft", "ControlRight"] };

const exists = (id) => tiles.some(({ dataset }) => dataset.id === id);

function find(key, code) {
  let id = names[key] ?? key.toLowerCase();
  // Shift and layouts like French give & é % and so on on the digit row.
  // A dead key (AltGr+7 for the backtick on French layouts) waits for the next key and is not a digit.
  if (!exists(id) && key !== "Dead" && /^Digit\d$/.test(code)) id = code.slice(-1);
  const inGroups = Object.keys(groups).filter((group) => groups[group].includes(id));
  return [id, ...(prints[id] ?? []), sides[code], ...inGroups].filter(exists);
}

/** Which physical key holds down which images. One image can be held by several keys. */
const held = new Map();

function show() {
  const ids = [...held.values()].flat();
  for (const tile of tiles) tile.classList.toggle("pressed", ids.includes(tile.dataset.id));
}

let capsLock;
addEventListener("keydown", ({ key, code, repeat }) => {
  // Windows repeats Caps Lock while it is held, which would light the tile again and again.
  if (key === "CapsLock" && repeat) return;
  // Windows sends a Control keydown before AltGr, but nobody pressed Ctrl.
  if (key === "AltGraph") held.delete("ControlLeft");
  const ids = find(key, code);
  if (ids.length) held.set(code, ids);
  // macOS sends no keyup when Caps Lock turns on, and Firefox on macOS never does.
  if (key === "CapsLock") {
    clearTimeout(capsLock);
    capsLock = setTimeout(() => {
      // Only Caps Lock: Linux can put it on a Shift key, which stays down.
      const rest = (held.get(code) ?? []).filter((id) => id !== "capslock");
      if (rest.length) held.set(code, rest);
      else held.delete(code);
      show();
    }, 300);
  }
  show();
});
addEventListener("keyup", (event) => {
  const { key, code } = event;
  // macOS doesn't report the release of other keys while Cmd is down. It does for modifiers.
  if (key === "Meta" || key === "OS") {
    for (const down of held.keys()) {
      if (!/^(Shift|Control|Alt)/.test(down)) held.delete(down);
    }
  } else {
    held.delete(code);
  }
  // Windows only reports the last Shift that is released. Once the modifier is up, both sides are.
  if (key in pairs && !event.getModifierState(key)) {
    for (const side of pairs[key]) held.delete(side);
  }
  show();
});
addEventListener("blur", () => {
  held.clear();
  show();
});

form.addEventListener("change", update);
// Browsers restore the last choice when you come back, some of them only after this script ran.
addEventListener("pageshow", update);
