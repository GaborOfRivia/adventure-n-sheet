import { normalizeCharacter, type Character } from "./character";

const LOCAL_KEY = "dnd5e-karakterlap/character";

export function loadCharacter(): Character | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    return raw ? normalizeCharacter(JSON.parse(raw)) : null;
  } catch (error) {
    console.warn("A karakter betöltése nem sikerült.", error);
    return null;
  }
}

export function saveCharacter(c: Character): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(c));
    return true;
  } catch (error) {
    console.warn("A karakter mentése nem sikerült.", error);
    return false;
  }
}
