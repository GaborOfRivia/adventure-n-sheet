import type { Character } from "./character";
import type { MapToken } from "./map-targeting";
import { getSceneIdentity, type OBR } from "./obr";

/** User choice for each Owlbear scene, persisted in the sheet rather than only local React state. */
export function choiceForScene(
  choices: Character["linkedTokenSceneChoices"],
  sceneId: string,
  matches: readonly MapToken[],
): string | null {
  const preferredId = choices?.[sceneId];
  return preferredId && matches.some(token => token.id === preferredId) ? preferredId : null;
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
  return {
    ...character,
    linkedTokenSceneChoices: { ...(character.linkedTokenSceneChoices ?? {}), [sceneId]: token.id },
  };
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
  const sceneId = await getSceneIdentity(obr);
  if (!character.linkedToken) return { sceneId, matches: [] as MapToken[], preferredId: null as string | null };
  const matches = await findTokens(obr, character.linkedToken);
  const preferredId = choiceForScene(character.linkedTokenSceneChoices, sceneId, matches);
  return { sceneId, matches, preferredId };
}
