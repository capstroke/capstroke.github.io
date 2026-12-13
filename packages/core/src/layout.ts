import { capWidth, PITCH, type Drawing, type PlacedKey } from "./render.ts";
import { clusters, keys, type Key } from "./vocabulary.ts";

const START = 400;
const STAGGER = 120;

function key(id: string): Key {
  const found = keys.get(id);
  if (!found) throw new Error(`Unknown key: ${id}`);
  return found;
}

/** Keys that are held together: pressed one after another, released at once. */
export function chord(ids: readonly string[]): Drawing {
  const release = START + (ids.length - 1) * STAGGER + 450;
  let x = 0;
  const placed = ids.map((id, index): PlacedKey => {
    const current = { key: key(id), x, y: 0, down: START + index * STAGGER, up: release };
    x += capWidth(current.key) + 2;
    return current;
  });
  return { title: placed.map(({ key }) => key.name).join("+"), keys: placed };
}

/** Keys in their real layout, each tapped on its own. */
export function cluster(id: string): Drawing {
  const cells = clusters.get(id);
  if (!cells) throw new Error(`Unknown cluster: ${id}`);
  const placed = cells.map(([keyId, x, y], index): PlacedKey => {
    const down = START + index * 200;
    return { key: key(keyId), x: x * PITCH, y: y * PITCH, down, up: down + 220 };
  });
  return { title: placed.map(({ key }) => key.name).join(", "), keys: placed };
}
