import type { Character } from "./character";
import type { MapToken } from "./map-targeting";
import type { OBR } from "./obr";

/** User choice for one scene, persisted in the sheet rather than only local React state. */
export type TokenSceneChoice = { sceneId: string; tokenId: string };

export function choiceForScene(
  choice: TokenSceneChoice | undefined,
  sceneId: string,
  matches: readonly MapToken[],
): string | null {
  if (!choice || choice.sceneId !== sceneId) return null;
  return matches.some(token => token.id === choice.tokenId) ? choice.tokenId : null;
}

export function selectTokenForScene(
  character: Character,
  sceneId: string,
  token: MapToken,
  candidates: readonly MapToken[],
): Character {
  if (!character.linkedToken?.characterId)
    throw new Error("Nincs állandó karakterazonosító ehhez a karakterlaphoz.");
  if (!sceneId || !candidates.some(candidate => candidate.id === token.id))
    throw new Error("A kiválasztott token nem szerepel az aktuális térkép megfelelő tokenjei között.");
  return { ...character, linkedTokenSceneChoice: { sceneId, tokenId: token.id } };
}

/** A scene change invalidates every map-specific target and temporarily disables targeting. */
export function resetTargetForSceneChange(sceneWas: string | null, sceneNow: string | null): boolean {
  return sceneWas !== sceneNow;
}

export async function inspectLinkedTokenScene(
  obr: OBR,
  character: Character,
  findTokens: (obr: OBR, link: Character["linkedToken"]) => Promise<MapToken[]>,
) {
  if (!await obr.scene.isReady()) return { sceneId: null, matches: [] as MapToken[], preferredId: null as string | null };
  const sceneId = await obr.scene.getId();
  if (!character.linkedToken) return { sceneId, matches: [] as MapToken[], preferredId: null as string | null };
  const matches = await findTokens(obr, character.linkedToken);
  const preferredId = choiceForScene(character.linkedTokenSceneChoice, sceneId, matches);
  return { sceneId, matches, preferredId };
}
