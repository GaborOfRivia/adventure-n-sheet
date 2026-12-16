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
  });
});
