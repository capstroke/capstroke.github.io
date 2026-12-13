export type Role = "base" | "modifier" | "accent";

export interface CapColors {
  cap: string;
  legend: string;
}

export interface Palette extends Readonly<Record<Role, CapColors>> {
  edge: string;
}

export interface Theme {
  id: string;
  name: string;
  colors: Palette;
  /** Used instead of `colors` when the reader's device is in dark mode. */
  dark?: Palette;
}

const channels = (hex: string) =>
  [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));

const toHex = (values: number[]) =>
  `#${values.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;

export const darken = (hex: string, factor: number) =>
  toHex(channels(hex).map((value) => value * factor));

export const lighten = (hex: string, amount: number) =>
  toHex(channels(hex).map((value) => value + (255 - value) * amount));

const luminance = (hex: string) => {
  const [r = 0, g = 0, b = 0] = channels(hex).map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG 2 contrast ratio, from 1 to 21. */
export const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
};
