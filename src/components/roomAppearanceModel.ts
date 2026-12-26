/** Cosmetic preferences only. Never include map, tokens or campaign state here. */
export const DM_ROOM_KEY = "ans.dm.appearance.v1";
export const environments = [
  ["study", "Dolgozószoba"],
  ["stone", "Kőcsarnok"],
  ["astral", "Asztrális sík"],
] as const;
export const backgrounds = [
  ["daylight", "Nappali fény"],
  ["amber", "Borostyánfény"],
  ["moon", "Holdfény"],
  ["stars", "Csillagos ég"],
] as const;
export const tables = [
  ["oak", "Tölgyfa asztal"],
  ["stone", "Kerek kőasztal"],
  ["obsidian", "Obszidián asztal"],
] as const;
export type RoomAppearance = {
  environment: typeof environments[number][0];
  background: typeof backgrounds[number][0];
  table: typeof tables[number][0];
};
export const defaultRoomAppearance: RoomAppearance = {
  environment: "study", background: "daylight", table: "oak",
};
export function normalizeRoomAppearance(value: unknown): RoomAppearance {
  const input = value && typeof value === "object" ? value as Record<string, unknown> : {};
  return {
    environment: environments.find(([id]) => id === input["environment"])?.[0] ?? defaultRoomAppearance.environment,
    background: backgrounds.find(([id]) => id === input["background"])?.[0] ?? defaultRoomAppearance.background,
    table: tables.find(([id]) => id === input["table"])?.[0] ?? defaultRoomAppearance.table,
  };
}

/** Presets live separately from both the active room choice and the game state. */
export const DM_ROOM_PRESETS_KEY = "ans.dm.appearance-presets.v1";
export const MAX_ROOM_PRESETS = 20;
export const MAX_ROOM_PRESET_NAME = 48;
export type RoomPreset = { name: string; appearance: RoomAppearance };
export const roomPresetName = (value: string) => value.trim().slice(0, MAX_ROOM_PRESET_NAME);
export const roomPresetNameKey = (value: string) => roomPresetName(value).toLocaleLowerCase("hu-HU");
export function normalizeRoomPresets(value: unknown): RoomPreset[] {
  if (!Array.isArray(value)) return [];
  const presets: RoomPreset[] = [];
  const used = new Set<string>();
  for (const item of value) {
    if (!item || typeof item !== "object" || typeof item.name !== "string" ||
        !item.appearance || typeof item.appearance !== "object") continue;
    const name = roomPresetName(item.name);
    const key = roomPresetNameKey(name);
    if (!key || used.has(key)) continue;
    used.add(key);
    presets.push({ name, appearance: normalizeRoomAppearance(item.appearance) });
    if (presets.length === MAX_ROOM_PRESETS) break;
  }
  return presets;
}
