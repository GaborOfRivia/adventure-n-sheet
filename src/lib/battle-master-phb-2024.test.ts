import { describe, expect, it } from "vitest";
import { SUBCLASSES } from "@/lib/rules";

const battleMaster = SUBCLASSES.find((entry) => entry.id === "battle-master");

describe("PHB 2024 Battle Master progression", () => {
  it("keeps subclass features at the printed levels", () => {
    expect(battleMaster?.source).toBe("PHB2024");
    expect(battleMaster?.classId).toBe("fighter");
    expect(battleMaster?.selectionLevel).toBe(3);
    expect(battleMaster?.features.map(({ id, level }) => [id, level])).toEqual([
      ["combat-superiority", 3],
      ["student-of-war", 3],
      ["know-your-enemy", 7],
      ["improved-combat-superiority", 10],
      ["relentless", 15],
      ["ultimate-combat-superiority", 18],
    ]);
  });

  it("tracks the superiority-die count and size progression", () => {
    const superiority = battleMaster?.features.find(({ id }) => id === "combat-superiority");
    expect(superiority?.uses).toMatchObject({
      max: "4",
      recharge: "short",
      scaling: { classId: "fighter", values: [{ level: 7, value: "5" }, { level: 15, value: "6" }] },
    });
    expect(superiority?.description).toContain("mindegyik d8");
    expect(superiority?.description).toContain("10. Harcos-szinten d10-re");
    expect(superiority?.description).toContain("18. Harcos-szinten d12-re");
    expect(superiority?.description).toContain("8 + az általad választott Erő- vagy Ügyesség-módosító + jártassági bónusz");
  });

  it("contains the full PHB maneuver catalogue in the source pack", () => {
    const description = battleMaster?.features.find(({ id }) => id === "combat-superiority")?.description ?? "";
    const maneuvers = [
      "Rajtaütés (Ambush)", "Helycsere (Bait and Switch)", "Parancsnoki csapás (Commander's Strike)",
      "Parancsoló jelenlét (Commanding Presence)", "Lefegyverző támadás (Disarming Attack)",
      "Figyelemelterelő csapás (Distracting Strike)", "Kitérő lábmunka (Evasive Footwork)",
      "Cseles támadás (Feinting Attack)", "Provokáló támadás (Goading Attack)",
      "Kitörő támadás (Lunging Attack)", "Helyezkedő csapás (Maneuvering Attack)",
      "Fenyegető támadás (Menacing Attack)", "Hárítás (Parry)", "Pontos támadás (Precision Attack)",
      "Lökő támadás (Pushing Attack)", "Bátorítás (Rally)", "Visszavágás (Riposte)",
      "Kaszáló támadás (Sweeping Attack)", "Taktikai értékelés (Tactical Assessment)",
      "Buktató támadás (Trip Attack)",
    ];
    for (const maneuver of maneuvers) expect(description).toContain(maneuver);
  });
});
