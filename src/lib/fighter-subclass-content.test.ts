import { describe, expect, it } from "vitest";
import { SRD_CONTENT } from "@/lib/rules";

const fighterSubclass = (id: string) => SRD_CONTENT.subclasses.find((entry) => entry.id === id);

describe("2024 PHB Fighter subclasses", () => {
  it("defines the Battle Master features at the correct Fighter levels", () => {
    const subclass = fighterSubclass("battle-master");
    expect(subclass).toBeDefined();
    expect(subclass?.features.map(({ id, level }) => [id, level])).toEqual([
      ["combat-superiority", 3],
      ["student-of-war", 3],
      ["know-your-enemy", 7],
      ["improved-combat-superiority", 10],
      ["relentless", 15],
      ["ultimate-combat-superiority", 18],
    ]);
    const superiority = subclass?.features.find(({ id }) => id === "combat-superiority");
    expect(superiority?.uses).toMatchObject({
      max: "4",
      recharge: "short",
      scaling: { classId: "fighter", values: [{ level: 7, value: "5" }, { level: 15, value: "6" }] },
    });
    for (const maneuver of ["Ambush", "Bait and Switch", "Commander's Strike", "Commanding Presence", "Disarming Attack", "Distracting Strike", "Evasive Footwork", "Feinting Attack", "Goading Attack", "Lunging Attack", "Maneuvering Attack", "Menacing Attack", "Parry", "Precision Attack", "Pushing Attack", "Rally", "Riposte", "Sweeping Attack", "Tactical Assessment", "Trip Attack"]) {
      expect(superiority?.description).toContain(maneuver);
    }
    for (const rule of ["legalább 5 láb mozgással helyet cserélhetsz", "a következő köröd kezdetéig", "elhibázol egy támadódobást", "legfeljebb 15 lábbal", "ideiglenes ÉP-t"]) {
      expect(superiority?.description).toContain(rule);
    }
  });

  it("defines the Champion features and the correct critical ranges", () => {
    const subclass = fighterSubclass("champion");
    expect(subclass?.features.map(({ id, level }) => [id, level])).toEqual([
      ["improved-critical", 3],
      ["remarkable-athlete", 3],
      ["additional-fighting-style", 7],
      ["heroic-warrior", 10],
      ["superior-critical", 15],
      ["survivor", 18],
    ]);
    expect(subclass?.features.find(({ id }) => id === "improved-critical")?.description).toContain("19-es vagy 20-as");
    expect(subclass?.features.find(({ id }) => id === "superior-critical")?.description).toContain("18-as, 19-es vagy 20-as");
    expect(subclass?.features.find(({ id }) => id === "remarkable-athlete")?.description).toContain("Előnyt kapsz");
  });

  it("defines Eldritch Knight spellcasting and all later features", () => {
    const subclass = fighterSubclass("eldritch-knight");
    expect(subclass?.features.map(({ id, level }) => [id, level])).toEqual([
      ["spellcasting", 3],
      ["war-bond", 3],
      ["war-magic", 7],
      ["eldritch-strike", 10],
      ["arcane-charge", 15],
      ["improved-war-magic", 18],
    ]);
    const spellcasting = subclass?.features.find(({ id }) => id === "spellcasting")?.description ?? "";
    for (const detail of ["Két varázstrükköt", "10. Harcos-szinten", "3. szint: 2/0/0/0", "7–9. szint: 4/2/0/0", "19–20. szint: 4/3/3/1", "Intelligencia"]) {
      expect(spellcasting).toContain(detail);
    }
  });

  it("defines Psi Warrior energy dice, rest recovery, and subclass progression", () => {
    const subclass = fighterSubclass("psi-warrior");
    expect(subclass?.features.map(({ id, level }) => [id, level])).toEqual([
      ["psionic-power", 3],
      ["telekinetic-movement", 3],
      ["telekinetic-adept", 7],
      ["psi-powered-leap", 7],
      ["guarded-mind", 10],
      ["bulwark-of-force", 15],
      ["telekinetic-master", 18],
    ]);
    const power = subclass?.features.find(({ id }) => id === "psionic-power");
    expect(power?.uses).toMatchObject({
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
    expect(subclass?.features.find(({ id }) => id === "telekinetic-movement")?.uses).toMatchObject({ max: "1", recharge: "short" });
    expect(subclass?.features.find(({ id }) => id === "psi-powered-leap")?.uses).toMatchObject({ max: "1", recharge: "short" });
    expect(subclass?.features.find(({ id }) => id === "telekinetic-master")?.activation).toBe("action");
    expect(power?.description).toContain("legfeljebb 30 lábra");
    expect(power?.description).not.toContain("50 lábra");
    expect(power?.description).toContain("4d6");
    expect(power?.description).toContain("12d12");
    expect(subclass?.features.find(({ id }) => id === "telekinetic-master")?.description).toContain("Telekinesis");
  });
});
