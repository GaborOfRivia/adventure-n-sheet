// Browser-only: always called from effects/handlers. The SDK is imported lazily so SSR never evaluates it.
import type OBRType from "@owlbear-rodeo/sdk";
import type { RollRequest, RollResult } from "./dice";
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
  const existingIndex = prev.findIndex((entry) => entry && typeof entry === "object" && "id" in entry && entry.id === result.id);
  const next = existingIndex < 0
    ? [result, ...prev]
    : prev.map((entry, index) => index === existingIndex ? result : entry);
  await OBR.room.setMetadata({ [LOG_KEY]: next.slice(0, LOG_LIMIT) });
}
