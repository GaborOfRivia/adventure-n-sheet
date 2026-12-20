import { describe, expect, it } from "vitest";
import { SRD_CONTENT } from "@/lib/rules";

describe("2024 PHB Fighter subclasses", () => {
  const expected = {
    "battle-master": [["combat-superiority", 3], ["student-of-war", 3], ["know-your-enemy", 7], ["improved-combat-superiority", 10], ["relentless", 15], ["ultimate-combat-superiority", 18]],
    champion: [["improved-critical", 3], ["remarkable-athlete", 3], ["additional-fighting-style", 7], ["heroic-warrior", 10], ["superior-critical", 15], ["survivor", 18]],
    "eldritch-knight": [["spellcasting", 3], ["weapon-bond", 3], ["war-magic", 7], ["eldritch-strike", 10], ["arcane-charge", 15], ["improved-war-magic", 18]],
    "psi-warrior": [["psionic-power", 3], ["telekinetic-adept", 7], ["guarded-mind", 10], ["bulwark-of-force", 15], ["telekinetic-master", 18]],
  } as const;

  it("defines all four Fighter subclasses and their features at the PHB levels", () => {
    for (const [id, expectedFeatures] of Object.entries(expected)) {
      const subclass = SRD_CONTENT.subclasses.find((entry) => entry.id === id);
      expect(subclass, id).toBeDefined();
      expect(subclass?.classId).toBe("fighter");
      expect(subclass?.source).toBe("2024 PHB");
      expect(subclass?.features.map(({ id: featureId, level }) => [featureId, level])).toEqual(expectedFeatures);
      expect(subclass?.features.every((feature) => feature.description.trim().length > 0)).toBe(true);
    }
  });

  it("preserves Battle Master dice, maneuver learning, and recovery progression", () => {
    const features = SRD_CONTENT.subclasses.find((entry) => entry.id === "battle-master")?.features ?? [];
    const superiority = features.find((feature) => feature.id === "combat-superiority")?.description ?? "";
    expect(superiority).toContain("négy d8-as");
    expect(superiority).toContain("7. szinten 5");
    expect(superiority).toContain("15. szinten 6");
    expect(superiority).toContain("18. szinten d12");
    expect(superiority).toContain("7., 10. és 15. szinten");
  });

  it("preserves Champion critical-hit thresholds and Survivor benefits", () => {
    const features = SRD_CONTENT.subclasses.find((entry) => entry.id === "champion")?.features ?? [];
    expect(features.find((feature) => feature.id === "improved-critical")?.description).toContain("19-es vagy 20-as");
    expect(features.find((feature) => feature.id === "superior-critical")?.description).toContain("18-as, 19-es vagy 20-as");
    expect(features.find((feature) => feature.id === "survivor")?.description).toContain("5 + Állóképesség-módosító");
  });

  it("preserves Eldritch Knight spellcasting and weapon-bond rules", () => {
    const features = SRD_CONTENT.subclasses.find((entry) => entry.id === "eldritch-knight")?.features ?? [];
    expect(features.find((feature) => feature.id === "spellcasting")?.description).toContain("Varázsló varázslistájáról");
    expect(features.find((feature) => feature.id === "weapon-bond")?.description).toContain("legfeljebb két fegyverhez");
    expect(features.find((feature) => feature.id === "improved-war-magic")?.description).toContain("két támadásodat");
  });

  it("preserves Psi Warrior dice progression and core power limits", () => {
    const features = SRD_CONTENT.subclasses.find((entry) => entry.id === "psi-warrior")?.features ?? [];
    const power = features.find((feature) => feature.id === "psionic-power")?.description ?? "";
    for (const detail of ["négy d6-os", "5. szinten 6 d8", "9. szinten 8 d8", "11. szinten 8 d10", "13. szinten 10 d10", "17. szinten 12 d12"]) {
      expect(power).toContain(detail);
    }
    expect(features.find((feature) => feature.id === "telekinetic-master")?.description).toContain("Telekinézis varázslat");
  });
});
