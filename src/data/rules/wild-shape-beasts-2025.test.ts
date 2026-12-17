import { describe, expect, it } from "vitest";
import { WILD_SHAPE_BEASTS_2025 } from "@/data/rules/wild-shape-beasts-2025";
import { druidWildShapeLimits, validateWildShapeForm } from "@/lib/wild-shape";

describe("2025 Monster Manual Wild Shape catalogue", () => {
  it("contains unique Beast forms with usable core stat blocks", () => {
    expect(WILD_SHAPE_BEASTS_2025).toHaveLength(16);
    expect(new Set(WILD_SHAPE_BEASTS_2025.map((form) => form.id)).size).toBe(16);
    for (const form of WILD_SHAPE_BEASTS_2025) {
      expect(form.creatureType).toBe("Beast");
      expect(form.armorClass).toBeGreaterThan(0);
      expect(form.hitPoints).toBeGreaterThan(0);
      expect(form.attacks?.length).toBeGreaterThan(0);
    }
  });

  it("filters forms by CR and flight rules at the current Druid level", () => {
    const levelTwo = druidWildShapeLimits(2);
    expect(validateWildShapeForm(WILD_SHAPE_BEASTS_2025.find((form) => form.id === "mm2025-baboon")!, levelTwo)).toBeNull();
    expect(validateWildShapeForm(WILD_SHAPE_BEASTS_2025.find((form) => form.id === "mm2025-blood-hawk")!, levelTwo)).toContain("druida 8. szintjétől");
    expect(validateWildShapeForm(WILD_SHAPE_BEASTS_2025.find((form) => form.id === "mm2025-brown-bear")!, levelTwo)).toContain("FP");
    expect(validateWildShapeForm(WILD_SHAPE_BEASTS_2025.find((form) => form.id === "mm2025-brown-bear")!, druidWildShapeLimits(8))).toBeNull();
    expect(validateWildShapeForm(WILD_SHAPE_BEASTS_2025.find((form) => form.id === "mm2025-archelon")!, druidWildShapeLimits(12, true))).toBeNull();
    expect(validateWildShapeForm(WILD_SHAPE_BEASTS_2025.find((form) => form.id === "mm2025-elephant")!, druidWildShapeLimits(12, true))).toBeNull();
    expect(validateWildShapeForm(WILD_SHAPE_BEASTS_2025.find((form) => form.id === "mm2025-elephant")!, druidWildShapeLimits(12))).toContain("FP");
    expect(validateWildShapeForm(WILD_SHAPE_BEASTS_2025.find((form) => form.id === "mm2025-eagle")!, levelTwo)).toContain("druida 8. szintjétől");
  });
});
