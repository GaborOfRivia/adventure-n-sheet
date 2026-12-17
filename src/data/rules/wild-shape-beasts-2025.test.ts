import { describe, expect, it } from "vitest";
import { WILD_SHAPE_BEASTS_2025 } from "@/data/rules/wild-shape-beasts-2025";
import { druidWildShapeLimits, validateWildShapeForm } from "@/lib/wild-shape";

describe("2025 Monster Manual Wild Shape catalogue", () => {
  it("contains unique Beast forms with usable core stat blocks", () => {
    expect(WILD_SHAPE_BEASTS_2025).toHaveLength(24);
    expect(new Set(WILD_SHAPE_BEASTS_2025.map((form) => form.id)).size).toBe(24);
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

describe("additional 2025 Monster Manual Beast forms", () => {
  const form = (id: string) => WILD_SHAPE_BEASTS_2025.find((entry) => entry.id === id)!;

  it("preserves the stat blocks and attack data for the third batch", () => {
    expect(form("mm2025-giant-badger")).toMatchObject({ challengeRating: "1/4", armorClass: 13, hitPoints: 15, speeds: { walk: 30, burrow: 10 } });
    expect(form("mm2025-giant-boar")).toMatchObject({ challengeRating: "2", hitPoints: 42 });
    expect(form("mm2025-giant-centipede").attacks?.[0]).toMatchObject({ attackBonus: 4, damage: "1d4+2" });
    expect(form("mm2025-giant-constrictor-snake")).toMatchObject({ challengeRating: "2", hitPoints: 60 });
    expect(form("mm2025-giant-crab")).toMatchObject({ challengeRating: "1/8", armorClass: 15 });
    expect(form("mm2025-giant-crocodile")).toMatchObject({ challengeRating: "5", hitPoints: 85 });
    expect(form("mm2025-giant-frog")).toMatchObject({ challengeRating: "1/4", hitPoints: 18 });
    expect(form("mm2025-giant-goat")).toMatchObject({ challengeRating: "1/2", hitPoints: 19 });
    const frogSwallow = form("mm2025-giant-frog").actions?.join(" ") ?? "";
    expect(frogSwallow).toContain("nem használhatja a Harapás támadást");
    expect(frogSwallow).toContain("5 láb mozgással");
  });

  it("applies level, Circle of the Moon, and CR limits to new forms", () => {
    expect(validateWildShapeForm(form("mm2025-giant-crab"), druidWildShapeLimits(2))).toBeNull();
    expect(validateWildShapeForm(form("mm2025-giant-goat"), druidWildShapeLimits(2))).toContain("FP");
    expect(validateWildShapeForm(form("mm2025-giant-goat"), druidWildShapeLimits(4))).toBeNull();
    expect(validateWildShapeForm(form("mm2025-giant-boar"), druidWildShapeLimits(6, true))).toBeNull();
    expect(validateWildShapeForm(form("mm2025-giant-boar"), druidWildShapeLimits(6))).toContain("FP");
    expect(validateWildShapeForm(form("mm2025-giant-crocodile"), druidWildShapeLimits(15, true))).toBeNull();
    expect(validateWildShapeForm(form("mm2025-giant-crocodile"), druidWildShapeLimits(20))).toContain("FP");
  });
});
