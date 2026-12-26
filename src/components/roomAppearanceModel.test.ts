import { describe, expect, it } from "vitest";
import { backgrounds, defaultRoomAppearance, environments, normalizeRoomAppearance, normalizeRoomPresets, MAX_ROOM_PRESETS, tables } from "./roomAppearanceModel";

describe("DM room appearance", () => {
  it("keeps all three layers independently interchangeable", () => {
    for (const [environment] of environments)
      for (const [background] of backgrounds)
        for (const [table] of tables)
          expect(normalizeRoomAppearance({ environment, background, table })).toEqual({ environment, background, table });
  });
  it("recovers invalid or missing values without retaining game state", () => {
    expect(normalizeRoomAppearance(null)).toEqual(defaultRoomAppearance);
    expect(normalizeRoomAppearance({ environment: "stone", background: {}, table: "bad", tokens: ["hero"] }))
      .toEqual({ ...defaultRoomAppearance, environment: "stone" });
  });
});

describe("saved room presets", () => {
  it("only keeps cosmetic data and unique, trimmed names", () => {
    expect(normalizeRoomPresets([
      { name: "  Éjszaka  ", appearance: { environment: "stone", background: "stars", table: "obsidian", tokens: ["hero"] }, campaign: "ignored" },
      { name: "éjszaka", appearance: defaultRoomAppearance },
      { name: "  ", appearance: defaultRoomAppearance },
      { name: "No appearance" },
      { name: "Repaired", appearance: { table: "unknown" } },
      null,
    ])).toEqual([
      { name: "Éjszaka", appearance: { environment: "stone", background: "stars", table: "obsidian" } },
      { name: "Repaired", appearance: defaultRoomAppearance },
    ]);
  });
  it("bounds storage and recovers malformed input", () => {
    expect(normalizeRoomPresets("bad")).toEqual([]);
    const items = Array.from({ length: 30 }, (_, index) => ({ name: index + "x".repeat(75), appearance: defaultRoomAppearance }));
    const result = normalizeRoomPresets(items);
    expect(result).toHaveLength(MAX_ROOM_PRESETS);
    expect(result.every(item => item.name.length === 48)).toBe(true);
  });
});
