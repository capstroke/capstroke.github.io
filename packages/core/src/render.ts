import { icons } from "./icons.ts";
import { CAP_HEIGHT, lettering } from "./lettering.ts";
import { darken, lighten, type Palette, type Role, type Theme } from "./theme.ts";
import type { Key, MouseAction } from "./vocabulary.ts";

/** A key with its position in the image (px) and when it is pressed and released (ms). */
export interface PlacedKey {
  key: Key;
  x: number;
  y: number;
  down: number;
  up: number;
}

export interface Drawing {
  title: string;
  keys: readonly PlacedKey[];
}

export const PITCH = 24;
const GAP = 2;
const HEIGHT = PITCH - GAP;
const FACE = { side: 3, top: 2, bottom: 5 } as const;
const FACE_HEIGHT = HEIGHT - FACE.top - FACE.bottom;
/** How far a pressed cap sinks. The front wall keeps 2px, so it still looks like a cap. */
const TRAVEL = 3;
const CORNER = 4;
const PRESS = "cubic-bezier(.2,.8,.3,1)";
/** Time from one press to the next in looping images (ms). Most of it is rest. */
export const CYCLE = 4000;
/** Width of the outline. */
const EDGE = 0.75;
/** Distance from the rim to the middle of the outline, so that it stays inside the image. */
const INSET = EDGE / 2;

/** Short number: at most two decimals and no leading zero. */
const n = (value: number) => String(Math.round(value * 100) / 100).replace(/^(-?)0\./, "$1.");
const at = (x: number, y: number) => (x || y ? ` transform="translate(${n(x)} ${n(y)})"` : "");
export const capWidth = (key: Key) => Math.round(key.width * PITCH) - GAP;

const WORD_SCALE = 0.69;
/** Words sit on the left like on many real keycaps, single characters in the middle. */
const WORD_START = FACE.side + 3.5;

/** Space between the end of a word and the right inner wall of its cap (px). */
export function labelRoom(key: Key): number {
  if (!("text" in key.legend)) throw new Error(`${key.id} has no text`);
  return capWidth(key) - FACE.side - WORD_START - lettering(key.legend.text).width * WORD_SCALE;
}

const escapeXml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => `&#${char.codePointAt(0)};`);

/** These signs are faint or run together at the scale of a letter. */
const LARGE_SIGNS = "-=+.,;'`:~*";

function legend(key: Key, width: number): string {
  const middle = FACE.top + FACE_HEIGHT / 2;
  if ("icon" in key.legend) {
    return `<path class="i" transform="translate(${n(width / 2 - 5)} ${n(middle - 5)})" d="${icons[key.legend.icon]}"/>`;
  }
  if ("mouse" in key.legend) throw new Error("A mouse has no legend");
  const single = key.legend.text.length === 1;
  const scale = single ? (LARGE_SIGNS.includes(key.legend.text) ? 1 : 0.78) : WORD_SCALE;
  const { path, width: labelWidth } = lettering(key.legend.text);
  const x = single ? (width - labelWidth * scale) / 2 : WORD_START;
  const baseline = middle + (CAP_HEIGHT * scale) / 2;
  return `<path class="i l" transform="translate(${n(x)} ${n(baseline)})scale(${n(scale)})" d="${path}"/>`;
}

function cap(key: Key): string {
  const w = capWidth(key);
  const right = w - FACE.side;
  const bottom = HEIGHT - FACE.bottom;
  return [
    `<path class="s" d="M0 0H${w}V${HEIGHT}H0Z"/>`,
    `<path class="t" d="M0 0H${w}L${right} ${FACE.top + 2}H${FACE.side}Z"/>`,
    `<path class="n" d="M0 ${HEIGHT}H${w}L${right} ${bottom - 2}H${FACE.side}Z"/>`,
    `<rect class="f" x="${FACE.side}" y="${FACE.top}" width="${right - FACE.side}" height="${FACE_HEIGHT}" rx="2.5"/>`,
    `<rect class="e" x="${n(INSET)}" y="${n(INSET)}" width="${n(w - EDGE)}" height="${n(HEIGHT - EDGE)}" rx="${n(CORNER - INSET)}"/>`,
    legend(key, w),
  ].join("");
}

/** The lower edge stays in place while the cap sinks behind it. */
function lowerEdge(w: number): string {
  const r = n(CORNER - INSET);
  return (
    `<path class="e" d="M${n(INSET)} ${HEIGHT / 2}V${HEIGHT - CORNER}a${r} ${r} 0 0 0 ${r} ${r}` +
    `H${w - CORNER}a${r} ${r} 0 0 0 ${r}-${r}V${HEIGHT / 2}"/>`
  );
}

const HALF = "M11 1.5H10.5A6.5 6.5 0 0 0 4 8V9.5H11Z";
const WHEEL = `x="8.5" y="2.75" width="5" height="7.5" rx="2.5"`;
/** Marks on the page next to the mouse. They keep a movement clear in a still picture. */
const MARKS = {
  up: "M24.25 8L27.5 4.75L30.75 8",
  down: "M24.25 14L27.5 17.25L30.75 14",
  // Far enough out that the mouse doesn't touch them at the end of its movement.
  left: "M4.5 7.75L1.25 11L4.5 14.25",
  right: "M29.5 7.75L32.75 11L29.5 14.25",
  // Two ripples beside the left button, for a mouse moved 12px to the right. They keep 1px clear of it.
  twice: "M12.06 9.53A7.6 7.6 0 0 1 11.36 2.9M8.79 10.66A11 11 0 0 1 7.93 2.47",
};

/** `timing` is the class that gives the shapes the press and release times of their key. */
function mouse({ button, motion, count }: MouseAction, timing: string): string {
  const scrolls = motion === "scroll" || motion === "up" || motion === "down";
  // The darker copy below shows through while the button is pressed.
  const pressable = (tag: string, shape: string) =>
    `<${tag} class="n" ${shape}/><${tag} class="f ${count === 2 ? "y" : "q"} ${timing}" ${shape}/>`;
  const mirror = button === "right" ? ` transform="matrix(-1 0 0 1 22 0)"` : "";
  const half =
    button === "left" || button === "right"
      ? `<g class="a"${mirror}>${pressable("path", `d="${HALF}"`)}</g>`
      : "";
  let shapes =
    `<g class="b"><rect class="n" x="2" width="18" height="22" rx="8"/>` +
    `<rect class="f" x="4" y="1.5" width="14" height="17" rx="6.5"/></g>${half}` +
    `<path class="e" d="M11 1.5V9.5M4 9.5H18"/>` +
    `<rect class="e" x="2.38" y=".38" width="17.25" height="21.25" rx="7.6"/>`;
  if (button === "middle" || scrolls) {
    // A turning wheel doesn't darken. Its notch shows the turn.
    const wheel = scrolls
      ? `<rect class="f" ${WHEEL}/><path class="i w ${timing}" d="M9.9 6.5H12.1"/>`
      : pressable("rect", WHEEL);
    shapes += `<g class="a">${wheel}</g><rect class="e" ${WHEEL}/>`;
  }
  const mark = (path: string, moves = "") => `<path class="e o${moves}" d="${path}"/>`;
  if (count === 2) return `<g transform="translate(12 0)">${shapes}</g>${mark(MARKS.twice)}`;
  if (motion === "move") {
    // A CSS transform would replace the attribute, so the shift and the movement need a group each.
    return (
      `<g transform="translate(6 0)"><g class="x ${timing}">${shapes}</g></g>` +
      mark(MARKS.left) +
      mark(MARKS.right)
    );
  }
  if (motion === "scroll") {
    return shapes + mark(MARKS.up, ` w ${timing}`) + mark(MARKS.down, ` w ${timing}`);
  }
  if (motion) {
    return `${shapes}<g transform="translate(22.5 6)">${mark(icons[motion], ` w ${timing}`)}</g>`;
  }
  return shapes;
}

const roleClass: Record<Role, string> = { base: "b", modifier: "m", accent: "a" };

function colorRules(palette: Palette, roles: ReadonlySet<Role>): string {
  const rules = [...roles].map((role) => {
    const { cap: color, legend: ink } = palette[role];
    const c = `.${roleClass[role]} `;
    return (
      `${c}.f{fill:${color}}${c}.s{fill:${darken(color, 0.86)}}${c}.n{fill:${darken(color, 0.72)}}` +
      `${c}.t{fill:${lighten(color, 0.35)}}${c}.i{stroke:${ink}}`
    );
  });
  return `${rules.join("")}.e{stroke:${palette.edge}}`;
}

type Motion = NonNullable<MouseAction["motion"]>;

/** Where a scrolled wheel or a moved mouse is while its button is held: [share of the hold, px]. */
const TRAVELS: Record<Motion, readonly (readonly [number, number])[]> = {
  move: [
    [0.3, -1.75],
    [0.75, 1.75],
  ],
  scroll: [
    [0.3, -2],
    [0.75, 2],
  ],
  up: [[0.4, -2]],
  down: [[0.4, 2]],
};

/** The key whose mouse picture moves, if there is one. */
function moving(keys: readonly PlacedKey[]): { motion: Motion; hold: number } | undefined {
  for (const { key, down, up } of keys) {
    if ("mouse" in key.legend && key.legend.mouse.motion) {
      return { motion: key.legend.mouse.motion, hold: up - down };
    }
  }
  return undefined;
}

/** The class and the keyframes of a movement. `share` is the part of the animation it fills. */
function travel(motion: Motion, share: number): { name: string; keyframes: string } {
  const [name, axis] = motion === "move" ? ["x", "X"] : ["w", "Y"];
  const steps = TRAVELS[motion]
    .map(([at, px]) => `${n(at * share * 100)}%{transform:translate${axis}(${px}px)}`)
    .join("");
  const rest = share < 1 ? `0%,${n(share * 100)}%,to` : "0%,to";
  return { name, keyframes: `@keyframes ${name}{${rest}{transform:none}${steps}}` };
}

const doubles = (keys: readonly PlacedKey[]) =>
  keys.some(({ key }) => "mouse" in key.legend && key.legend.mouse.count === 2);

/** How long a double click takes from the first press to the second release (ms). */
const DOUBLE = 450;

/** Down, up after 90ms, down again 120ms later and up. `duration` is the whole animation. */
function doublePress(duration: number): string {
  const percent = (ms: number) => `${n((ms / duration) * 100)}%`;
  const end = duration === DOUBLE ? "to" : `${percent(DOUBLE)},to`;
  return (
    `@keyframes y{0%,${percent(210)}{opacity:1;animation-timing-function:${PRESS}}` +
    `${percent(90)},${percent(300)}{opacity:.2;animation-timing-function:ease-out}${end}{opacity:1}}`
  );
}

/** Every key is pressed once and then stays still. A double click is pressed twice. */
function motion(keys: readonly PlacedKey[], hasMouse: boolean): string {
  const move = moving(keys);
  const path = move && travel(move.motion, 1);
  const double = doubles(keys);
  return (
    `.p,.q{animation:d 90ms ${PRESS} both,u 150ms ease-out forwards}` +
    (hasMouse ? `.q{animation-name:r,v}` : "") +
    (double ? `.y{animation:y ${DOUBLE}ms both}` : "") +
    (move && path ? `.${path.name}{animation:${path.name} ${move.hold}ms ease-in-out}` : "") +
    keys.map(({ down, up }, i) => `.p${i}{animation-delay:${down}ms,${up}ms}`).join("") +
    `@keyframes d{to{transform:translateY(${TRAVEL}px)}}` +
    `@keyframes u{from{transform:translateY(${TRAVEL}px)}to{transform:none}}` +
    (hasMouse ? `@keyframes r{to{opacity:.2}}@keyframes v{from{opacity:.2}to{opacity:1}}` : "") +
    (double ? doublePress(DOUBLE) : "") +
    (path?.keyframes ?? "")
  );
}

/** All keys share one cycle and only start at different times, so they need equal taps. */
function loopingMotion(keys: readonly PlacedKey[], hasMouse: boolean): string {
  const [first] = keys;
  if (!first) throw new Error("Nothing to animate");
  const hold = first.up - first.down;
  if (keys.some(({ down, up }) => up - down !== hold)) {
    throw new Error("Only keys that are tapped for the same time can loop");
  }
  const percent = (ms: number) => `${n((ms / CYCLE) * 100)}%`;
  const cycle = (name: string, rest: string, pressed: string) =>
    `@keyframes ${name}{0%{${rest};animation-timing-function:${PRESS}}` +
    `${percent(90)},${percent(hold)}{${pressed};animation-timing-function:ease-out}` +
    `${percent(hold + 150)},to{${rest}}}`;
  const move = moving(keys);
  const path = move && travel(move.motion, move.hold / CYCLE);
  const double = doubles(keys);
  return (
    `.p,.q{animation:d ${CYCLE}ms infinite}` +
    (hasMouse ? `.q{animation-name:r}` : "") +
    (double ? `.y{animation:y ${CYCLE}ms infinite}` : "") +
    (path ? `.${path.name}{animation:${path.name} ${CYCLE}ms ease-in-out infinite}` : "") +
    keys.map(({ down }, i) => `.p${i}{animation-delay:${down}ms}`).join("") +
    cycle("d", "transform:none", `transform:translateY(${TRAVEL}px)`) +
    (hasMouse ? cycle("r", "opacity:1", "opacity:.2") : "") +
    (double ? doublePress(CYCLE) : "") +
    (path?.keyframes ?? "")
  );
}

export interface RenderOptions {
  /** Repeat the press with a long pause. Meant for single keys and clusters. */
  loop?: boolean;
}

/** Size of the image in px. */
export function imageSize({ keys }: Drawing): { width: number; height: number } {
  return {
    width: Math.max(...keys.map(({ key, x }) => x + capWidth(key))),
    height: Math.max(...keys.map(({ y }) => y + HEIGHT)),
  };
}

export function render(drawing: Drawing, theme: Theme, options: RenderOptions = {}): string {
  const roles = new Set(drawing.keys.map(({ key }) => key.role));
  const hasMouse = drawing.keys.some(({ key }) => "mouse" in key.legend);
  if (hasMouse) roles.add("base").add("accent");
  const widths = new Set(
    drawing.keys.filter(({ key }) => !("mouse" in key.legend)).map(({ key }) => capWidth(key)),
  );
  const { width, height } = imageSize(drawing);

  const style =
    `.e{fill:none;stroke-width:${n(EDGE)}}` +
    `.i{fill:none;stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round}.l{stroke-width:1.6}` +
    (moving(drawing.keys) || doubles(drawing.keys)
      ? `.o{stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}`
      : "") +
    colorRules(theme.colors, roles) +
    (theme.dark ? `@media (prefers-color-scheme:dark){${colorRules(theme.dark, roles)}}` : "") +
    `@media (prefers-reduced-motion:no-preference){${options.loop ? loopingMotion(drawing.keys, hasMouse) : motion(drawing.keys, hasMouse)}}`;

  const clips = [...widths]
    .map(
      (w) =>
        `<clipPath id="c${w}"><rect width="${w}" height="${HEIGHT}" rx="${CORNER}"/></clipPath>`,
    )
    .join("");

  const shapes = drawing.keys
    .map(({ key, x, y }, index) => {
      if ("mouse" in key.legend) {
        return `<g${at(x, y)}>${mouse(key.legend.mouse, `p${index}`)}</g>`;
      }
      const w = capWidth(key);
      return (
        `<g class="${roleClass[key.role]}"${at(x, y)} clip-path="url(#c${w})">` +
        `<g class="p p${index}" clip-path="url(#c${w})">${cap(key)}</g>${lowerEdge(w)}</g>`
      );
    })
    .join("");

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="t">` +
    `<title id="t">${escapeXml(drawing.title)}</title><style>${style}</style>` +
    `${clips && `<defs>${clips}</defs>`}${shapes}</svg>\n`
  );
}
