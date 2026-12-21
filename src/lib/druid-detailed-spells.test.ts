import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – részletes druida varázslatok", () => {
  const description = (id: string) => druidPack.spells.find((entry) => entry.id === id)?.description ?? "";

  it("details Druidcraft's harmless nature effects", () => {
    expect(description("druidcraft")).toContain("következő 24 óra");
    expect(description("druidcraft")).toContain("nem okozhat közvetlen sebzést");
  });

  it("documents Goodberry's healing, nourishment, and expiration", () => {
    expect(description("goodberry")).toContain("Tíz mágikus bogyó");
    expect(description("goodberry")).toContain("1 életerőpontot");
    expect(description("goodberry")).toContain("24 órás időtartama");
  });

  it("explains Entangle's area, restrained condition, and escape", () => {
    expect(description("entangle")).toContain("20 láb oldalhosszúságú négyzetet");
    expect(description("entangle")).toContain("Megkötözött állapotba");
    expect(description("entangle")).toContain("Erő (Atlétika) próbát");
  });

  it("documents Gust of Wind's forced movement and movement cost", () => {
    expect(description("gust-of-wind")).toContain("15 lábbal");
    expect(description("gust-of-wind")).toContain("2 láb mozgásba");
  });

  it("details Moonbeam's trigger, save, and shapeshifter effect", () => {
    expect(description("moonbeam")).toContain("2d10 sugárzó sebzést");
    expect(description("moonbeam")).toContain("visszaváltozik eredeti alakjába");
  });

  it("explains Spike Growth's movement damage", () => {
    expect(description("spike-growth")).toContain("minden megtett 5 láb után 2d4");
    expect(description("spike-growth")).toContain("nehéz tereppé");
  });

  it("documents Sleet Storm's obscured area and prone save", () => {
    expect(description("sleet-storm")).toContain("erősen homályosított");
    expect(description("sleet-storm")).toContain("Elterült állapotba");
  });

  it("documents Wall of Stone's panels, enclosure escape, and object durability", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "wall-of-stone");
    expect(spell?.classes).toEqual(["druid", "sorcerer", "wizard"]);
    expect(description("wall-of-stone")).toContain("tíz, egyenként 10×10 lábas");
    expect(description("wall-of-stone")).toContain("Ügyesség mentődobást tehet");
    expect(description("wall-of-stone")).toContain("Reakcióját felhasználva");
    expect(description("wall-of-stone")).toContain("AC-je 15");
    expect(description("wall-of-stone")).toContain("180");
    expect(description("wall-of-stone")).toContain("nem lehet eloszlatni");
  });

  it("details Blight's save, plant interaction, and upcasting", () => {
    expect(description("blight")).toContain("8d8 nekrotikus sebzést");
    expect(description("blight")).toContain("Növény típusú lények");
    expect(description("blight")).toContain("4. szint feletti minden");
  });
});
