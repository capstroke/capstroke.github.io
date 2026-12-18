import type { IconId } from "./icons.ts";
import type { Role } from "./theme.ts";

export type MouseButton = "left" | "right" | "middle";

/** What a mouse picture shows: a highlighted button, a movement, or both for a drag. */
export interface MouseAction {
  button?: MouseButton;
  motion?: "move" | "scroll" | "up" | "down";
  /** A double click presses the button twice. */
  count?: 2;
}

export interface Key {
  id: string;
  /** Name for screen readers, used in the image title. */
  name: string;
  role: Role;
  /** Width in keyboard units, where a letter key is 1. */
  width: number;
  legend: { text: string } | { icon: IconId } | { mouse: MouseAction };
}

const text = (id: string, label: string, width: number, role: Role): Key => ({
  id,
  name: label,
  role,
  width,
  legend: { text: label },
});

const letters = [..."abcdefghijklmnopqrstuvwxyz"].map((c) => text(c, c.toUpperCase(), 1, "base"));
const numbers = [..."1234567890"].map((c) => text(c, c, 1, "base"));
// One width for the whole row, so they line up like on a keyboard.
const functionKeys = Array.from({ length: 12 }, (_, i) =>
  text(`f${i + 1}`, `F${i + 1}`, 1.25, "modifier"),
);

// The title is a word, because screen readers skip most signs and "[" breaks a Markdown image.
const sign = (id: string, label: string, name: string): Key => ({
  id,
  name,
  role: "base",
  width: 1,
  legend: { text: label },
});
const signs = [
  sign("comma", ",", "Comma"),
  sign("period", ".", "Period"),
  sign("slash", "/", "Slash"),
  sign("semicolon", ";", "Semicolon"),
  sign("apostrophe", "'", "Apostrophe"),
  sign("leftbracket", "[", "Left bracket"),
  sign("rightbracket", "]", "Right bracket"),
  sign("backslash", "\\", "Backslash"),
  sign("minus", "-", "Minus"),
  sign("equals", "=", "Equals"),
  sign("backtick", "`", "Backtick"),
  sign("plus", "+", "Plus"),
  // Own pictures and not Shift with another key, because they sit on different keys per layout.
  sign("question", "?", "Question mark"),
  sign("exclamation", "!", "Exclamation mark"),
  sign("colon", ":", "Colon"),
  sign("tilde", "~", "Tilde"),
  sign("less", "<", "Less than"),
  sign("greater", ">", "Greater than"),
  sign("asterisk", "*", "Asterisk"),
];

/** A picture with a movement or a double press needs room for the marks next to the mouse. */
const mouse = (id: string, name: string, action: MouseAction): Key => ({
  id,
  name,
  role: "accent",
  width: action.motion || action.count ? 1.5 : 1,
  legend: { mouse: action },
});

const arrows = (["up", "down", "left", "right"] as const).map((id): Key => ({
  id,
  name: `${id[0]?.toUpperCase()}${id.slice(1)} arrow`,
  role: "base",
  width: 1,
  legend: { icon: id },
}));

export const keys: ReadonlyMap<string, Key> = new Map(
  [
    text("ctrl", "Ctrl", 1.5, "modifier"),
    text("shift", "Shift", 1.75, "modifier"),
    text("leftshift", "Left Shift", 2.5, "modifier"),
    text("rightshift", "Right Shift", 2.75, "modifier"),
    { id: "cmd", name: "Cmd", role: "modifier", width: 1.25, legend: { icon: "command" } } as const,
    {
      id: "opt",
      name: "Option",
      role: "modifier",
      width: 1.25,
      legend: { icon: "option" },
    } as const,
    text("alt", "Alt", 1.25, "modifier"),
    // The word, never the logo.
    {
      id: "win",
      name: "Windows key",
      role: "modifier",
      width: 1.25,
      legend: { text: "Win" },
    } as const,
    text("super", "Super", 1.75, "modifier"),
    text("fn", "Fn", 1.25, "modifier"),
    text("leftctrl", "Left Ctrl", 2.5, "modifier"),
    text("rightctrl", "Right Ctrl", 2.5, "modifier"),
    ...letters,
    ...numbers,
    ...functionKeys,
    ...signs,
    ...arrows,
    text("esc", "Esc", 1.25, "modifier"),
    text("tab", "Tab", 1.5, "modifier"),
    text("space", "Space", 3, "base"),
    text("enter", "Enter", 2, "accent"),
    text("backspace", "Backspace", 2.75, "modifier"),
    // The key that deletes forward. The Mac key labelled delete is Backspace.
    text("delete", "Delete", 2, "modifier"),
    text("insert", "Insert", 2, "modifier"),
    text("home", "Home", 1.75, "modifier"),
    text("end", "End", 1.5, "modifier"),
    text("pageup", "Page Up", 2.25, "modifier"),
    text("pagedown", "Page Down", 2.75, "modifier"),
    text("capslock", "Caps Lock", 2.75, "modifier"),
    // What Mac keyboards print on Enter.
    text("return", "Return", 2, "accent"),
    mouse("click", "Left click", { button: "left" }),
    mouse("rightclick", "Right click", { button: "right" }),
    mouse("middleclick", "Middle click", { button: "middle" }),
    mouse("doubleclick", "Double click", { button: "left", count: 2 }),
    mouse("scroll", "Scroll", { motion: "scroll" }),
    mouse("scrollup", "Scroll up", { motion: "up" }),
    mouse("scrolldown", "Scroll down", { motion: "down" }),
    mouse("mousemove", "Move mouse", { motion: "move" }),
    mouse("drag", "Left drag", { button: "left", motion: "move" }),
    mouse("rightdrag", "Right drag", { button: "right", motion: "move" }),
    mouse("middledrag", "Middle drag", { button: "middle", motion: "move" }),
  ].map((key) => [key.id, key]),
);

/** Key groups drawn in their real layout. Offsets are in keyboard units. */
export const clusters: ReadonlyMap<
  string,
  readonly (readonly [id: string, x: number, y: number])[]
> = new Map([
  [
    "wasd",
    [
      ["w", 0.75, 0],
      ["a", 0, 1],
      ["s", 1, 1],
      ["d", 2, 1],
    ],
  ],
  [
    "arrows",
    [
      ["up", 1, 0],
      ["left", 0, 1],
      ["down", 1, 1],
      ["right", 2, 1],
    ],
  ],
  [
    "hjkl",
    [
      ["h", 0, 0],
      ["j", 1, 0],
      ["k", 2, 0],
      ["l", 3, 0],
    ],
  ],
]);
