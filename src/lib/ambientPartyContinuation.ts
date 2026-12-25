import type { PartyMotion } from "./ambientParty";
import type { Cell } from "./ambientAdventurerPath";
const equal = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
const key = (c: Cell) => c.x + "," + c.y;
export function continueParty(party: PartyMotion, next: readonly Cell[]): PartyMotion | null {
  const end = party.route.length - 1;
  if (end < 0 || party.distance !== end || !Number.isFinite(party.spacing) || party.spacing <= 0 || end < 3 * party.spacing || next.length < 2 || !equal(party.route[end], next[0])) return null;
  const tail = party.route.slice(end - Math.ceil(3 * party.spacing));
  const seen = new Set(tail.map(key));
  for (let i = 1; i < next.length; i++) {
    const a = next[i-1], b = next[i];
    if (!Number.isSafeInteger(b.x) || !Number.isSafeInteger(b.y) || Math.abs(a.x-b.x)+Math.abs(a.y-b.y)!==1 || seen.has(key(b))) return null;
    seen.add(key(b));
  }
  return {route: [...tail, ...next.slice(1)], distance: tail.length-1, spacing: party.spacing};
}
