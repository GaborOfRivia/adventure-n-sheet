import type { Dimensions, Grid, Point } from "./battlemapMath";
import { createTerrain, MAX_TERRAIN, type TerrainObject } from "./battlemapTerrain";

// Only use intersections inside the map, including on an offset grid.
export function roomCorner(p: Point, grid: Grid, size: Dimensions) {
  function axis(value: number, offset: number, limit: number) {
    const min = Math.ceil(-offset / grid.size);
    const max = Math.floor((limit - offset) / grid.size);
    if (max <= min) throw new Error("Nem fér el egy teljes mező a térképen.");
    return offset + grid.size * Math.max(min, Math.min(max, Math.round((value - offset) / grid.size)));
  }
  if (grid.kind !== "square") throw new Error("A szobához válassz négyzetrácsot.");
  return {x: axis(p.x, grid.x, size.width), y: axis(p.y, grid.y, size.height)};
}

export function planRoom(a: Point, b: Point, unit: number, objects: TerrainObject[]) {
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
  const right = Math.max(a.x, b.x), bottom = Math.max(a.y, b.y);
  const columns = Math.round((right - x) / unit), rows = Math.round((bottom - y) / unit);
  if (!columns || !rows) throw new Error("Jelöld ki az átlósan szemközti sarkot.");
  const walls: TerrainObject[] = [];
  function edge(horizontal: boolean, fixed: number, from: number, to: number) {
    // Subtract existing collinear walls and door openings, including partial overlaps.
    let gaps = [[from, to]];
    for (const o of objects) {
      if (o.kind !== "wall" && o.kind !== "door" && o.kind !== "window") continue;
      if (Math.abs((horizontal ? o.y : o.x) - fixed) > 0.001 ||
          Math.abs(Math.sin((o.rotation - (horizontal ? 0 : 90)) * Math.PI / 180)) > 1e-6) continue;
      const center = horizontal ? o.x : o.y, half = o.length * o.scale / 2;
      gaps = gaps.flatMap(([l, r]) => [[l, Math.min(r, center - half)], [Math.max(l, center + half), r]])
        .filter(([l, r]) => r - l > 0.001);
    }
    const point = (t: number) => horizontal ? {x:t,y:fixed} : {x:fixed,y:t};
    for (const [l, r] of gaps) {
      const wall = createTerrain("wall", point(l), point(r), unit, crypto.randomUUID());
      if (!wall) throw new Error("Túl keskeny rés maradna. Igazítsd a meglévő falat a rácshoz.");
      walls.push(wall);
    }
  }
  edge(true, y, x, right);
  edge(true, bottom, x, right);
  edge(false, x, y, bottom);
  edge(false, right, y, bottom);
  if (!walls.length) throw new Error("Itt már minden fal elkészült.");
  if (objects.length + walls.length > MAX_TERRAIN) throw new Error("A szoba túllépné a 200 tereptárgyas korlátot.");
  return {columns, rows, walls, corners:[{x,y},{x:right,y},{x:right,y:bottom},{x,y:bottom}]};
}
