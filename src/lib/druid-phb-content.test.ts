import { describe, expect, it } from "vitest";
import { SRD_CONTENT } from "@/lib/rules";
import { contentPackSchema } from "@/types/rules";

describe("2024 PHB Druida – alapképességek", () => {
  const druid = SRD_CONTENT.classes.find((entry) => entry.id === "druid");

  it("loads the Druid class with the correct core traits", () => {
    expect(druid).toBeDefined();
    expect(druid).toMatchObject({
      name: "Druida",
      hitDie: 8,
      primaryAbilities: ["wis"],
      savingThrows: ["int", "wis"],
      skillChoices: 2,
      spellcasting: { casterType: "full", ability: "wis" },
    });
  });

  it("defines the level 1 and 2 Druid features with their PHB levels", () => {
    expect(druid?.features.filter(({ level }) => level <= 2).map(({ id, level }) => [id, level])).toEqual([
      ["druidic", 1],
      ["druid-spellcasting", 1],
      ["primal-order", 1],
      ["wild-shape", 2],
      ["wild-companion", 2],
    ]);
  });

  it("tracks Wild Shape uses with one use restored on a Short Rest and all on a Long Rest", () => {
    const wildShape = druid?.features.find(({ id }) => id === "wild-shape");
    expect(wildShape?.uses).toMatchObject({
      max: "2",
      recharge: "short",
      shortRestRecovery: 1,
      scaling: {
        classId: "druid",
        values: [
          { level: 6, value: "3" },
          { level: 17, value: "4" },
        ],
      },
    });
  });

  it("keeps all Druid feature data valid under the shared content schema", () => {
    const parsed = contentPackSchema.parse(SRD_CONTENT);
    const parsedDruid = parsed.classes.find(({ id }) => id === "druid");
    expect(parsedDruid?.features).toHaveLength(10);
  });
});
