import { describe, expect, it } from "vitest";
import { SRD_CONTENT } from "@/lib/rules";

describe("2024 PHB Druida – A Hold köre", () => {
  const circle = SRD_CONTENT.subclasses.find((entry) => entry.id === "circle-of-the-moon");

  it("defines all subclass features at the correct Druid levels", () => {
    expect(circle).toMatchObject({ name: "A Hold köre", classId: "druid", source: "2024 PHB" });
    expect(circle?.features.map(({ id, level }) => [id, level])).toEqual([
      ["circle-forms", 3],
      ["circle-of-the-moon-spells", 3],
      ["improved-circle-forms", 6],
      ["moonlight-step", 10],
      ["lunar-form", 14],
    ]);
  });

  it("matches the PHB Circle Forms rules", () => {
    const text = circle?.features.find(({ id }) => id === "circle-forms")?.description ?? "";
    expect(text).toContain("druida szinted harmada");
    expect(text).toContain("13 + a Bölcsesség módosítód");
    expect(text).toContain("druida szinted háromszorosa");
  });

  it("includes the always-prepared Circle Spells and Wild Shape casting", () => {
    const text = circle?.features.find(({ id }) => id === "circle-of-the-moon-spells")?.description ?? "";
    for (const spell of ["Cure Wounds", "Moonbeam", "Starry Wisp", "Conjure Animals", "Fount of Moonlight", "Mass Cure Wounds"]) {
      expect(text).toContain(spell);
    }
    expect(text).toContain("Alakváltás közben");
  });

  it("includes the level 6, 10, and 14 benefits", () => {
    const improved = circle?.features.find(({ id }) => id === "improved-circle-forms")?.description ?? "";
    const step = circle?.features.find(({ id }) => id === "moonlight-step")?.description ?? "";
    const lunar = circle?.features.find(({ id }) => id === "lunar-form")?.description ?? "";
    expect(improved).toContain("Konstitúció-mentődobásaidhoz");
    expect(step).toContain("30 lábra teleportálhatsz");
    expect(step).toContain("2. szintű vagy magasabb varázshelyet");
    expect(lunar).toContain("2d10 sugárzó sebzést");
    expect(lunar).toContain("önkéntes lényt is teleportálhatsz");
  });
});
