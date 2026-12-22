import { describe, expect, it } from "vitest";
import { SRD_CONTENT } from "@/lib/rules";

describe("PHB 2024 – részletes érzékelő és közüzemi varázslatok", () => {
  const spell = (id: string) => SRD_CONTENT.spells.find((entry) => entry.id === id);

  it("uses the PHB range and magical-aura examination for Detect Magic", () => {
    const detectMagic = spell("detect-magic");
    expect(detectMagic?.description).toContain("30 lábon belül");
    expect(detectMagic?.description).toContain("Mágia akcióként");
    expect(detectMagic?.description).toContain("mágiaiskoláját");
    expect(detectMagic?.description).toContain("ólomlemez");
  });

  it("documents ability-check advantage and higher-slot targets for Enhance Ability", () => {
    const enhance = spell("enhance-ability");
    expect(enhance?.description).toContain("Állóképesség");
    expect(enhance?.description).toContain("képességpróbákra");
    expect(enhance?.description).toContain("egy további lényt");
  });

  it("explains the limits of Find Traps", () => {
    const description = spell("find-traps")?.description ?? "";
    expect(description).toContain("általad látott csapdák");
    expect(description).toContain("pontos helyét");
    expect(description).toContain("hatástalanításuk módját");
  });

  it("describes Continual Flame as permanent until dispelled and non-heat-producing", () => {
    const description = spell("continual-flame")?.description ?? "";
    expect(description).toContain("nem termel hőt");
    expect(description).toContain("nem fogyaszt üzemanyagot");
    expect(description).toContain("el nem oszlatják");
  });

  it("documents Clairvoyance's remote sensor and selectable sense", () => {
    const description = spell("clairvoyance")?.description ?? "";
    expect(description).toContain("1 mérföldre");
    expect(description).toContain("Bónuszakcióként válthatsz");
    expect(description).toContain("fénylő gömbként");
  });

  it("includes the created food and water quantities and expiration", () => {
    const description = spell("create-food-and-water")?.description ?? "";
    expect(description).toContain("45 font");
    expect(description).toContain("30 gallon");
    expect(description).toContain("24 óra elteltével");
  });

  it("explains Meld into Stone's sensory and exit restrictions", () => {
    const description = spell("meld-into-stone")?.description ?? "";
    expect(description).toContain("teljesen befogadjon");
    expect(description).toContain("hallhatod a környezetedet");
    expect(description).toContain("kiléphetsz");
  });

  it("distinguishes removing a creature's curse from ending a magic item's curse", () => {
    const description = spell("remove-curse")?.description ?? "";
    expect(description).toContain("megszünteted a célpontot sújtó átkokat");
    expect(description).toContain("maga a tárgy átka nem szűnik meg");
  });

  it("documents Water Walk's willing targets and underwater passage", () => {
    const description = spell("water-walk")?.description ?? "";
    expect(description).toContain("tíz készséges lény");
    expect(description).toContain("folyadékok felszínén");
    expect(description).toContain("a folyadék alá is süllyedhetnek");
  });
});
