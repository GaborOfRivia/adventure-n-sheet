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

export async function appendRoomLog(OBR: OBR, result: RollResult) {
  const meta = await OBR.room.getMetadata();
  const prev = Array.isArray(meta[LOG_KEY]) ? (meta[LOG_KEY] as RollResult[]) : [];
  await OBR.room.setMetadata({ [LOG_KEY]: [result, ...prev].slice(0, LOG_LIMIT) });
}
