import { normalizeGrid } from "./battlemapMath";
import { sanitizeTerrain } from "./battlemapTerrain";
import { normalizeLights } from "./battlemapLighting";

const names = ["grid", "terrain", "lights", "ambient"] as const;
type Layer = typeof names[number];
const key = (floor: string, name: Layer) => "ans.vtt." + name + "." + floor;

export function normalizeLayers(raw: Partial<Record<Layer, unknown>>) {
  const a = raw.ambient as {mode?: string; strength?: number} | null;
  return {
    grid: normalizeGrid(raw.grid),
    terrain: sanitizeTerrain(raw.terrain),
    lights: normalizeLights(raw.lights),
    ambient: {
      mode: a?.mode === "night" || a?.mode === "dusk" ? a.mode : "day",
      strength: typeof a?.strength === "number" && Number.isFinite(a.strength)
        ? Math.max(0, Math.min(100, a.strength)) : 65,
    },
  };
}

export type FloorLayers = ReturnType<typeof normalizeLayers>;

export function captureLayers(storage: Storage, floor: string, defaultGrid: string) {
  const raw: Partial<Record<Layer, unknown>> = {};
  for (const name of names) {
    const value = storage.getItem(key(floor, name)) ?? (name === "grid" ? storage.getItem(defaultGrid) : null);
    if (value !== null) raw[name] = JSON.parse(value);
  }
  return normalizeLayers(raw);
}

export function restoreLayers(storage: Storage, floors: {key: string; layers?: FloorLayers}[]) {
  const previous = new Map<string, string | null>();
  try {
    for (const floor of floors) {
      if (!floor.layers) continue;
      const clean = normalizeLayers(floor.layers);
      for (const name of names) {
        const id = key(floor.key, name);
        const value = JSON.stringify(clean[name]);
        const old = storage.getItem(id);
        if (old === value) continue;
        previous.set(id, old);
        if (old !== null && storage.getItem("ans.backup." + id) === null)
          storage.setItem("ans.backup." + id, old);
        storage.setItem(id, value);
      }
    }
  } catch (error) {
    for (const [id, old] of Array.from(previous).reverse()) {
      if (old === null) storage.removeItem(id);
      else if (storage.getItem(id) !== old) storage.setItem(id, old);
    }
    throw error;
  }
}
