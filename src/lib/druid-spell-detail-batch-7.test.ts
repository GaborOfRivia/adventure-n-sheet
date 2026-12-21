import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – druida részletes varázslatai, 7. csomag", () => {
  const spell = (id: string) => druidPack.spells.find((entry) => entry.id === id);

  it("details Dominate Beast's save, telepathic commands, reaction cost, and upcasting", () => {
    const dominate = spell("dominate-beast");
    expect(dominate?.description).toContain("Előnnyel dob a mentőre");
    expect(dominate?.description).toContain("telepatikus kapcsolatban");
    expect(dominate?.description).toContain("neked is el kell használnod a reakciódat");
    expect(dominate?.description).toContain("7. vagy magasabb szinten 8 óra");
    expect(dominate?.saveOrAttack).toEqual({ type: "save", ability: "wis" });
  });

  it("details Ice Storm's cylinder, split damage, terrain, and upcasting", () => {
    const iceStorm = spell("ice-storm");
    expect(iceStorm?.description).toContain("20 láb sugarú és 40 láb magas Henger");
    expect(iceStorm?.description).toContain("2d10 zúzó és 4d6 hideg sebzést");
    expect(iceStorm?.description).toContain("nehéz tereppé");
    expect(iceStorm?.upcast).toEqual({ formulaPerLevel: "1d10", startsAtLevel: 4 });
    expect(iceStorm?.saveSuccess).toBe("half");
  });

  it("removes the unsupported no-surprise claim from Foresight", () => {
    const foresight = spell("foresight");
    expect(foresight?.description).toContain("minden D20-próbáját előnnyel");
    expect(foresight?.description).toContain("hátránnyal dobnak");
    expect(foresight?.description).not.toContain("nem érheti meglepetés");
    expect(foresight?.duration).toBe("8 óra");
    expect(foresight?.concentration).toBe(false);
  });
});

});
