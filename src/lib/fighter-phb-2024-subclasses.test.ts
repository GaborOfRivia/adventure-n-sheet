import { describe, expect, it } from "vitest";
import { SUBCLASSES } from "@/lib/rules";

const fighterSubclasses = SUBCLASSES.filter((entry) => entry.classId === "fighter");

describe("PHB 2024 Fighter subclass pack", () => {
  it("loads all four Fighter subclasses from the dedicated PHB pack", () => {
    expect(fighterSubclasses.map(({ id, source }) => [id, source])).toEqual([
      ["battle-master", "PHB2024"],
      ["champion", "PHB2024"],
      ["eldritch-knight", "PHB2024"],
      ["psi-warrior", "PHB2024"],
    ]);
  });

  it("keeps the subclass feature progression aligned with the PHB", () => {
    const expected = {
      "battle-master": [["combat-superiority", 3], ["student-of-war", 3], ["know-your-enemy", 7], ["improved-combat-superiority", 10], ["relentless", 15], ["ultimate-combat-superiority", 18]],
      champion: [["improved-critical", 3], ["remarkable-athlete", 3], ["additional-fighting-style", 7], ["heroic-warrior", 10], ["superior-critical", 15], ["survivor", 18]],
      "eldritch-knight": [["spellcasting", 3], ["war-bond", 3], ["war-magic", 7], ["eldritch-strike", 10], ["arcane-charge", 15], ["improved-war-magic", 18]],
      "psi-warrior": [["psionic-power", 3], ["telekinetic-movement", 3], ["telekinetic-adept", 7], ["psi-powered-leap", 7], ["guarded-mind", 10], ["bulwark-of-force", 15], ["telekinetic-master", 18]],
    } as const;

    for (const [id, features] of Object.entries(expected)) {
      expect(fighterSubclasses.find((entry) => entry.id === id)?.features.map(({ id: featureId, level }) => [featureId, level])).toEqual(features);
    }
  });

  it("retains the Battle Master and Psi Warrior resource progressions", () => {
    const superiority = fighterSubclasses.find((entry) => entry.id === "battle-master")?.features.find(({ id }) => id === "combat-superiority");
    expect(superiority?.uses).toMatchObject({
      max: "4",
      recharge: "short",
      scaling: { classId: "fighter", values: [{ level: 7, value: "5" }, { level: 15, value: "6" }] },
    });

    const psionic = fighterSubclasses.find((entry) => entry.id === "psi-warrior")?.features.find(({ id }) => id === "psionic-power");
    expect(psionic?.uses).toMatchObject({
      max: "4",
      recharge: "short",
      shortRestRecovery: 1,
      scaling: { classId: "fighter", values: [
        { level: 5, value: "6" },
        { level: 9, value: "8" },
        { level: 13, value: "10" },
        { level: 17, value: "12" },
      ] },
    });
  });
});
