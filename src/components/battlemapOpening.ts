import type { Point } from "./battlemapMath";
import { MAX_TERRAIN, type TerrainObject } from "./battlemapTerrain";

export function cutOpening(objects: TerrainObject[], target: Point, kind: "door" | "window", unit: number) {
  let nearest: {wall: TerrainObject; dx: number; dy: number; along: number; distance: number} | undefined;
  for (const wall of objects) {
    if (wall.kind !== "wall") continue;
    const angle = wall.rotation * Math.PI / 180;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const x = target.x - wall.x, y = target.y - wall.y;
    const half = wall.length * wall.scale / 2;
    const along = Math.max(-half, Math.min(half, x * dx + y * dy));
    const distance = Math.hypot(x - dx * along, y - dy * along);
    if (distance <= unit * .35 && (!nearest || distance < nearest.distance))
      nearest = {wall, dx, dy, along, distance};
  }
  if (!nearest) throw new Error("Érintsd meg a fal tövét a nyílás helyén.");
  const {wall, dx, dy, along} = nearest;
  const length = wall.length * wall.scale;
  if (length < unit - 1e-6) throw new Error("Legalább egy mező hosszú fal szükséges.");
  const left = Math.min(length - unit, Math.max(0, Math.floor((along + length / 2) / unit) * unit));
  const right = left + unit;
  const at = (t: number) => ({x:wall.x + dx * (t - length / 2), y:wall.y + dy * (t - length / 2)});
  const opening: TerrainObject = {...wall, ...at(left + unit / 2), kind, id:crypto.randomUUID(),
    scale:1, unit, length:unit, open:false};
  const parts: TerrainObject[] = [opening];
  for (const [a,b] of [[0,left],[right,length]]) {
    if (b-a > 1e-6) parts.push({...wall,...at((a+b)/2),length:(b-a)/wall.scale,id:crypto.randomUUID()});
  }
  if (objects.length - 1 + parts.length > MAX_TERRAIN) throw new Error("A bontással több mint 200 tereptárgy lenne.");
  return {wall, opening, parts, objects:objects.flatMap(o=>o===wall?parts:[o])};
}
