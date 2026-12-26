/** Cosmetic preferences only. Never include map, tokens or campaign state here. */
export const DM_ROOM_KEY = "ans.dm.appearance.v1";
export const environments = [
  ["study", "Dolgozószoba"],
  ["stone", "Kőcsarnok"],
  ["astral", "Asztrális sík"],
] as const;
export const backgrounds = [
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
  environment: "study", background: "amber", table: "oak",
};
export function normalizeRoomAppearance(value: unknown): RoomAppearance {
  const input = value && typeof value === "object" ? value as Record<string, unknown> : {};
  return {
    environment: environments.find(([id]) => id === input["environment"])?.[0] ?? defaultRoomAppearance.environment,
    background: backgrounds.find(([id]) => id === input["background"])?.[0] ?? defaultRoomAppearance.background,
    table: tables.find(([id]) => id === input["table"])?.[0] ?? defaultRoomAppearance.table,
  };
}
