import { describe, expect, it } from "vitest";
import { SRD_CONTENT } from "@/lib/rules";

describe("2024 PHB Druida – kasztképességek", () => {
  const druid = SRD_CONTENT.classes.find((entry) => entry.id === "druid");

  it("includes every core feature from levels 1 through 20", () => {
    expect(druid).toBeDefined();
    expect(druid?.features.map(({ id, level }) => [id, level])).toEqual([
      ["druidic", 1],
      ["druid-spellcasting", 1],
      ["primal-order", 1],
      ["wild-shape", 2],
      ["wild-companion", 2],
      ["wild-resurgence", 5],
      ["elemental-fury", 7],
      ["improved-elemental-fury", 15],
      ["beast-spells", 18],
      ["archdruid", 20],
    ]);
  });

  it("recovers one Wild Shape use on a Short Rest and all uses on a Long Rest", () => {
    const wildShape = druid?.features.find(({ id }) => id === "wild-shape");
    expect(wildShape?.uses).toMatchObject({ max: "2", recharge: "short", shortRestRecovery: 1 });
    expect(wildShape?.uses?.scaling?.values).toEqual([
      { level: 6, value: "3" },
      { level: 17, value: "4" },
    ]);
  });

  it("preserves the level 5 Wild Resurgence rules", () => {
    const description = druid?.features.find(({ id }) => id === "wild-resurgence")?.description ?? "";
    expect(description).toContain("nincs felhasználható Alakváltás-használatod");
    expect(description).toContain("varázshely elköltésével");
    expect(description).toContain("1. szintű varázshelyet");
    expect(description).toContain("hosszú pihenőnként csak egyszer");
  });

  it("includes both Elemental Fury choices and their level 15 improvements", () => {
    const fury = druid?.features.find(({ id }) => id === "elemental-fury")?.description ?? "";
    const improved = druid?.features.find(({ id }) => id === "improved-elemental-fury")?.description ?? "";
    for (const term of ["Erőteljes varázslás", "Ősi csapás", "1d8", "Bölcsesség-módosítódat"]) {
      expect(fury).toContain(term);
    }
    expect(improved).toContain("300 lábbal");
    expect(improved).toContain("2d8");
  });

  it("includes Beast Spells and all three Archdruid benefits", () => {
    const beastSpells = druid?.features.find(({ id }) => id === "beast-spells")?.description ?? "";
    const archdruid = druid?.features.find(({ id }) => id === "archdruid")?.description ?? "";
    expect(beastSpells).toContain("Alakváltás közben is varázsolhatsz");
    for (const term of ["Örökzöld Alakváltás", "Természetmágus", "Hosszú élet", "minden eltelt tíz év után"]) {
      expect(archdruid).toContain(term);
    }
  });
});
