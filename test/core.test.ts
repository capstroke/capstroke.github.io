import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { lettering, shift } from "../packages/core/src/lettering.ts";

const source = new URL("../packages/core/src/", import.meta.url);
const files = readdirSync(source, { recursive: true, encoding: "utf8" });

// TypeScript already rejects Node and browser APIs here. This closes the ways around it.
test.each(files.filter((file) => file.endsWith(".ts")))("%s runs on any host", (file) => {
  const code = readFileSync(new URL(file, source), "utf8");
  expect(code).not.toMatch(/\/\/\/\s*<reference|globalThis|@ts-(ignore|nocheck|expect-error)/);
  for (const [, from] of code.matchAll(
    /^(?:(?:import|export|\}) .*\bfrom |import )"([^"]+)";$/gm,
  )) {
    expect(from).toMatch(/^\.\.?\//);
  }
});

test("letters move without changing their shape", () => {
  expect(shift("M0 0H5V-3Z", 10)).toBe("M10 0H15V-3Z");
  expect(shift("M0-1C.5-2 1-3 2-4", 1)).toBe("M1-1C1.5-2 2-3 3-4");
  expect(lettering("Shift").width).toBeGreaterThan(lettering("S").width);
  expect(lettering("Left Shift").width).toBeGreaterThan(lettering("LeftShift").width);
});

test.each(["M0 0h5", "M0 0A1 1 0 0 1 2 2", "M0 0z"])("%s is rejected as a letter", (path) => {
  expect(() => shift(path, 0)).toThrow("Unsupported path command");
});
