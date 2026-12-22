import type { Character } from "./character";
import type { MapToken } from "./map-targeting";
import type { OBR } from "./obr";
import { NS } from "./obr";

/** Marker copied together with a CHARACTER token when the host preserves item metadata. */
export const CHARACTER_TOKEN_KEY = `${NS}/linked-character-id`;
export type LinkedCharacterToken = NonNullable<Character["linkedToken"]>;

type CharacterMapItem = { id: string; name: string; type: string; layer: string; visible: boolean; metadata: Record<string, unknown> };

export function linkedTokenForScene(link: LinkedCharacterToken | undefined, sceneId: string): LinkedCharacterToken | null {
  return link?.sceneId === sceneId ? link : null;
}

function isCharacterToken(item: CharacterMapItem): boolean {
  return item.type === "IMAGE" && item.layer === "CHARACTER" && item.visible;
}

function mapToken(item: CharacterMapItem): MapToken {
  return { id: item.id, name: item.name.trim() || "Névtelen token" };
}

/** A single exact metadata match is safe. Ambiguous copies must be chosen by the user. */
export function findCharacterTokenMatches(items: ReadonlyArray<CharacterMapItem>, characterId: string): MapToken[] {
  return items.filter((item) => isCharacterToken(item) && item.metadata?.[CHARACTER_TOKEN_KEY] === characterId).map(mapToken);
}

function requireCharacterId(link: LinkedCharacterToken): string {
  if (typeof link.characterId !== "string" || !link.characterId.trim()) throw new Error("A karakterazonosító hiányzik. Rendeld hozzá újra a tokent.");
  return link.characterId;
}

export function assignCharacterToken(character: Character, token: MapToken, sceneId: string, characterId?: string): Character {
  if (!sceneId.trim()) throw new Error("Nincs aktív térkép, ezért a token nem rendelhető hozzá.");
  if (characterId !== undefined && !characterId.trim()) throw new Error("Üres karakterazonosító nem használható.");
  return { ...character, linkedTokenSceneChoices: undefined, linkedToken: { id: token.id, name: token.name, sceneId, ...(characterId ? { characterId } : {}) } };
}

export function unlinkCharacterToken(character: Character): Character {
  if (!character.linkedToken && !character.linkedTokenSceneChoices) return character;
  const { linkedToken: _ignored, linkedTokenSceneChoices: _ignoredChoices, ...remaining } = character;
  return remaining as Character;
}

/** Stamp a unique, sheet-owned identifier into the selected token. */
export async function assignCharacterTokenOnMap(
  obr: OBR, character: Character, token: MapToken, characterId: string,
): Promise<Character> {
  if (!characterId.trim()) throw new Error("Érvénytelen karakterazonosító.");
  if (!await obr.scene.isReady()) throw new Error("Nincs megnyitott Owlbear Rodeo térkép.");
  const sceneId = await obr.scene.getId();
  if (!sceneId) throw new Error("Nincs aktív térkép.");
  const selected = (await obr.scene.items.getItems([token.id])).find((item) => item.id === token.id);
  if (!selected || !isCharacterToken(selected)) throw new Error("A kijelölt karaktertoken már nem érhető el.");
  const existing = selected.metadata?.[CHARACTER_TOKEN_KEY];
  if (typeof existing === "string" && existing && existing !== characterId)
    throw new Error("Ez a token már egy másik karakterhez tartozik.");
  await obr.scene.items.updateItems([token.id], (items) => {
    for (const item of items) {
      if (!isCharacterToken(item)) continue;
      item.metadata = { ...item.metadata, [CHARACTER_TOKEN_KEY]: characterId };
    }
  });
  // Replacing a token on the same scene must not leave the previous copy
  // marked as another valid source for this very same sheet.
  const previous = character.linkedToken;
  if (previous?.id !== token.id && previous?.sceneId === sceneId && previous.characterId === characterId) {
    const old = (await obr.scene.items.getItems([previous.id])).find(item => item.id === previous.id);
    if (old?.metadata?.[CHARACTER_TOKEN_KEY] === characterId) {
      await obr.scene.items.updateItems([previous.id], items => {
        for (const item of items) {
          if (item.metadata?.[CHARACTER_TOKEN_KEY] !== characterId) continue;
          const metadata = { ...item.metadata };
          delete metadata[CHARACTER_TOKEN_KEY];
          item.metadata = metadata;
        }
      });
    }
  }
  return assignCharacterToken(character, token, sceneId, characterId);
}

/** Clear matching metadata from all copies on the currently open scene.
 * Copies on other scenes cannot be edited without opening those scenes.
 */
export async function unlinkCharacterTokenOnMap(obr: OBR, link: LinkedCharacterToken | undefined): Promise<void> {
  if (!link?.characterId || !await obr.scene.isReady()) return;
  const items = await obr.scene.items.getItems();
  const ids = items.filter(item => item.metadata?.[CHARACTER_TOKEN_KEY] === link.characterId).map(item => item.id);
  if (!ids.length) return;
  await obr.scene.items.updateItems(ids, found => {
    for (const item of found) {
      if (item.metadata?.[CHARACTER_TOKEN_KEY] !== link.characterId) continue;
      const metadata = { ...item.metadata };
      delete metadata[CHARACTER_TOKEN_KEY];
      item.metadata = metadata;
    }
  });
}

/** Read the latest scene each time: never use a stale ID to target a different creature. */
export async function findAssignedCharacterTokens(obr: OBR, link: LinkedCharacterToken | undefined): Promise<MapToken[]> {
  if (!link) return [];
  if (!await obr.scene.isReady()) return [];
  const sceneId = await obr.scene.getId();
  const items = await obr.scene.items.getItems();
  if (link.characterId) return findCharacterTokenMatches(items, requireCharacterId(link));
  // Legacy saves work on their original scene until explicitly upgraded on the map.
  if (link.sceneId !== sceneId) return [];
  return items.filter((item) => item.id === link.id && isCharacterToken(item)).map(mapToken);
}

export async function resolveCharacterToken(obr: OBR, link: LinkedCharacterToken | undefined, preferredTokenId?: string): Promise<MapToken> {
  if (!link) throw new Error("Először rendelj egy karaktertokent a karakterlaphoz.");
  if (!await obr.scene.isReady()) throw new Error("Nincs elérhető térkép.");
  const currentSceneId = await obr.scene.getId();
  if (!link.characterId && currentSceneId !== link.sceneId) throw new Error("Másik térkép van megnyitva. A régi tokenkapcsolatot egyszer újra kell rendelni.");
  const matches = await findAssignedCharacterTokens(obr, link);
  if (matches.length > 1) {
    const selected = matches.find((item) => item.id === preferredTokenId);
    if (selected) return selected;
    throw new Error("Több token tartozik ehhez a karakterhez. Válassz egyet a karakterlapon.");
  }
  if (matches.length === 1) return matches[0];
  throw new Error("A karakterhez tartozó token nem található ezen a térképen. Másold át az eredeti tokent, vagy jelölj ki egy újat.");
}

/** Select one of several matching copies for the active scene; this choice is stored with the sheet. */
export function chooseCharacterToken(character: Character, token: MapToken, sceneId: string): Character {
  if (!character.linkedToken?.characterId) throw new Error("A karakterhez nincs állandó tokenazonosító rendelve.");
  return assignCharacterToken(character, token, sceneId, character.linkedToken.characterId);
}
