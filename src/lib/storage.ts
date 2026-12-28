import {activeHero,writeHero} from "./accountHeroes";
import {getOnlineAuthClient} from "./onlineAuthClient";
import { normalizeCharacter, type Character } from "./character";
import { validateContentPack, type ContentPack } from "@/types/rules";
import { SRD_CONTENT } from "./rules";

export const LOCAL_KEY = "dnd5e-karakterlap/character";
const CONTENT_KEY = "dnd5e-karakterlap/content-packs";

export function characterRaw(){
  const hero=activeHero();
  if(hero)return JSON.stringify(hero.sheet);
  return getOnlineAuthClient()?null:window.localStorage.getItem(LOCAL_KEY);
}

export function loadCharacter(contentPacks: ContentPack[] = [SRD_CONTENT]): Character | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = characterRaw();
    return raw ? normalizeCharacter(JSON.parse(raw), contentPacks) : null;
  } catch (error) {
    console.warn("A karakter betöltése nem sikerült.", error);
    return null;
  }
}

export interface ContentPackLoadResult {
  packs: ContentPack[];
  errors: string[];
}

export function loadContentPacks(): ContentPackLoadResult {
  if (typeof window === "undefined") return { packs: [], errors: [] };
  try {
    const raw = window.localStorage.getItem(CONTENT_KEY);
    if (!raw) return { packs: [], errors: [] };
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { packs: [], errors: ["A mentett tartalomcsomagok formátuma érvénytelen."] };
    }
    const packs: ContentPack[] = [];
    const errors: string[] = [];
    parsed.forEach((value, index) => {
      const result = validateContentPack(value);
      if (result.success) packs.push(result.data);
      else errors.push(`A(z) ${index + 1}. tartalomcsomag: ${result.errors.join("; ")}`);
    });
    return { packs, errors };
  } catch (error) {
    console.error("A tartalomcsomagok betöltése nem sikerült.", error);
    return { packs: [], errors: ["A tartalomcsomagok betöltése nem sikerült."] };
  }
}

export function saveContentPacks(packs: ContentPack[]): boolean {
  if (typeof window === "undefined") return false;
  for (const [index, pack] of packs.entries()) {
    const result = validateContentPack(pack);
    if (!result.success) {
      console.error(`A(z) ${index + 1}. tartalomcsomag nem menthető:`, result.errors);
      return false;
    }
  }
  try {
    window.localStorage.setItem(CONTENT_KEY, JSON.stringify(packs));
    return true;
  } catch (error) {
    console.error("A tartalomcsomagok mentése nem sikerült.", error);
    return false;
  }
}

export function saveCharacter(c: Character): boolean {
  if (typeof window === "undefined") return false;
  try {
    if(activeHero()||getOnlineAuthClient())return writeHero(c);
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(c));
    return true;
  } catch (error) {
    console.warn("A karakter mentése nem sikerült.", error);
    return false;
  }
}
