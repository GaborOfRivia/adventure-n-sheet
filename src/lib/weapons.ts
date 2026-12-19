import type { WeaponMastery, WeaponProperty } from "./character";

export type WeaponCategory = "simple" | "martial";
export type WeaponAttackType = "melee" | "ranged";

export interface WeaponDefinition {
  id: string;
  name: string;
  englishName: string;
  category: WeaponCategory;
  attackType: WeaponAttackType;
  damage: string;
  damageType: "zúzó" | "szúró" | "vágó";
  properties: WeaponProperty[];
  mastery: WeaponMastery;
  weight: string;
  cost: string;
  normalRange?: number;
  longRange?: number;
  ammunitionType?: "nyílvessző" | "számszeríjvessző" | "lövedék" | "tű";
  versatileDamage?: string;
}

export const WEAPON_CATALOG: WeaponDefinition[] = [
  { id: "club", name: "Bunkósbot", englishName: "Club", category: "simple", attackType: "melee", damage: "1d4", damageType: "zúzó", properties: ["light"], mastery: "slow", weight: "2 lb.", cost: "1 SP" },
  { id: "dagger", name: "Tőr", englishName: "Dagger", category: "simple", attackType: "melee", damage: "1d4", damageType: "szúró", properties: ["finesse", "light", "thrown"], mastery: "nick", weight: "1 lb.", cost: "2 GP", normalRange: 20, longRange: 60 },
  { id: "greatclub", name: "Nagy bunkósbot", englishName: "Greatclub", category: "simple", attackType: "melee", damage: "1d8", damageType: "zúzó", properties: ["two-handed"], mastery: "push", weight: "10 lb.", cost: "2 SP" },
  { id: "handaxe", name: "Kézi fejsze", englishName: "Handaxe", category: "simple", attackType: "melee", damage: "1d6", damageType: "vágó", properties: ["light", "thrown"], mastery: "vex", weight: "2 lb.", cost: "5 GP", normalRange: 20, longRange: 60 },
  { id: "javelin", name: "Hajítódárda", englishName: "Javelin", category: "simple", attackType: "melee", damage: "1d6", damageType: "szúró", properties: ["thrown"], mastery: "slow", weight: "2 lb.", cost: "5 SP", normalRange: 30, longRange: 120 },
  { id: "light-hammer", name: "Könnyű pöröly", englishName: "Light Hammer", category: "simple", attackType: "melee", damage: "1d4", damageType: "zúzó", properties: ["light", "thrown"], mastery: "nick", weight: "2 lb.", cost: "2 GP", normalRange: 20, longRange: 60 },
  { id: "mace", name: "Buzogány", englishName: "Mace", category: "simple", attackType: "melee", damage: "1d6", damageType: "zúzó", properties: [], mastery: "sap", weight: "4 lb.", cost: "5 GP" },
  { id: "quarterstaff", name: "Harci bot", englishName: "Quarterstaff", category: "simple", attackType: "melee", damage: "1d6", damageType: "zúzó", properties: ["versatile"], mastery: "topple", weight: "4 lb.", cost: "2 SP", versatileDamage: "1d8" },
  { id: "sickle", name: "Sarló", englishName: "Sickle", category: "simple", attackType: "melee", damage: "1d4", damageType: "vágó", properties: ["light"], mastery: "nick", weight: "2 lb.", cost: "1 GP" },
  { id: "spear", name: "Lándzsa", englishName: "Spear", category: "simple", attackType: "melee", damage: "1d6", damageType: "szúró", properties: ["thrown", "versatile"], mastery: "sap", weight: "3 lb.", cost: "1 GP", normalRange: 20, longRange: 60, versatileDamage: "1d8" },
  { id: "dart", name: "Hajítódárda", englishName: "Dart", category: "simple", attackType: "ranged", damage: "1d4", damageType: "szúró", properties: ["finesse", "thrown"], mastery: "vex", weight: "1/4 lb.", cost: "5 CP", normalRange: 20, longRange: 60 },
  { id: "light-crossbow", name: "Könnyű számszeríj", englishName: "Light Crossbow", category: "simple", attackType: "ranged", damage: "1d8", damageType: "szúró", properties: ["ammunition", "loading", "two-handed"], mastery: "slow", weight: "5 lb.", cost: "25 GP", normalRange: 80, longRange: 320, ammunitionType: "számszeríjvessző" },
  { id: "shortbow", name: "Rövid íj", englishName: "Shortbow", category: "simple", attackType: "ranged", damage: "1d6", damageType: "szúró", properties: ["ammunition", "two-handed"], mastery: "vex", weight: "2 lb.", cost: "25 GP", normalRange: 80, longRange: 320, ammunitionType: "nyílvessző" },
  { id: "sling", name: "Parittya", englishName: "Sling", category: "simple", attackType: "ranged", damage: "1d4", damageType: "zúzó", properties: ["ammunition"], mastery: "slow", weight: "—", cost: "1 SP", normalRange: 30, longRange: 120, ammunitionType: "lövedék" },
  { id: "battleaxe", name: "Harci fejsze", englishName: "Battleaxe", category: "martial", attackType: "melee", damage: "1d8", damageType: "vágó", properties: ["versatile"], mastery: "topple", weight: "4 lb.", cost: "10 GP", versatileDamage: "1d10" },
  { id: "flail", name: "Cséphadaró", englishName: "Flail", category: "martial", attackType: "melee", damage: "1d8", damageType: "zúzó", properties: [], mastery: "sap", weight: "2 lb.", cost: "10 GP" },
  { id: "glaive", name: "Pallosbot", englishName: "Glaive", category: "martial", attackType: "melee", damage: "1d10", damageType: "vágó", properties: ["heavy", "reach", "two-handed"], mastery: "graze", weight: "6 lb.", cost: "20 GP" },
  { id: "greataxe", name: "Nagy fejsze", englishName: "Greataxe", category: "martial", attackType: "melee", damage: "1d12", damageType: "vágó", properties: ["heavy", "two-handed"], mastery: "cleave", weight: "7 lb.", cost: "30 GP" },
  { id: "greatsword", name: "Nagy kard", englishName: "Greatsword", category: "martial", attackType: "melee", damage: "2d6", damageType: "vágó", properties: ["heavy", "two-handed"], mastery: "graze", weight: "6 lb.", cost: "50 GP" },
  { id: "halberd", name: "Alabárd", englishName: "Halberd", category: "martial", attackType: "melee", damage: "1d10", damageType: "vágó", properties: ["heavy", "reach", "two-handed"], mastery: "cleave", weight: "6 lb.", cost: "20 GP" },
  { id: "lance", name: "Lovagi lándzsa", englishName: "Lance", category: "martial", attackType: "melee", damage: "1d10", damageType: "szúró", properties: ["heavy", "reach", "two-handed-unless-mounted"], mastery: "topple", weight: "6 lb.", cost: "10 GP" },
  { id: "longsword", name: "Hosszúkard", englishName: "Longsword", category: "martial", attackType: "melee", damage: "1d8", damageType: "vágó", properties: ["versatile"], mastery: "sap", weight: "3 lb.", cost: "15 GP", versatileDamage: "1d10" },
  { id: "maul", name: "Nehéz pöröly", englishName: "Maul", category: "martial", attackType: "melee", damage: "2d6", damageType: "zúzó", properties: ["heavy", "two-handed"], mastery: "topple", weight: "10 lb.", cost: "10 GP" },
  { id: "morningstar", name: "Hajnalcsillag", englishName: "Morningstar", category: "martial", attackType: "melee", damage: "1d8", damageType: "szúró", properties: [], mastery: "sap", weight: "4 lb.", cost: "15 GP" },
  { id: "pike", name: "Pika", englishName: "Pike", category: "martial", attackType: "melee", damage: "1d10", damageType: "szúró", properties: ["heavy", "reach", "two-handed"], mastery: "push", weight: "18 lb.", cost: "5 GP" },
  { id: "rapier", name: "Rapír", englishName: "Rapier", category: "martial", attackType: "melee", damage: "1d8", damageType: "szúró", properties: ["finesse"], mastery: "vex", weight: "2 lb.", cost: "25 GP" },
  { id: "scimitar", name: "Handzsár", englishName: "Scimitar", category: "martial", attackType: "melee", damage: "1d6", damageType: "vágó", properties: ["finesse", "light"], mastery: "nick", weight: "3 lb.", cost: "25 GP" },
  { id: "shortsword", name: "Rövidkard", englishName: "Shortsword", category: "martial", attackType: "melee", damage: "1d6", damageType: "szúró", properties: ["finesse", "light"], mastery: "vex", weight: "2 lb.", cost: "10 GP" },
  { id: "trident", name: "Szigony", englishName: "Trident", category: "martial", attackType: "melee", damage: "1d8", damageType: "szúró", properties: ["thrown", "versatile"], mastery: "topple", weight: "4 lb.", cost: "5 GP", normalRange: 20, longRange: 60, versatileDamage: "1d10" },
  { id: "warhammer", name: "Harci pöröly", englishName: "Warhammer", category: "martial", attackType: "melee", damage: "1d8", damageType: "zúzó", properties: ["versatile"], mastery: "push", weight: "5 lb.", cost: "15 GP", versatileDamage: "1d10" },
  { id: "war-pick", name: "Harci csákány", englishName: "War Pick", category: "martial", attackType: "melee", damage: "1d8", damageType: "szúró", properties: ["versatile"], mastery: "sap", weight: "2 lb.", cost: "5 GP", versatileDamage: "1d10" },
  { id: "whip", name: "Ostor", englishName: "Whip", category: "martial", attackType: "melee", damage: "1d4", damageType: "vágó", properties: ["finesse", "reach"], mastery: "slow", weight: "3 lb.", cost: "2 GP" },
  { id: "blowgun", name: "Fúvócső", englishName: "Blowgun", category: "martial", attackType: "ranged", damage: "1", damageType: "szúró", properties: ["ammunition", "loading"], mastery: "vex", weight: "1 lb.", cost: "10 GP", normalRange: 25, longRange: 100, ammunitionType: "tű" },
  { id: "hand-crossbow", name: "Kézi számszeríj", englishName: "Hand Crossbow", category: "martial", attackType: "ranged", damage: "1d6", damageType: "szúró", properties: ["ammunition", "light", "loading"], mastery: "vex", weight: "3 lb.", cost: "75 GP", normalRange: 30, longRange: 120, ammunitionType: "számszeríjvessző" },
  { id: "heavy-crossbow", name: "Nehéz számszeríj", englishName: "Heavy Crossbow", category: "martial", attackType: "ranged", damage: "1d10", damageType: "szúró", properties: ["ammunition", "heavy", "loading", "two-handed"], mastery: "push", weight: "18 lb.", cost: "50 GP", normalRange: 100, longRange: 400, ammunitionType: "számszeríjvessző" },
  { id: "longbow", name: "Hosszú íj", englishName: "Longbow", category: "martial", attackType: "ranged", damage: "1d8", damageType: "szúró", properties: ["ammunition", "heavy", "two-handed"], mastery: "slow", weight: "2 lb.", cost: "50 GP", normalRange: 150, longRange: 600, ammunitionType: "nyílvessző" },
  { id: "musket", name: "Muskéta", englishName: "Musket", category: "martial", attackType: "ranged", damage: "1d12", damageType: "szúró", properties: ["ammunition", "loading", "two-handed"], mastery: "slow", weight: "10 lb.", cost: "500 GP", normalRange: 40, longRange: 120, ammunitionType: "lövedék" },
  { id: "pistol", name: "Pisztoly", englishName: "Pistol", category: "martial", attackType: "ranged", damage: "1d10", damageType: "szúró", properties: ["ammunition", "loading"], mastery: "vex", weight: "3 lb.", cost: "250 GP", normalRange: 30, longRange: 90, ammunitionType: "lövedék" },
];

export const WEAPON_BY_ID = Object.fromEntries(WEAPON_CATALOG.map((weapon) => [weapon.id, weapon])) as Record<string, WeaponDefinition>;
