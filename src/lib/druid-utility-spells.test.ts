import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – druida hasznos varázslatok részletes leírásai", () => {
  const description = (id: string) => druidPack.spells.find((entry) => entry.id === id)?.description ?? "";

  it("details Elementalism's five harmless elemental effects", () => {
    expect(description("elementalism")).toContain("öt apró elemi hatás");
    expect(description("elementalism")).toContain("5 láb oldalú Kockában");
    expect(description("elementalism")).toContain("1 órán át");
    expect(description("elementalism")).toContain("nem okoznak közvetlen sebzést");
  });

  it("documents Fog Cloud's heavily obscured area, wind, and upcasting", () => {
    expect(description("fog-cloud")).toContain("20 láb sugarú gömb");
    expect(description("fog-cloud")).toContain("erősen homályosítja");
    expect(description("fog-cloud")).toContain("erős szél");
    expect(description("fog-cloud")).not.toContain("10 mérföld/órás");
    expect(description("fog-cloud")).toContain("20 lábbal nő");
  });

  it("explains Barkskin's minimum AC and lack of concentration", () => {
    expect(description("barkskin")).toContain("17 alá nem csökken");
    expect(description("barkskin")).toContain("nem igényel összpontosítást");
  });

  it("documents Water Breathing's target limit, duration, and ritual", () => {
    expect(description("water-breathing")).toContain("Legfeljebb tíz");
    expect(description("water-breathing")).toContain("24 órán át");
    expect(description("water-breathing")).toContain("rituáléként");
  });

  it("details Stoneskin's resistance and consumed material component", () => {
    expect(description("stoneskin")).toContain("ütő, szúró és vágó sebzéssel");
    expect(description("stoneskin")).toContain("gyémántpor");
    expect(description("stoneskin")).toContain("elfogyaszt");
  });
});
