// Browser-only: always called from effects/handlers. The SDK is imported lazily so SSR never evaluates it.
import type OBRType from "@owlbear-rodeo/sdk";
import type { RollRequest, RollResult } from "./dice";
import type { Character } from "./character";
import { encodeRoll } from "./dice";

export type OBR = typeof OBRType;
export const NS = "hu.dnd5e-karakterlap";
export const SHEET_KEY = `${NS}/character`;
export const LOG_KEY = `${NS}/log`;
export const ROLL_CHANNEL = `${NS}/roll`;
export const DICE_MODAL_ID = `${NS}/dice`;
export const ROLL_ACK_CHANNEL = `${NS}/roll-ack`;
export const PLAYER_CHARACTER_KEY = `${NS}/player-character`;
const LOG_LIMIT = 25;

let ready: Promise<OBR | null> | null = null;

export function getOBR(): Promise<OBR | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (!ready) {
    ready = import("@owlbear-rodeo/sdk").then((mod) => {
      const OBR = mod.default;
      if (!OBR.isAvailable) return null;
      return new Promise<OBR>((resolve) => {
        if (OBR.isReady) resolve(OBR);
        else OBR.onReady(() => resolve(OBR));
      });
    });
  }
  return ready;
}

export function diceUrl(param: "roll" | "show", data: RollRequest | RollResult) {
  return `${window.location.origin}/dice?${param}=${encodeRoll(data)}`;
}

export async function openDiceModal(OBR: OBR, param: "roll" | "show", data: RollRequest | RollResult) {
  await OBR.modal.open({
    id: DICE_MODAL_ID,
    url: diceUrl(param, data),
    fullScreen: true,
    hidePaper: true,
    hideBackdrop: true,
    disablePointerEvents: true,
  });
}

export async function loadPlayerCharacter<T>(OBR: OBR): Promise<T | null> {
  const metadata = await OBR.player.getMetadata();
  const value = metadata[PLAYER_CHARACTER_KEY];
  return value && typeof value === "object" ? (value as T) : null;
}

export async function savePlayerCharacter(OBR: OBR, character: unknown): Promise<void> {
  const current = await OBR.player.getMetadata();
  await OBR.player.setMetadata({ ...current, [PLAYER_CHARACTER_KEY]: character });
}

export async function getPlayerName(OBR: OBR): Promise<string> {
  try {
    return (await OBR.player.getName()) || "Játékos";
  } catch {
    return "Játékos";
  }
}

export async function appendRoomLog(OBR: OBR, result: RollResult) {
  const meta = await OBR.room.getMetadata();
  const prev = Array.isArray(meta[LOG_KEY]) ? (meta[LOG_KEY] as RollResult[]) : [];
  await OBR.room.setMetadata({ [LOG_KEY]: [result, ...prev].slice(0, LOG_LIMIT) });
}


export interface WildHeartWolfAura {
  playerId: string;
  playerName: string;
  characterName: string;
  active: boolean;
}

const WOLF_AURA_PREFIX = `${NS}/wolf-aura/`;

export async function syncWildHeartWolfAura(OBR: OBR, character: Character): Promise<void> {
  const playerId = OBR.player.id;
  const barbarianLevel = character.classLevels.find((entry) => entry.classId === "barbarian")?.level
    ?? (character.classId === "barbarian" ? character.level : 0);
  const active = barbarianLevel >= 3
    && character.subclasses?.barbarian === "path-of-the-wild-heart"
    && character.barbarianRageActive === true
    && character.barbarianWildHeartRageChoice === "wolf";
  const key = WOLF_AURA_PREFIX + playerId;

  if (!active) {
    const metadata = await OBR.room.getMetadata();
    const existing = metadata[key] as Partial<WildHeartWolfAura> | undefined;
    if (existing?.active === true) {
      await OBR.room.setMetadata({ [key]: { playerId, active: false } });
    }
    return;
  }

  await OBR.room.setMetadata({
    [key]: {
      playerId,
      playerName: await getPlayerName(OBR),
      characterName: character.name || "Farkas Barbár",
      active: true,
    } satisfies WildHeartWolfAura,
  });
}

export function subscribeToWildHeartWolfAuras(
  OBR: OBR,
  callback: (auras: WildHeartWolfAura[]) => void,
): () => void {
  const applyMetadata = (metadata: Record<string, unknown>) => {
    const auras = Object.entries(metadata)
      .filter(([key, value]) => key.startsWith(WOLF_AURA_PREFIX) && value && typeof value === "object")
      .map(([, value]) => value as Partial<WildHeartWolfAura>)
      .filter((value): value is WildHeartWolfAura =>
        value.active === true
        && typeof value.playerId === "string"
        && typeof value.playerName === "string"
        && typeof value.characterName === "string",
      );
    callback(auras);
  };

  const unsubscribeMetadata = OBR.room.onMetadataChange(applyMetadata);
  void OBR.room.getMetadata().then(applyMetadata).catch((error) =>
    console.error("A Farkas-aura állapotának betöltése nem sikerült.", error),
  );

  const unsubscribeParty = OBR.party.onChange((players) => {
    const connectedPlayerIds = new Set([OBR.player.id, ...players.map((player) => player.id)]);
    void OBR.room.getMetadata().then((metadata) => {
      const staleKeys = Object.keys(metadata).filter((key) => {
        if (!key.startsWith(WOLF_AURA_PREFIX) || !metadata[key] || typeof metadata[key] !== "object") return false;
        if ((metadata[key] as Partial<WildHeartWolfAura>).active !== true) return false;
        return !connectedPlayerIds.has(key.slice(WOLF_AURA_PREFIX.length));
      });
      if (staleKeys.length > 0) {
        return OBR.room.setMetadata(Object.fromEntries(staleKeys.map((key) => [key, { playerId: key.slice(WOLF_AURA_PREFIX.length), active: false }])));
      }
      return undefined;
    }).catch((error) => console.error("A kilépett játékos Farkas-aurájának törlése nem sikerült.", error));
  });

  return () => {
    unsubscribeMetadata();
    unsubscribeParty();
  };
}