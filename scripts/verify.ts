// Compares every published file with dist/. Run `pnpm generate` first.
// Another address can be passed: node scripts/verify.ts https://example.com/
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const host = new URL(process.argv[2] ?? "https://capstroke.github.io/");
const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const AT_ONCE = 20;
/** A new version can take a few minutes to arrive everywhere. */
const ATTEMPTS = 20;
const PAUSE = 15_000;

/** Path on the site and content of every file. */
const files = new Map(
  readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .map((file) => [relative(dist, file).replaceAll(sep, "/"), readFileSync(file)]),
);
// The images are in folders. The favicon alone doesn't count.
if (![...files.keys()].some((path) => /\/.+\.svg$/.test(path))) {
  throw new Error("There are no images in dist/");
}

/** Returns what is wrong with a published file, or undefined if it is fine. */
async function problem(path: string, expected: Buffer): Promise<string | undefined> {
  try {
    const response = await fetch(new URL(path, host), { signal: AbortSignal.timeout(20_000) });
    const content = Buffer.from(await response.arrayBuffer());
    if (response.status !== 200) return `status ${response.status}`;
    const type = response.headers.get("content-type") ?? "nothing";
    if (path.endsWith(".svg") && !type.startsWith("image/svg+xml")) return `served as ${type}`;
    return content.equals(expected) ? undefined : "different content";
  } catch (error) {
    return String(error);
  }
}

let wrong = new Map<string, string>();
let left = [...files];
for (let attempt = 1; left.length > 0 && attempt <= ATTEMPTS; attempt++) {
  if (attempt > 1) {
    console.log(`Not up to date yet: ${left.length}, for example ${left[0]?.[0]}. Trying again.`);
    await wait(PAUSE);
  }
  const found = new Map<string, string>();
  for (let i = 0; i < left.length; i += AT_ONCE) {
    await Promise.all(
      left.slice(i, i + AT_ONCE).map(async ([path, expected]) => {
        const text = await problem(path, expected);
        if (text) found.set(path, text);
      }),
    );
  }
  wrong = found;
  left = left.filter(([path]) => found.has(path));
}

for (const [path, text] of wrong) console.error(`${new URL(path, host)}: ${text}`);
console.log(`${files.size - wrong.size} of ${files.size} files on ${host} are correct`);
if (wrong.size > 0) process.exitCode = 1;
