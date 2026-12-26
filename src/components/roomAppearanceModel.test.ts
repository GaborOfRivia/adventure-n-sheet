import { describe, expect, it } from "vitest";
import { backgrounds, defaultRoomAppearance, environments, normalizeRoomAppearance, tables } from "./roomAppearanceModel";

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
