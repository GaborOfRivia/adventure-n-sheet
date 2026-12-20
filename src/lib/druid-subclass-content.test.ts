import { describe, expect, it } from "vitest";
import { SRD_CONTENT } from "@/lib/rules";

describe("2024 PHB Druida – A Föld köre", () => {
  const circle = SRD_CONTENT.subclasses.find((entry) => entry.id === "circle-of-the-land");

  it("defines the five subclass features at the correct Druid levels", () => {
    expect(circle).toBeDefined();
    expect(circle).toMatchObject({
      name: "A Föld köre",
      classId: "druid",
      source: "2024 PHB",
    });
    expect(circle?.features.map(({ id, level }) => [id, level])).toEqual([
      ["land-circle-spells", 3],
      ["lands-aid", 3],
      ["natural-recovery", 6],
      ["natures-ward", 10],
      ["natures-sanctuary", 14],
    ]);
  });

  it("includes the four land choices and their Circle Spells progression", () => {
    const description = circle?.features.find(({ id }) => id === "land-circle-spells")?.description ?? "";
    for (const term of ["száraz", "sarki", "mérsékelt", "trópusi", "Fireball", "Sleet Storm", "Lightning Bolt", "Insect Plague"]) {
      expect(description).toContain(term);
    }
  });

  it("preserves the scaling and defensive details of the subclass features", () => {
    const aid = circle?.features.find(({ id }) => id === "lands-aid")?.description ?? "";
    const ward = circle?.features.find(({ id }) => id === "natures-ward")?.description ?? "";
    const sanctuary = circle?.features.find(({ id }) => id === "natures-sanctuary")?.description ?? "";
    expect(aid).toContain("10. druida szinten 3d6-ra, 14. szinten 4d6-ra");
    expect(ward).toContain("Immunis vagy a Mérgezett állapotra");
    expect(sanctuary).toContain("félfedezéket");
    expect(sanctuary).toContain("60 lábbal");
    expect(sanctuary).toContain("120 lábon belüli talajon lévő pont körül");
    expect(sanctuary).not.toContain("általad látott");
  });
});


describe("2024 PHB Druida – A Tenger köre", () => {
  const circle = SRD_CONTENT.subclasses.find((entry) => entry.id === "circle-of-the-sea");

  it("defines the Circle Spells, Wrath of the Sea, Aquatic Affinity, and Stormborn at the correct levels", () => {
    expect(circle).toMatchObject({ name: "A Tenger köre", classId: "druid", source: "2024 PHB" });
    expect(circle?.features.map(({ id, level }) => [id, level])).toEqual([
      ["circle-of-the-sea-spells", 3],
      ["wrath-of-the-sea", 3],
      ["aquatic-affinity", 6],
      ["stormborn", 10],
      ["oceanic-gift", 14],
    ]);
  });

  it("defines Oceanic Gift at level 14 with the PHB targeting and use-cost rules", () => {
    const gift = circle?.features.find(({ id }) => id === "oceanic-gift");
    expect(gift).toMatchObject({ name: "Óceáni adottság", level: 14 });
    expect(gift?.description).toContain("60 lábra");
    expect(gift?.description).toContain("önkéntes lény");
    expect(gift?.description).toContain("két Alakváltás-használatot");
    expect(gift?.description).toContain("Bölcsesség-módosítódat");
  });

  it("preserves the Sea Spells level progression and Wrath of the Sea rules", () => {
    const spells = circle?.features.find(({ id }) => id === "circle-of-the-sea-spells")?.description ?? "";
    for (const spell of ["Fog Cloud", "Gust of Wind", "Ray of Frost", "Shatter", "Thunderwave", "Lightning Bolt", "Water Breathing", "Control Water", "Ice Storm", "Conjure Elemental", "Hold Monster"]) {
      expect(spells).toContain(spell);
    }
    const wrath = circle?.features.find(({ id }) => id === "wrath-of-the-sea")?.description ?? "";
    for (const detail of ["5 láb sugarú", "10 percre", "bónuszakcióként", "Állóképesség-mentődobást", "hidegsebzést", "15 lábbal"]) {
      expect(wrath).toContain(detail);
    }
    expect(circle?.features.find(({ id }) => id === "aquatic-affinity")?.description).toContain("10 lábra");
    expect(circle?.features.find(({ id }) => id === "stormborn")?.description).toContain("hideg-, villám- és mennydörgéssebzéssel szemben");
  });
});


describe("2024 PHB Druida – A Csillagok köre", () => {
  const circle = SRD_CONTENT.subclasses.find((entry) => entry.id === "circle-of-the-stars");

  it("defines Star Map, Starry Form, Cosmic Omen, Twinkling Constellations, and Full of Stars at the correct levels", () => {
    expect(circle).toMatchObject({ name: "A Csillagok köre", classId: "druid", source: "2024 PHB" });
    expect(circle?.features.map(({ id, level }) => [id, level])).toEqual([
      ["star-map", 3],
      ["starry-form", 3],
      ["cosmic-omen", 6],
      ["twinkling-constellations", 10],
      ["full-of-stars", 14],
    ]);
  });

  it("includes the Star Map and all three Starry Form constellations", () => {
    const map = circle?.features.find(({ id }) => id === "star-map")?.description ?? "";
    expect(map).toContain("Útmutatás (Guidance)");
    expect(map).toContain("Jelölőcsóva (Guiding Bolt)");
    expect(map).toContain("1 órás szertartással");
    const form = circle?.features.find(({ id }) => id === "starry-form")?.description ?? "";
    for (const detail of ["10 percig", "Íjász", "Kehely", "Sárkány", "1d8", "Koncentráció"]) {
      expect(form).toContain(detail);
    }
    expect(form).toContain("egy 60 lábon belüli lény ellen");
    expect(form).toContain("egy 50 lábon belüli lény 1d8 + Bölcsesség-módosító életerőt gyógyul");
  });

  it("preserves Cosmic Omen uses and the level 10 and 14 improvements", () => {
    const omen = circle?.features.find(({ id }) => id === "cosmic-omen")?.description ?? "";
    for (const detail of ["Jószerencse", "Baljós jel", "1d6", "reakcióként", "Bölcsesség-módosítóddal"]) {
      expect(omen).toContain(detail);
    }
    expect(omen).toContain("Jószerencse: amikor egy általad látott, 30 lábon belüli lény");
    expect(omen).toContain("Baljós jel: amikor egy általad látott, 50 lábon belüli lény");
    const form = circle?.features.find(({ id }) => id === "starry-form")?.description ?? "";
    expect(form).toContain("egy 50 lábon belüli lény 1d8 + Bölcsesség-módosító életerőt gyógyul");
    expect(circle?.features.find(({ id }) => id === "twinkling-constellations")?.description).toContain("20 láb repülési sebességet");
    expect(circle?.features.find(({ id }) => id === "full-of-stars")?.description).toContain("ellenállást szerzel az ütő, szúró és vágó sebzéssel szemben");
  });
});
