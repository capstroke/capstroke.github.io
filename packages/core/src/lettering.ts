// Single-line lettering in the style of engraved keycaps, drawn for this project.
// Each character is a stroked path with absolute commands. The baseline is y = 0,
// capitals are 10 high and small letters 6.6. `width` is the width of the drawing.
interface Glyph {
  width: number;
  path: string;
}

const glyph = (width: number, path: string): Glyph => ({ width, path });

const glyphs: Readonly<Record<string, Glyph>> = {
  " ": glyph(1, ""),
  "-": glyph(5, "M0-5H5"),
  "=": glyph(5.6, "M0-6.4H5.6M0-3H5.6"),
  // As large as the minus, and half a unit right of its box like the apostrophe.
  "+": glyph(5, "M.5-5H5.5M3-7.5V-2.5"),
  ".": glyph(0.9, "M0-.9H.9V0H0Z"),
  ",": glyph(1.6, "M1.4-1.4L.4 1"),
  ";": glyph(1.6, "M.6-6.4H1.5V-5.5H.6ZM1.4-1.4L.4 1"),
  // Half a unit right of its box, so on a 1x screen the line covers one pixel column and not two.
  "'": glyph(0, "M.5-10V-6.8"),
  "`": glyph(2.2, "M0-10L2.2-7.4"),
  "/": glyph(4.6, "M0 .6L4.6-10.6"),
  "\\": glyph(4.6, "M0-10.6L4.6 .6"),
  "?": glyph(
    5.4,
    "M0-7.8C.2-9.2 1.2-10 2.7-10C4.3-10 5.4-9.1 5.4-7.6C5.4-5.4 2.7-5.6 2.7-3.2M2.25-.9H3.15V0H2.25Z",
  ),
  // Half a pixel right of its box at the letter scale, for the same reason as the apostrophe.
  "!": glyph(0.9, "M1.09-10V-3.2M.64-.9H1.54V0H.64Z"),
  ":": glyph(0.9, "M0-.9H.9V0H0ZM0-6.4H.9V-5.5H0Z"),
  "~": glyph(7, "M0-3.8C.2-5.3 .9-6.1 2-6.1C3.5-6.1 3.5-3.7 5-3.7C6.1-3.7 6.8-4.5 7-6"),
  "<": glyph(5, "M5-8.4L0-4.7L5-1"),
  ">": glyph(5, "M0-8.4L5-4.7L0-1"),
  "*": glyph(5.2, "M2.6-9.6V-3.6M0-8.1L5.2-5.1M5.2-8.1L0-5.1"),
  "[": glyph(2.8, "M2.8-11H0V1.2H2.8"),
  "]": glyph(2.8, "M0-11H2.8V1.2H0"),
  "1": glyph(2.8, "M0-7.8L2.8-10V0"),
  "2": glyph(6, "M.2-7.3C.4-9 1.5-10 3-10C4.7-10 5.8-9 5.8-7.4C5.8-4.8 2-3.2 0 0H6"),
  "3": glyph(
    6,
    "M.3-8C.7-9.3 1.7-10 3-10C4.6-10 5.6-9 5.6-7.6S4.6-5.3 2.8-5.3C4.8-5.3 6-4.3 6-2.7S4.8 0 3 0C1.5 0 .4-.8 0-2.2",
  ),
  "4": glyph(6.4, "M4.8 0V-10L0-3H6.4"),
  "5": glyph(
    6,
    "M5.4-10H.9L.4-5.6C1.1-6.2 2-6.5 2.9-6.5C4.8-6.5 6-5.2 6-3.3S4.7 0 2.9 0C1.5 0 .4-.7 0-1.9",
  ),
  "6": glyph(
    6,
    "M5.4-8.6C5-9.5 4.2-10 3.2-10C1.2-10 0-8 0-4.4C0-1.6 1.2 0 3 0S6-1.3 6-3.1S4.8-6.1 3.1-6.1S0-4.9 0-3.4",
  ),
  "7": glyph(5.8, "M0-10H5.8L1.8 0"),
  "8": glyph(
    6,
    "M3-5.3C1.5-5.3 .5-6.3 .5-7.6S1.5-10 3-10S5.5-9 5.5-7.6S4.5-5.3 3-5.3C1.2-5.3 0-4.3 0-2.7S1.2 0 3 0S6-1.1 6-2.7S4.8-5.3 3-5.3Z",
  ),
  "9": glyph(
    6,
    "M.6-1.4C1-.5 1.8 0 2.8 0C4.8 0 6-2 6-5.6C6-8.4 4.8-10 3-10S0-8.7 0-6.9S1.2-3.9 2.9-3.9S6-5.1 6-6.6",
  ),
  // The slash tells it apart from the O.
  "0": glyph(6, "M3-10C1.1-10 0-8 0-5S1.1 0 3 0S6-2 6-5S4.9-10 3-10ZM1.9-3.2L4.1-6.8"),
  A: glyph(6.8, "M0 0L3.4-10L6.8 0M1.1-3.3H5.7"),
  B: glyph(
    6.2,
    "M0 0V-10H3.2C4.8-10 5.8-9.1 5.8-7.6S4.8-5.2 3.2-5.2H0M3.2-5.2C5.1-5.2 6.2-4.2 6.2-2.6S5.1 0 3.2 0H0",
  ),
  C: glyph(6.4, "M6.4-7.4C6-9 4.9-10 3.4-10C1.4-10 0-8 0-5S1.4 0 3.4 0C4.9 0 6-1 6.4-2.6"),
  D: glyph(6.6, "M0 0V-10H2.6C5-10 6.6-8.2 6.6-5S5 0 2.6 0Z"),
  E: glyph(5.8, "M5.8 0H0V-10H5.8M0-5.2H4.8"),
  F: glyph(5.6, "M0 0V-10H5.6M0-5.2H4.6"),
  G: glyph(
    6.6,
    "M6.4-7.4C6-9 4.9-10 3.4-10C1.4-10 0-8 0-5S1.4 0 3.4 0C5.4 0 6.6-1.4 6.6-3.6V-4.4H3.8",
  ),
  H: glyph(6.4, "M0 0V-10M6.4 0V-10M0-5.2H6.4"),
  I: glyph(4, "M0-10H4M2-10V0M0 0H4"),
  J: glyph(4.6, "M4.6-10V-2.6C4.6-1 3.7 0 2.3 0S0-1 0-2.6"),
  K: glyph(6.4, "M0 0V-10M6.2-10L0-3.8M2.3-6.1L6.4 0"),
  L: glyph(5.4, "M0-10V0H5.4"),
  M: glyph(7.6, "M0 0V-10L3.8-3.4L7.6-10V0"),
  N: glyph(6.6, "M0 0V-10L6.6 0V-10"),
  O: glyph(6.8, "M3.4-10C1.3-10 0-8 0-5S1.3 0 3.4 0S6.8-2 6.8-5S5.5-10 3.4-10Z"),
  P: glyph(6.4, "M0 0V-10H3.4C5.3-10 6.4-8.9 6.4-7.2S5.3-4.4 3.4-4.4H0"),
  Q: glyph(7, "M3.4-10C1.3-10 0-8 0-5S1.3 0 3.4 0S6.8-2 6.8-5S5.5-10 3.4-10ZM4.2-2.8L7 .4"),
  R: glyph(6.4, "M0 0V-10H3.4C5.3-10 6.4-8.9 6.4-7.2S5.3-4.4 3.4-4.4H0M3.4-4.4L6.4 0"),
  S: glyph(
    6.2,
    "M6-7.8C5.7-9.2 4.6-10 3.1-10C1.4-10 .3-9 .3-7.5C.3-4.2 6.2-6 6.2-2.6C6.2-1 5 0 3.1 0C1.4 0 .2-.9 0-2.4",
  ),
  T: glyph(6.4, "M0-10H6.4M3.2-10V0"),
  U: glyph(6.4, "M0-10V-3.4C0-1.3 1.2 0 3.2 0S6.4-1.3 6.4-3.4V-10"),
  V: glyph(6.8, "M0-10L3.4 0L6.8-10"),
  W: glyph(9, "M0-10L2.2 0L4.5-8.4L6.8 0L9-10"),
  X: glyph(6.4, "M0-10L6.4 0M6.4-10L0 0"),
  Y: glyph(6.6, "M0-10L3.3-4.6L6.6-10M3.3-4.6V0"),
  Z: glyph(6, "M0-10H6L0 0H6"),
  a: glyph(
    4.8,
    "M4.8-6.6V0M4.8-3.3C4.8-5.3 3.9-6.6 2.4-6.6S0-5.3 0-3.3S.9 0 2.4 0S4.8-1.3 4.8-3.3",
  ),
  b: glyph(5, "M0-10V0M0-3.3C0-5.3 1-6.6 2.6-6.6S5-5.3 5-3.3S4.2 0 2.6 0S0-1.3 0-3.3"),
  c: glyph(4.4, "M4.4-5C4-6 3.3-6.6 2.4-6.6C.9-6.6 0-5.3 0-3.3S.9 0 2.4 0C3.3 0 4-.6 4.4-1.6"),
  d: glyph(4.8, "M4.8-10V0M4.8-3.3C4.8-5.3 3.9-6.6 2.4-6.6S0-5.3 0-3.3S.9 0 2.4 0S4.8-1.3 4.8-3.3"),
  e: glyph(
    4.8,
    "M0-3.5H4.8C4.8-5.4 3.9-6.6 2.4-6.6C.9-6.6 0-5.3 0-3.3S.9 0 2.5 0C3.4 0 4.1-.4 4.5-1.3",
  ),
  f: glyph(3.5, "M1.5 0V-8C1.5-9.3 2.2-10 3.5-10M0-6.6H3.2"),
  g: glyph(
    4.8,
    "M4.8-6.6V.2C4.8 1.8 3.9 2.8 2.4 2.8C1.4 2.8 .7 2.5 .2 1.8M4.8-3.3C4.8-5.3 3.9-6.6 2.4-6.6S0-5.3 0-3.3S.9 0 2.4 0S4.8-1.3 4.8-3.3",
  ),
  h: glyph(4.6, "M0 0V-10M0-4C0-5.6 1-6.6 2.4-6.6S4.6-5.7 4.6-4.2V0"),
  i: glyph(0, "M0 0V-6.6M0-9.5V-9.4"),
  k: glyph(4.4, "M0 0V-10M4.2-6.6L0-2.6M1.7-4.2L4.4 0"),
  l: glyph(0, "M0 0V-10"),
  m: glyph(
    7.6,
    "M0 0V-6.6M0-4C0-5.6 .9-6.6 2-6.6S3.8-5.7 3.8-4.2V0M3.8-4C3.8-5.6 4.7-6.6 5.8-6.6S7.6-5.7 7.6-4.2V0",
  ),
  n: glyph(4.6, "M0 0V-6.6M0-4C0-5.6 1-6.6 2.4-6.6S4.6-5.7 4.6-4.2V0"),
  o: glyph(4.8, "M2.4-6.6C.9-6.6 0-5.3 0-3.3S.9 0 2.4 0S4.8-1.3 4.8-3.3S3.9-6.6 2.4-6.6Z"),
  p: glyph(5, "M0 2.8V-6.6M0-3.3C0-5.3 1-6.6 2.6-6.6S5-5.3 5-3.3S4.2 0 2.6 0S0-1.3 0-3.3"),
  r: glyph(3, "M0 0V-6.6M0-4C.2-5.6 1.4-6.6 3-6.6"),
  s: glyph(
    4.2,
    "M4-5.2C3.8-6.1 3-6.6 2.1-6.6C1-6.6 .2-5.9 .2-5C.2-2.8 4.2-4 4.2-1.8C4.2-.6 3.3 0 2.1 0C1 0 .2-.6 0-1.6",
  ),
  t: glyph(3.2, "M1.6-9V0M0-6.6H3.2"),
  u: glyph(4.6, "M0-6.6V-2.4C0-.9 .8 0 2.2 0C3.6 0 4.6-1 4.6-2.6M4.6-6.6V0"),
  w: glyph(7.2, "M0-6.6L1.7 0L3.6-5.4L5.5 0L7.2-6.6"),
  y: glyph(4.8, "M0-6.6L2.5-.2M4.8-6.6L2.2 1.4C1.8 2.5 1.2 2.8 .3 2.8"),
};

export const CAP_HEIGHT = 10;
const SPACING = 3.2;

/** Moves a path to the right. Only supports absolute commands without arcs. */
export function shift(path: string, dx: number): string {
  const unsupported = path.match(/[^MLHVCSQTZ\d\s.,-]/);
  if (unsupported) throw new Error(`Unsupported path command: ${unsupported[0]}`);
  if (dx === 0) return path;
  return path.replace(/([A-Z])([^A-Z]*)/g, (_, command: string, data: string) => {
    if (command === "V" || command === "Z") return command + data;
    const values = (data.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    return (
      command +
      values
        .map((value, i) => (command === "H" || i % 2 === 0 ? value + dx : value))
        .map((value) => Math.round(value * 100) / 100)
        .join(" ")
        .replace(/ -/g, "-")
    );
  });
}

export function lettering(label: string): Glyph {
  let x = 0;
  let path = "";
  for (const char of label) {
    const found = glyphs[char];
    if (!found) throw new Error(`No glyph for ${JSON.stringify(char)}`);
    path += shift(found.path, x);
    x += found.width + SPACING;
  }
  return { width: x - SPACING, path };
}
