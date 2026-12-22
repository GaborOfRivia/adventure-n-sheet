import type { Character } from "./character";
import type { MapToken } from "./map-targeting";
import type { OBR } from "./obr";

/** Ties an assigned character token to one Owlbear scene; a different scene needs reassignment. */
export type LinkedCharacterToken = NonNullable<Character["linkedToken"]>;

export function linkedTokenForScene(link: LinkedCharacterToken | undefined, sceneId: string): LinkedCharacterToken | null {
  return link?.sceneId === sceneId ? link : null;
}

export function assignCharacterToken(character: Character, token: MapToken, sceneId: string): Character {
  if (!sceneId.trim()) throw new Error("Nincs aktív térkép, ezért a token nem rendelhető hozzá.");
  return { ...character, linkedToken: { id: token.id, name: token.name, sceneId } };
}

export function unlinkCharacterToken(character: Character): Character {
  if (!character.linkedToken) return character;
  const { linkedToken: _ignored, ...remaining } = character;
  return remaining as Character;
}

/** Never silently fall back to an old token from another scene. */
export async function resolveCharacterToken(obr: OBR, link: LinkedCharacterToken | undefined): Promise<MapToken> {
  if (!link) throw new Error("Először rendelj egy karaktertokent a karakterlaphoz.");
  if (!await obr.scene.isReady()) throw new Error("Nincs elérhető térkép.");
  const sceneId = await obr.scene.getId();
  if (sceneId !== link.sceneId) throw new Error("Másik térkép van megnyitva. Válassz új tokent a karakterlaphoz.");
  const items = await obr.scene.items.getItems([link.id]);
  const item = items.find((value) => value.id === link.id);
  if (!item || item.type !== "IMAGE" || item.layer !== "CHARACTER" || !item.visible)
    throw new Error("A hozzárendelt karaktertoken nem található ezen a térképen. Rendeld hozzá újra.");
  return { id: item.id, name: item.name.trim() || link.name };
}
