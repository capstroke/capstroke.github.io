// Symbols are drawn here instead of taken from a font, so they look the same everywhere.
// Each one is a stroked path in a 10 x 10 box.
export const icons = {
  command:
    "M3.4 3.4H6.6V6.6H3.4ZM3.4 3.4V2.1A1.3 1.3 0 1 0 2.1 3.4ZM6.6 3.4H7.9A1.3 1.3 0 1 0 6.6 2.1ZM6.6 6.6V7.9A1.3 1.3 0 1 0 7.9 6.6ZM3.4 6.6H2.1A1.3 1.3 0 1 0 3.4 7.9Z",
  option: "M.8 2H3.4L6.6 8H9.2M6.2 2H9.2",
  up: "M5 8.6V1.6M1.9 4.7L5 1.6L8.1 4.7",
  down: "M5 1.4V8.4M1.9 5.3L5 8.4L8.1 5.3",
  left: "M8.6 5H1.6M4.7 1.9L1.6 5L4.7 8.1",
  right: "M1.4 5H8.4M5.3 1.9L8.4 5L5.3 8.1",
} as const;

export type IconId = keyof typeof icons;
