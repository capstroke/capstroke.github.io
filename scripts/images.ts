import { readdirSync, readFileSync } from "node:fs";
import { chord, cluster, clusters, render, type Theme } from "../packages/core/src/index.ts";

const root = new URL("../", import.meta.url);

export const loadThemes = (): Theme[] =>
  readdirSync(new URL("themes/", root))
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => JSON.parse(readFileSync(new URL(`themes/${file}`, root), "utf8")) as Theme);

/** Names by topic. A topic is a heading on the overview page and a row in the README. */
export type Topics = Readonly<Record<string, readonly string[]>>;

const alphabet = [..."abcdefghijklmnopqrstuvwxyz"];
/** The letters, all by default, after the same modifiers, like ctrl+a to ctrl+z. */
const withLetters = (modifiers: string, letters = alphabet) =>
  letters.map((letter) => `${modifiers}+${letter}`);

// New keys go into their topic here and into the same row of the tables in the README.
export const singles: Topics = {
  Keys: ["space", "enter", "esc", "tab"],
  Modifiers: [
    "shift",
    "leftshift",
    "rightshift",
    "ctrl",
    "cmd",
    "alt",
    "opt",
    "win",
    "super",
    "fn",
    "leftctrl",
    "rightctrl",
  ],
  Arrows: ["up", "down", "left", "right"],
  Editing: [
    "backspace",
    "delete",
    "insert",
    "home",
    "end",
    "pageup",
    "pagedown",
    "capslock",
    "return",
  ],
  Letters: alphabet,
  Numbers: [..."1234567890"],
  "Function keys": Array.from({ length: 12 }, (_, i) => `f${i + 1}`),
  Symbols: [
    "comma",
    "period",
    "slash",
    "semicolon",
    "apostrophe",
    "leftbracket",
    "rightbracket",
    "backslash",
    "minus",
    "equals",
    "backtick",
    "plus",
    "question",
    "exclamation",
    "colon",
    "tilde",
    "less",
    "greater",
    "asterisk",
  ],
  Mouse: [
    "click",
    "rightclick",
    "middleclick",
    "doubleclick",
    "scroll",
    "scrollup",
    "scrolldown",
    "mousemove",
    "drag",
    "rightdrag",
    "middledrag",
  ],
};
export const shortcuts: Topics = {
  "Ctrl and a letter": withLetters("ctrl"),
  "Ctrl+Shift and a letter": withLetters("ctrl+shift"),
  "Alt and a letter": withLetters("alt"),
  "Cmd and a letter": withLetters("cmd"),
  "Shift+Cmd and a letter": withLetters("shift+cmd"),
  "Digits with modifiers": ["ctrl", "cmd", "alt", "shift"].flatMap((modifier) =>
    [..."1234567890"].map((digit) => `${modifier}+${digit}`),
  ),
  "Arrows with modifiers": [
    "shift",
    "ctrl",
    "alt",
    "cmd",
    "opt",
    "ctrl+shift",
    "ctrl+alt",
    "alt+shift",
    "opt+cmd",
  ].flatMap((modifiers) => ["up", "down", "left", "right"].map((arrow) => `${modifiers}+${arrow}`)),
  "Editing keys with modifiers": [
    "ctrl+space",
    "shift+space",
    "ctrl+shift+space",
    "ctrl+enter",
    "cmd+enter",
    "shift+enter",
    "ctrl+shift+enter",
    "ctrl+backspace",
    "cmd+backspace",
    "alt+backspace",
    "opt+backspace",
    "ctrl+delete",
    "shift+delete",
    "shift+insert",
    "ctrl+home",
    "ctrl+end",
    "shift+home",
    "shift+end",
    "ctrl+pageup",
    "ctrl+pagedown",
    "shift+pageup",
    "shift+pagedown",
    "ctrl+shift+pageup",
    "ctrl+shift+pagedown",
    "ctrl+plus",
    "ctrl+minus",
    "ctrl+equals",
    "cmd+plus",
    "cmd+minus",
    "cmd+equals",
    "ctrl+slash",
    "cmd+slash",
    "ctrl+period",
    "ctrl+backslash",
    "ctrl+leftbracket",
    "ctrl+rightbracket",
    "cmd+leftbracket",
    "cmd+rightbracket",
    "ctrl+backtick",
  ],
  "Mouse with modifiers": [
    "shift+click",
    "ctrl+click",
    "cmd+click",
    "alt+click",
    "opt+click",
    "shift+rightclick",
    "ctrl+rightclick",
    "ctrl+shift+click",
    "ctrl+scroll",
    "cmd+scroll",
    "shift+scroll",
    "alt+scroll",
    "shift+middleclick",
    "shift+drag",
    "alt+drag",
    "ctrl+drag",
    "opt+drag",
    "space+drag",
  ],
  "Windows and Linux": [
    "shift+tab",
    "ctrl+tab",
    "ctrl+shift+tab",
    "ctrl+shift+esc",
    "ctrl+alt+delete",
    "ctrl+comma",
    "alt+enter",
    "alt+f4",
    "alt+tab",
    "alt+space",
    "win+d",
    "win+l",
    "win+r",
    "win+tab",
    "win+shift+s",
    "super+enter",
    "super+d",
    "super+space",
    "super+q",
    "super+f",
    "super+l",
    "super+tab",
    "super+shift+q",
  ],
  macOS: [
    "cmd+tab",
    "cmd+space",
    "cmd+comma",
    "cmd+backtick",
    "ctrl+cmd+f",
    "ctrl+cmd+q",
    "opt+cmd+esc",
    "shift+cmd+3",
    "shift+cmd+4",
    "shift+cmd+5",
  ],
};

/** All names of a topic list, in order. */
export const names = (topics: Topics): string[] => Object.values(topics).flat();

/** Every image as [path, content], for example ["proof/cmd+k.svg", "<svg ...>"]. */
export function* images(themes = loadThemes()): Generator<[path: string, svg: string]> {
  for (const theme of themes) {
    for (const id of [...names(singles), ...names(shortcuts)]) {
      yield [`${theme.id}/${id}.svg`, render(chord(id.split("+")), theme)];
    }
    for (const id of clusters.keys()) yield [`${theme.id}/${id}.svg`, render(cluster(id), theme)];

    // Only single keys and clusters. A table full of looping shortcuts would be hard to read.
    for (const id of names(singles)) {
      yield [`${theme.id}/loop/${id}.svg`, render(chord([id]), theme, { loop: true })];
    }
    for (const id of clusters.keys()) {
      yield [`${theme.id}/loop/${id}.svg`, render(cluster(id), theme, { loop: true })];
    }
  }
}
