import { describe, expect, it } from "vitest";
import { SRD_CONTENT } from "@/lib/rules";

describe("PHB 2024 – részletes érzékelő és támogató varázslatok", () => {
  const spell = (id: string) => SRD_CONTENT.spells.find((entry) => entry.id === id);

  it("detects creature types and Hallow within the correct range", () => {
    expect(spell("detect-evil-and-good")).toMatchObject({
      classes: ["cleric", "paladin"],
      classIds: ["cleric", "paladin"],
      range: "Önmagad",
      concentration: true,
    });
    expect(spell("detect-evil-and-good")?.description).toContain("30 lábon belül");
    expect(spell("detect-evil-and-good")?.description).toContain("Felszentelés (Hallow)");
    expect(spell("detect-evil-and-good")?.description).toContain("ólomlemez");
  });

  it("detects poison, venomous creatures, and magical contagions within 30 feet", () => {
    expect(spell("detect-poison-and-disease")).toMatchObject({
      classes: ["cleric", "druid", "paladin", "ranger"],
      classIds: ["cleric", "druid", "paladin", "ranger"],
      ritual: true,
      concentration: true,
    });
    expect(spell("detect-poison-and-disease")?.description).toContain("30 lábon belül");
    expect(spell("detect-poison-and-disease")?.description).toContain("mágikus fertőzések");
  });

  it("locates familiar or category-matched objects and respects lead blocking", () => {
    const description = spell("locate-object")?.description ?? "";
    expect(description).toContain("1000 lábon belül");
    expect(description).toContain("legfeljebb 30 láb távolságból");
    expect(description).toContain("ólom");
  });

  it("preserves Prayer of Healing's full casting and rest-benefit restrictions", () => {
    const prayer = spell("prayer-of-healing");
    expect(prayer?.description).toContain("teljes varázslási idő alatt 30 lábon belül");
    expect(prayer?.description).toContain("hosszú pihenőt nem fejez be");
    expect(prayer?.upcast).toMatchObject({ formulaPerLevel: "1d8", startsAtLevel: 2 });
  });

  it("documents both defensive benefits of Protection from Poison", () => {
    const description = spell("protection-from-poison")?.description ?? "";
    expect(description).toContain("Mérgezett állapotot");
    expect(description).toContain("előnyt kap");
    expect(description).toContain("ellenállást szerez a méregsebzéssel szemben");
  });
});
