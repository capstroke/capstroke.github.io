import { describe, expect, test } from "vitest";
import { clusters, keys } from "../packages/core/src/index.ts";
import { labelRoom } from "../packages/core/src/render.ts";
import { names, shortcuts, singles } from "../scripts/images.ts";

// Rules for names. The README explains the ones readers need under "Names". Published links never
// change, so a name has to be right before it ships.

const MODIFIERS = ["win", "super", "ctrl", "alt", "opt", "shift", "cmd"];
const WINDOWS_AND_LINUX = ["win", "super", "alt"];
const MAC = ["opt", "cmd"];
/** Mouse pictures that move or have marks. They are larger, so they take fewer modifiers. */
const LARGE_MOUSE =
  "scroll scrollup scrolldown drag rightdrag middledrag mousemove doubleclick".split(" ");
/** Characters that need Shift on a US keyboard have their own names instead. */
const SYMBOLS = (
  "comma period slash semicolon apostrophe leftbracket rightbracket backslash minus equals " +
  "backtick plus question exclamation colon tilde less greater asterisk dollar leftbrace " +
  "rightbrace at percent hash doublequote underscore caret pipe ampersand leftparen rightparen"
).split(" ");
/** Shortcuts use shift, ctrl and alt without a side. Fn never reaches a web page. */
const NOT_IN_SHORTCUTS = "fn leftshift rightshift leftctrl rightctrl leftalt rightalt".split(" ");

// People will guess these, and the alias list (#48) needs them free.
const GUESSES = (
  "del escape control command option windows meta bksp ins pgup pgdn caps prtsc prtscn grave " +
  "backquote quote singlequote dot dash hyphen equal openbracket closebracket bracketleft " +
  "bracketright star bang exclam questionmark bar leftclick arrowup arrowdown arrowleft " +
  "arrowright spacebar lshift rshift lctrl rctrl lalt ralt contextmenu numpadadd " +
  "numpadsubtract numpadmultiply numpaddivide numpaddecimal"
).split(" ");
const digits = [..."0123456789"];
const nonZero = [..."123456789"];
const reserved = new Set([
  ...GUESSES,
  ...digits.flatMap((d) => [`num${d}`, `kp${d}`]),
  // Windows can't create files with these names.
  ..."con prn aux nul".split(" "),
  ...nonZero.flatMap((d) => [`com${d}`, `lpt${d}`]),
  // Kept for controller buttons, together with every name that starts with "pad" or "dpad".
  ..."leftstick rightstick leftstickpress rightstickpress".split(" "),
]);

const isMouse = (id: string) => {
  const key = keys.get(id);
  return key !== undefined && "mouse" in key.legend;
};

/** Everything that is wrong with a shortcut name. */
function problems(name: string): string[] {
  const parts = name.split("+");
  const found: string[] = [];
  if (parts.length < 2) found.push("needs at least two parts");
  for (const part of parts) {
    if (!keys.has(part)) found.push(`${part} is not a key`);
    if (NOT_IN_SHORTCUTS.includes(part)) found.push(`${part} can't be part of a shortcut`);
  }

  const last = parts.at(-1) ?? "";
  if (MODIFIERS.includes(last)) found.push(`ends with the modifier ${last}`);
  let held = parts.slice(0, -1);
  // Hold Space and drag to pan, as in many design tools.
  if (held.at(-1) === "space" && isMouse(last)) held = held.slice(0, -1);

  for (const part of held) {
    if (!MODIFIERS.includes(part)) found.push(`${part} is held but isn't a modifier`);
  }
  const order = held.filter((part) => MODIFIERS.includes(part)).map((p) => MODIFIERS.indexOf(p));
  if (order.some((position, i) => i > 0 && position <= (order[i - 1] ?? -1))) {
    found.push(`modifiers must come once each, in the order ${MODIFIERS.join(" ")}`);
  }
  // Every held key counts, Space too, because each one makes the image larger.
  const holding = parts.length - 1;
  if (holding > 3) found.push("holds more than three keys");
  if (LARGE_MOUSE.includes(last) && holding > 2) {
    found.push("holds more than two keys with a moving mouse picture");
  }
  if (parts.includes("shift") && parts.some((part) => SYMBOLS.includes(part))) {
    found.push("has shift with a symbol key, use the name of the shifted character");
  }
  if (parts.includes("win") && parts.includes("super")) found.push("has win and super");
  const windows = parts.some((part) => WINDOWS_AND_LINUX.includes(part));
  if (windows && parts.some((part) => MAC.includes(part))) {
    found.push("mixes the Windows and Linux keys with the Mac keys");
  }
  return found;
}

const published = [...names(singles), ...names(shortcuts), ...clusters.keys()];

test("names are lower case letters and digits, joined by +", () => {
  for (const name of published) expect(name).toMatch(/^[a-z0-9]+(\+[a-z0-9]+)*$/);
});

test.each(names(shortcuts))("%s follows the rules for shortcuts", (name) => {
  expect(problems(name)).toEqual([]);
});

test.each(["shift+cmd+z", "space+click", "shift+1", "ctrl+shift+click", "ctrl+shift+cmd+p"])(
  "%s would be allowed",
  (name) => {
    expect(problems(name)).toEqual([]);
  },
);

describe("each rule catches a wrong name", () => {
  test.each([
    ["p", "needs at least two parts"],
    ["ctrl+nope", "nope is not a key"],
    ["shift+ctrl+p", "in the order"],
    ["ctrl+ctrl+p", "in the order"],
    ["ctrl+shift", "ends with the modifier shift"],
    ["tab+a", "tab is held but isn't a modifier"],
    ["space+a", "space is held but isn't a modifier"],
    ["win+ctrl+alt+shift+p", "holds more than three keys"],
    ["ctrl+alt+shift+space+click", "holds more than three keys"],
    ["ctrl+alt+shift+scroll", "holds more than two keys with a moving mouse picture"],
    ["ctrl+alt+space+drag", "holds more than two keys with a moving mouse picture"],
    ["shift+comma", "shift with a symbol key"],
    ["win+super+l", "win and super"],
    ["alt+cmd+i", "mixes the Windows and Linux keys with the Mac keys"],
    ["fn+f1", "fn can't be part of a shortcut"],
    ["leftshift+a", "leftshift can't be part of a shortcut"],
  ])("%s: %s", (name, problem) => {
    expect(problems(name).join("\n")).toContain(problem);
  });
});

test("every word fits on its cap with 4px to spare", () => {
  for (const key of keys.values()) {
    if (!("text" in key.legend) || key.legend.text.length === 1) continue;
    expect(labelRoom(key), `${key.id} needs a wider cap`).toBeGreaterThanOrEqual(4);
  }
});

test("names that people guess or that are planned for later stay free", () => {
  for (const name of [...published, ...keys.keys()]) {
    expect(reserved.has(name), name).toBe(false);
    expect(name, name).not.toMatch(/^d?pad/);
  }
});

// Screen readers skip most signs, and a title like "[" breaks the Markdown image the overview page copies.
test("every title is made of words", () => {
  for (const key of keys.values()) {
    expect(key.name, key.id).toMatch(/^[A-Za-z0-9]+([ -][A-Za-z0-9]+)*$/);
  }
});
