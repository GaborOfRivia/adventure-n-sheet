import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Starry Wisp and Fount of Moonlight", () => {
  const spell = (id: string) => druidPack.spells.find((entry) => entry.id === id);

  it("details Starry Wisp's attack, light, invisibility interaction, and cantrip scaling", () => {
    const starry = spell("starry-wisp");
    expect(starry?.range).toBe("60 láb");
    expect(starry?.description).toContain("távolsági varázslattámadást");
    expect(starry?.description).toContain("1d8 sugárzó sebzést");
    expect(starry?.description).toContain("10 láb sugarú halvány fényt");
    expect(starry?.description).toContain("nem részesülhet a Láthatatlan állapot előnyeiből");
    expect(starry?.description).toContain("5. szinten 2d8-ra, 11. szinten 3d8-ra, 17. szinten 4d8-ra");
    expect(starry?.damageFormula).toBe("1d8");
    expect(starry?.damageType).toBe("sugárzó");
  });

  it("details Fount of Moonlight's light, resistance, melee bonus, and reaction", () => {
    const moonlight = spell("fount-of-moonlight");
    expect(moonlight?.range).toBe("Önmagad");
    expect(moonlight?.duration).toBe("Összpontosítás, legfeljebb 10 perc");
    expect(moonlight?.description).toContain("20 láb sugarú erős fényt");
    expect(moonlight?.description).toContain("ellenállásod van a sugárzó sebzéssel szemben");
    expect(moonlight?.description).toContain("további 2d6 sugárzó sebzést");
    expect(moonlight?.description).toContain("legfeljebb 60 lábra lévő lény");
    expect(moonlight?.description).toContain("reakcióként Állóképesség mentődobásra");
    expect(moonlight?.description).toContain("a következő köröd végéig Vak állapotba kerül");
    expect(moonlight?.concentration).toBe(true);
  });
});
