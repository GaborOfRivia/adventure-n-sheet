import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – druida részletes varázslatai, 5. csomag", () => {
  const spell = (id: string) => druidPack.spells.find((entry) => entry.id === id);

  it("details Giant Insect's forms, stat block, attacks, and commands", () => {
    const insect = spell("giant-insect");
    expect(insect?.description).toContain("Védettsége 11 + a varázslat szintje");
    expect(insect?.description).toContain("30 + 10");
    expect(insect?.description).toContain("1d6 + 3 + a varázslat szintje");
    expect(insect?.description).toContain("1d10 + 3 + a varázslat szintje");
    expect(insect?.description).toContain("Mérgezett állapotba");
    expect(insect?.concentration).toBe(true);
    expect(insect?.duration).toContain("10 perc");
  });

  it("documents Antilife Shell's emanation and exceptions", () => {
    const shell = spell("antilife-shell");
    expect(shell?.description).toContain("10 láb sugarú aurát");
    expect(shell?.description).toContain("Szerkezeteken és Élőholtakon kívüli");
    expect(shell?.description).toContain("távolsági vagy Elérés tulajdonságú");
    expect(shell?.description).toContain("a varázslat azonnal véget ér");
    expect(shell?.concentration).toBe(true);
  });
});
