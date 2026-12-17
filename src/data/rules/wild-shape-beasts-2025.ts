import type { WildShapeForm } from "@/lib/character";

// Transcribed from the user's 2025 Monster Manual, Appendix A: Animals, pp. 349–350.
// Rules text is summarized; numeric stat-block values and attack entries are retained.
export const WILD_SHAPE_BEASTS_2025: WildShapeForm[] = [
  {
    id: "mm2025-archelon", name: "Archelon", creatureType: "Beast", size: "huge", challengeRating: "4",
    armorClass: 17, hitPoints: 90, speeds: { walk: 20, swim: 60 },
    senses: [], traits: ["Kétéltű: levegőben és vízben is lélegzik."],
    actions: ["Többtámadás: két Harapás támadást hajt végre."],
    attacks: [{ id: "archelon-bite", name: "Harapás", attackBonus: 6, reach: "5 láb", damage: "3d6+4", damageType: "szúró" }],
    abilityScores: { str: 18, dex: 16, con: 13 }, skillBonuses: { stealth: 5 },
  },
  {
    id: "mm2025-baboon", name: "Pávián (Baboon)", creatureType: "Beast", size: "small", challengeRating: "0",
    armorClass: 12, hitPoints: 3, speeds: { walk: 30, climb: 30 },
    senses: [], traits: ["Falkataktika: előnnyel támad, ha egy nem cselekvőképtelen szövetségese a célpont 5 lábán belül van."],
    actions: [], attacks: [{ id: "baboon-bite", name: "Harapás", attackBonus: 1, reach: "5 láb", damage: "1d4-1", damageType: "szúró" }],
    abilityScores: { str: 8, dex: 14, con: 11 },
  },
  {
    id: "mm2025-badger", name: "Borz (Badger)", creatureType: "Beast", size: "tiny", challengeRating: "0",
    armorClass: 11, hitPoints: 5, speeds: { walk: 20, burrow: 5 },
    senses: ["Sötétlátás 30 láb"], traits: ["Méregellenállás"],
    actions: [], attacks: [{ id: "badger-bite", name: "Harapás", attackBonus: 2, reach: "5 láb", damage: "1", damageType: "szúró" }],
    abilityScores: { str: 10, dex: 11, con: 16 }, skillBonuses: { perception: 3 },
  },
  {
    id: "mm2025-bat", name: "Denevér (Bat)", creatureType: "Beast", size: "tiny", challengeRating: "0",
    armorClass: 12, hitPoints: 1, speeds: { walk: 5, fly: 30 },
    senses: ["Vaksötétlátás 60 láb"], traits: [],
    actions: [], attacks: [{ id: "bat-bite", name: "Harapás", attackBonus: 4, reach: "5 láb", damage: "1", damageType: "szúró" }],
    abilityScores: { str: 2, dex: 15, con: 8 },
  },
  {
    id: "mm2025-black-bear", name: "Fekete medve (Black Bear)", creatureType: "Beast", size: "medium", challengeRating: "1/2",
    armorClass: 11, hitPoints: 19, speeds: { walk: 30, climb: 30, swim: 30 },
    senses: ["Sötétlátás 60 láb"], traits: ["Többtámadás: két Hasítás támadást hajt végre."],
    actions: ["A Hasítás támadás sebzése vágó."],
    attacks: [{ id: "black-bear-rend", name: "Hasítás", attackBonus: 4, reach: "5 láb", damage: "1d6+2", damageType: "vágó" }],
    abilityScores: { str: 15, dex: 12, con: 14 }, skillBonuses: { perception: 5 },
  },
  {
    id: "mm2025-blood-hawk", name: "Vércse (Blood Hawk)", creatureType: "Beast", size: "small", challengeRating: "1/8",
    armorClass: 12, hitPoints: 7, speeds: { walk: 10, fly: 60 },
    senses: [], traits: ["Falkataktika: előnnyel támad, ha egy nem cselekvőképtelen szövetségese a célpont 5 lábán belül van."],
    actions: [], attacks: [
      { id: "blood-hawk-beak", name: "Csőr", attackBonus: 4, reach: "5 láb", damage: "1d4+2", damageType: "szúró" },
      { id: "blood-hawk-beak-bloodied", name: "Csőr (Vérzett célpont ellen)", attackBonus: 4, reach: "5 láb", damage: "1d8+2", damageType: "szúró" },
    ],
    abilityScores: { str: 6, dex: 14, con: 10 }, skillBonuses: { perception: 6 },
  },
  {
    id: "mm2025-boar", name: "Vaddisznó (Boar)", creatureType: "Beast", size: "medium", challengeRating: "1/4",
    armorClass: 11, hitPoints: 13, speeds: { walk: 40 },
    senses: [], traits: ["Vérzett düh: Vérzett állapotban előnnyel támad."],
    actions: ["Rohanás: ha legalább 20 lábat egyenes vonalban mozog a célpont felé, a találat további 1d6 szúró sebzést okoz, és a célpont elesik."],
    attacks: [{ id: "boar-gore", name: "Öklelés", attackBonus: 3, reach: "5 láb", damage: "1d6+1", damageType: "szúró" }],
    abilityScores: { str: 13, dex: 11, con: 14 },
  },
  {
    id: "mm2025-brown-bear", name: "Barna medve (Brown Bear)", creatureType: "Beast", size: "large", challengeRating: "1",
    armorClass: 11, hitPoints: 22, speeds: { walk: 40 },
    senses: ["Sötétlátás 60 láb"], traits: [],
    actions: ["Többtámadás: egy Harapás és egy Karom támadást hajt végre."],
    attacks: [
      { id: "brown-bear-bite", name: "Harapás", attackBonus: 5, reach: "5 láb", damage: "1d8+3", damageType: "szúró" },
      { id: "brown-bear-claw", name: "Karom", attackBonus: 5, reach: "5 láb", damage: "1d4+3", damageType: "vágó", effect: "Nagy vagy kisebb célpont elesik." },
    ],
    abilityScores: { str: 17, dex: 12, con: 15 }, skillBonuses: { perception: 3 },
  },
];
