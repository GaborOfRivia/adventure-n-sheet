export type Cell = Readonly<{ x: number; y: number }>;
export type Walkability = readonly (readonly boolean[])[];

// Four-neighbor routing deliberately forbids diagonal corner cutting.
export function findAmbientPath(grid: Walkability, start: Cell, goal: Cell): Cell[] | null {
  const valid = (p: Cell) => Number.isInteger(p.x) && Number.isInteger(p.y)
    && grid[p.y]?.[p.x] === true;
  if (!valid(start) || !valid(goal)) return null;
  const key = (p: Cell) => p.x + "," + p.y;
  const h = (p: Cell) => Math.abs(p.x - goal.x) + Math.abs(p.y - goal.y);
  const open = new Map<string, Cell>([[key(start), start]]);
  const scores = new Map<string, number>([[key(start), 0]]);
  const parents = new Map<string, Cell>();
  while (open.size) {
    let current: Cell | undefined;
    let best = Infinity;
    for (const [k, p] of open) {
      const f = scores.get(k)! + h(p);
      if (f < best) { best = f; current = p; }
    }
    if (!current) break;
    const k = key(current);
    if (k === key(goal)) {
      const path = [current];
      while (parents.has(key(path[path.length - 1]))) {
        path.push(parents.get(key(path[path.length - 1]))!);
      }
      return path.reverse();
    }
    open.delete(k);
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const next = { x: current.x + dx, y: current.y + dy };
      if (!valid(next)) continue;
      const nk = key(next);
      const cost = scores.get(k)! + 1;
      if (cost >= (scores.get(nk) ?? Infinity)) continue;
      scores.set(nk, cost);
      parents.set(nk, current);
      open.set(nk, next);
    }
  }
  return null;
}
