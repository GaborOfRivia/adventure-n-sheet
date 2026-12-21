import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("Druid PHB 2024 cantrip descriptions", () => {
  const spells = new Map(druidPack.spells.map((spell) => [spell.id, spell]));

  it("documents Poison Spray's save outcome, damage, and scaling", () => {
    const spell = spells.get("poison-spray");
    expect(spell?.description).toContain("Állóképesség mentődobást");
    expect(spell?.description).toContain("sikeres mentő esetén nem szenved sebzést");
    expect(spell?.description).toContain("17. szinten 4d12-re");
  });

  it("documents Produce Flame's light, action, attack, range, and scaling", () => {
    const spell = spells.get("produce-flame");
    expect(spell?.description).toContain("20 láb sugarú fényes");
    expect(spell?.description).toContain("Magic akcióval");
    expect(spell?.description).toContain("60 lábon belüli");
    expect(spell?.description).toContain("17. szinten 4d8-ra");
  });

  it("documents Shillelagh's weapon changes and cantrip scaling", () => {
    const spell = spells.get("shillelagh");
    expect(spell?.description).toContain("varázslási képességed módosítóját");
    expect(spell?.description).toContain("erősebzést");
    expect(spell?.description).toContain("17. szinten 2d6-ra");
    expect(spell?.description).toContain("elengeded a fegyvert");
  });

  it("documents Thorn Whip's attack, pull, size limit, and scaling", () => {
    const spell = spells.get("thorn-whip");
    expect(spell?.description).toContain("közelharci varázslattámadást");
    expect(spell?.description).toContain("Nagy vagy kisebb");
    expect(spell?.description).toContain("10 lábbal közelebb");
    expect(spell?.description).toContain("17. szinten 4d6-ra");
  });
});
