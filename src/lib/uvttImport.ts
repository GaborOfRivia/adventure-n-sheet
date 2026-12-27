import { parseUvtt } from "./uvttParser";
import { DEFAULT_GRID } from "../components/battlemapMath";
import { createTerrain, MAX_TERRAIN, type TerrainObject } from "../components/battlemapTerrain";
import { createLight, MAX_LIGHTS, normalizeLights } from "../components/battlemapLighting";

export function uvttLayers(map: ReturnType<typeof parseUvtt>) {
  const unit = map.pixelsPerGrid;
  if (unit < 10 || unit > 300) throw new Error("A rácsméret 10–300 pixel lehet.");
  const project = (p: typeof map.origin) => ({
    x: (p.x - map.origin.x) * unit, y: (p.y - map.origin.y) * unit,
  });
  const terrain: TerrainObject[] = [];
  function segment(kind: "wall" | "door", a: typeof map.origin, b: typeof map.origin, open = false) {
    const item = createTerrain(kind, project(a), project(b), unit, "uvtt-" + terrain.length);
    if (item) terrain.push({ ...item, open });
    if (terrain.length > MAX_TERRAIN) throw new Error("Legfeljebb " + MAX_TERRAIN + " falszakasz és ajtó importálható összesen.");
  }
  for (const line of map.walls) {
    for (let i = 1; i < line.length; i++) segment("wall", line[i - 1], line[i]);
  }
  for (const door of map.portals) segment("door", door.bounds[0], door.bounds[1], !door.closed);
  if (map.lights.length > MAX_LIGHTS) throw new Error("Legfeljebb " + MAX_LIGHTS + " fényforrás importálható.");
  const lights = normalizeLights(map.lights.map((l, i) => {
    const light = createLight("magic", project(l.position), unit, "uvtt-light-" + i);
    const color = l.color.replace(/^#/, "");
    return { ...light, radius: l.range * unit, intensity: l.intensity, flicker: false,
      color: /^(?:[a-f0-9]{2})?[a-f0-9]{6}$/i.test(color) ? "#" + color.slice(-6) : light.color };
  }));
  return { grid: { ...DEFAULT_GRID, size: unit }, terrain, lights };
}

export async function readUvtt(source: File) {
  if (source.size > 50 * 1024 * 1024) throw new Error("Az UVTT-fájl legfeljebb 50 MB lehet.");
  const map = parseUvtt(await source.text());
  const layers = uvttLayers(map);
  const bytes = Uint8Array.from(atob(map.image), c => c.charCodeAt(0));
  const ext = map.image.startsWith("iVBOR") ? "png" : map.image.startsWith("/9j/") ? "jpeg" :
    map.image.startsWith("UklGR") ? "webp" : null;
  if (!ext) throw new Error("A beágyazott kép PNG, JPEG vagy WebP lehet.");
  const file = new File([bytes], source.name.replace(/\.[^.]+$/, "." + ext), {type: "image/" + ext});
  const bitmap = await createImageBitmap(file);
  const matches = Math.abs(bitmap.width - map.size.x * map.pixelsPerGrid) <= 1 &&
    Math.abs(bitmap.height - map.size.y * map.pixelsPerGrid) <= 1;
  bitmap.close();
  if (!matches) throw new Error("A kép mérete nem egyezik az UVTT-ráccsal.");
  return { file, ...layers };
}
