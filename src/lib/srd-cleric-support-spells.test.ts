import { describe, expect, it } from "vitest";
import { SRD_CONTENT } from "@/lib/rules";

describe("PHB 2024 – részletes papi támogató varázslatok", () => {
  const description = (id: string) => SRD_CONTENT.spells.find((entry) => entry.id === id)?.description ?? "";

  it("details Aura of Life's aura and 0 HP recovery", () => {
    expect(description("aura-of-life")).toContain("nekrotikus sebzéssel szemben");
    expect(description("aura-of-life")).toContain("1 életerőre kerül");
  });

  it("details Aura of Purity's conditions and poison protection", () => {
    expect(description("aura-of-purity")).toContain("méregsebzéssel szemben");
    expect(description("aura-of-purity")).toContain("Kábult állapotot");
  });

  it("documents Commune's three questions and repeated-casting risk", () => {
    expect(description("commune")).toContain("három kérdést");
    expect(description("commune")).toContain("25% esély");
  });

  it("documents Divination's seven-day horizon and omen outcomes", () => {
    expect(description("divination")).toContain("következő 7 napon belül");
    expect(description("divination")).toContain("jó előjel");
  });

  it("explains Contagion's disease progression and recovery saves", () => {
    expect(description("contagion")).toContain("három sikeres mentődobás");
    expect(description("contagion")).toContain("7 napig");
  });

  it("lists Greater Restoration's supported conditions", () => {
    expect(description("greater-restoration")).toContain("Kimerültség");
    expect(description("greater-restoration")).toContain("maximális életerejének csökkenése");
  });

  it("documents Hallow's area and selectable additional effects", () => {
    expect(description("hallow")).toContain("60 láb sugarú területet");
    expect(description("hallow")).toContain("Nyelvek");
  });

  it("describes Legend Lore's subject and consumed component", () => {
    expect(description("legend-lore")).toContain("személyt, helyet vagy tárgyat");
    expect(description("legend-lore")).toContain("250 arany értékű füstölő");
  });

  it("documents Planar Binding's target save and duration scaling", () => {
    expect(description("planar-binding")).toContain("Karizma mentődobást");
    expect(description("planar-binding")).toContain("366 nap");
  });

  it("documents Scrying's save, sensor, and failed-save lockout", () => {
    expect(description("scrying")).toContain("Bölcsesség mentődobást");
    expect(description("scrying")).toContain("24 órán át");
    expect(description("scrying")).toContain("10 percig");
  });
});
