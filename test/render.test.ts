import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { chord, cluster, clusters, render } from "../packages/core/src/index.ts";
import { CYCLE } from "../packages/core/src/render.ts";
import { images, loadThemes, shortcuts, singles } from "../scripts/images.ts";

const proof = loadThemes().find(({ id }) => id === "proof")!;

// GitHub shows these files as images in a pull request, so changes can be reviewed by eye.
test.each([...images([proof])])("%s looks the same", async (path, svg) => {
  await expect(svg).toMatchFileSnapshot(`__snapshots__/${path}`);
});

test("titles name the keys for screen readers", () => {
  expect(render(chord(["ctrl", "shift", "p"]), proof)).toContain(">Ctrl+Shift+P</title>");
  expect(render(chord(["shift", "click"]), proof)).toContain(">Shift+Left click</title>");
  expect(render(chord(["rightclick"]), proof)).toContain(">Right click</title>");
  expect(render(chord(["leftshift"]), proof)).toContain(">Left Shift</title>");
  expect(cluster("arrows").title).toBe("Up arrow, Left arrow, Down arrow, Right arrow");
});

test("the README lists exactly the images that exist", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  const table = readme.slice(readme.indexOf("| Groups"), readme.indexOf("Each one comes"));
  const listed = [...table.matchAll(/`([^`]+)`/g)].map(([, name]) => `proof/${name}.svg`);
  const existing = [...images([proof])].map(([path]) => path).filter((p) => !p.includes("/loop/"));
  expect(listed.sort()).toEqual(existing.sort());
});

test("the README has one row per topic, with the same names in the same order", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  const tables = readme.slice(readme.indexOf("| Groups"), readme.indexOf("Each one comes"));
  const rows = [...tables.matchAll(/^\| (\w[^|]*?) +\|(.*)\|$/gm)].map(([, topic, cell = ""]) => [
    topic,
    [...cell.matchAll(/`([^`]+)`/g)].map(([, name]) => name),
  ]);
  expect(rows).toEqual([
    ["Groups", [...clusters.keys()]],
    ...Object.entries(singles),
    ...Object.entries(shortcuts),
  ]);
});

test("every image link in the README works and has the right alt text", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  const existing = new Map(images());
  const host = "https://capstroke.github.io/";
  const attribute = (tag: string, name: string) => tag.match(new RegExp(` ${name}="(.*?)"`))?.[1];
  const links = [
    ...[...readme.matchAll(/!\[(.*?)\]\((.*?)\)/g)].map(([, alt, url = ""]) => ({ alt, url })),
    ...[...readme.matchAll(/<img\s[^>]*>/g)].map(([tag]) => ({
      alt: attribute(tag, "alt"),
      url: attribute(tag, "src") ?? "",
    })),
  ];
  const keycaps = links.filter(({ url }) => /^$|^https?:\/\/capstroke\./.test(url));
  expect(keycaps.length).toBeGreaterThan(10);
  for (const { alt, url } of keycaps) {
    expect(url.startsWith(host), `"${url}" is not on ${host}`).toBe(true);
    const svg = existing.get(url.slice(host.length)) ?? "";
    expect(svg, `${url} does not exist`).not.toBe("");
    expect(svg, url).toContain(`>${alt}</title>`);
  }
});

test("keys are pressed in order and released within 2.5 seconds", () => {
  const drawings = [chord(["ctrl", "shift", "cmd", "p"]), ...[...clusters.keys()].map(cluster)];
  for (const { keys } of drawings) {
    const downs = keys.map(({ down }) => down);
    expect(downs).toEqual([...downs].sort((a, b) => a - b));
    for (const { down, up } of keys) expect(up).toBeGreaterThan(down + 90);
    expect(Math.max(...keys.map(({ up }) => up)) + 150).toBeLessThanOrEqual(2500);
  }
});

test("only images in the loop folder repeat", () => {
  for (const [path, svg] of images([proof])) {
    expect(svg.includes("infinite"), path).toBe(path.includes("/loop/"));
  }
});

test("a looping cluster finishes its round before the next one starts", () => {
  for (const id of clusters.keys()) {
    const ups = cluster(id).keys.map(({ up }) => up);
    expect(Math.max(...ups) + 150).toBeLessThan(CYCLE / 2);
  }
});

test("shortcuts that are held together can't loop", () => {
  expect(() => render(chord(["cmd", "k"]), proof, { loop: true })).toThrow("same time");
});

test.each([false, true])(
  "nothing moves when the reader prefers reduced motion (loop: %s)",
  (loop) => {
    for (const drawing of [
      cluster("wasd"),
      chord(["drag"]),
      chord(["scroll"]),
      chord(["doubleclick"]),
    ]) {
      const svg = render(drawing, proof, { loop });
      const beforeMotionQuery = svg.slice(
        0,
        svg.indexOf("@media (prefers-reduced-motion:no-preference)"),
      );
      expect(beforeMotionQuery, drawing.title).not.toMatch(/animation|@keyframes|translate[XY]/);
    }
  },
);

test("unknown keys are named in the error", () => {
  expect(() => chord(["ctrl", "nope"])).toThrow("Unknown key: nope");
});
