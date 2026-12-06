import { normalizeCharacter, type Character } from "./character";
import { getOBR, SHEET_KEY } from "./obr";

const LOCAL_KEY = "dnd5e-karakterlap/character";

export async function loadCharacter(): Promise<Character | null> {
  try {
    const OBR = await getOBR();
    if (OBR) {
      const meta = await OBR.player.getMetadata();
      const c = normalizeCharacter(meta[SHEET_KEY]);
      if (c) return c;
    }
  } catch (e) {
    console.warn("OBR metadata read failed, using localStorage", e);
  }
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? normalizeCharacter(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export async function saveCharacter(c: Character) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(c));
  } catch {
    /* storage may be blocked in iframes */
  }
  try {
    const OBR = await getOBR();
    if (OBR) await OBR.player.setMetadata({ [SHEET_KEY]: c });
  } catch (e) {
    console.warn("OBR metadata write failed", e);
  }
}
