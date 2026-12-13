import { expect, test } from "vitest";
import { chord, cluster, clusters, render } from "../packages/core/src/index.ts";
import { images, loadThemes } from "../scripts/generate.ts";

const proof = loadThemes().find(({ id }) => id === "proof")!;

// GitHub shows these files as images in a pull request, so changes can be reviewed by eye.
test.each([...images([proof])])("%s looks the same", async (path, svg) => {
  await expect(svg).toMatchFileSnapshot(`__snapshots__/${path}`);
});

test("titles name the keys for screen readers", () => {
  expect(render(chord(["ctrl", "shift", "p"]), proof)).toContain(">Ctrl+Shift+P</title>");
  expect(render(chord(["shift", "click"]), proof)).toContain(">Shift+Left click</title>");
  expect(cluster("arrows").title).toBe("Up arrow, Left arrow, Down arrow, Right arrow");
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

test("nothing moves when the reader prefers reduced motion", () => {
  const svg = render(chord(["cmd", "k"]), proof);
  const beforeMotionQuery = svg.slice(
    0,
    svg.indexOf("@media (prefers-reduced-motion:no-preference)"),
  );
  expect(beforeMotionQuery).not.toMatch(/animation|@keyframes/);
});

test("unknown keys are named in the error", () => {
  expect(() => chord(["ctrl", "nope"])).toThrow("Unknown key: nope");
});
