import type { OBR } from "./obr";
import { NS, getSceneIdentity } from "./obr";

export type MapPoint = { x: number; y: number };
export type MapPointChoice = { sceneId: string; position: MapPoint };

const TOOL_ID = `${NS}/point-picker`;
const MODE_ID = `${NS}/point-picker-mode`;
const PENDING = new WeakMap<OBR, {
  resolve: (value: MapPointChoice) => void;
  reject: (error: Error) => void;
  sceneId: string;
  oldTool: string;
}>();
const INSTALLED = new WeakSet<OBR>();

/** One shared Owlbear toolbar mode can capture a clicked empty map coordinate. */
export async function registerMapPointPicker(obr: OBR): Promise<void> {
  if (INSTALLED.has(obr)) return;
  await obr.tool.create({
    id: TOOL_ID,
    icons: [{ icon: "/favicon.ico", label: "OwlbearSheet · Célpont kijelölése" }],
    defaultMode: MODE_ID,
  });
  await obr.tool.createMode({
    id: MODE_ID,
    icons: [{ icon: "/favicon.ico", label: "Térképi célpont" }],
    cursors: [{ cursor: "crosshair" }],
    preventDrag: {},
    onToolClick: (_context, event) => {
      const current = PENDING.get(obr);
      if (!current) return false;
      if (!Number.isFinite(event.pointerPosition.x) || !Number.isFinite(event.pointerPosition.y)) return false;
      // Do not accept clicks if the scene changed while the picker was active.
      void getSceneIdentity(obr).then(sceneId => {
        if (PENDING.get(obr) !== current) return;
        PENDING.delete(obr);
        if (sceneId !== current.sceneId) current.reject(new Error("A térkép megváltozott; válassz új célpontot."));
        else current.resolve({ sceneId: current.sceneId, position: { x: event.pointerPosition.x, y: event.pointerPosition.y } });
        void obr.tool.activateTool(current.oldTool).catch(() => undefined);
      }).catch(() => {
        if (PENDING.get(obr) !== current) return;
        PENDING.delete(obr);
        current.reject(new Error("A célpont térképe nem ellenőrizhető."));
      });
      return false;
    },
  });
  INSTALLED.add(obr);
}

/** Opens the shared picker. Only one map target request is active per client. */
export async function pickMapPoint(obr: OBR): Promise<MapPointChoice> {
  if (!await obr.scene.isReady()) throw new Error("Nincs aktív Owlbear Rodeo térkép.");
  await registerMapPointPicker(obr);
  if (PENDING.has(obr)) throw new Error("Már folyamatban van egy térképi célpontválasztás.");
  const [sceneId, oldTool] = await Promise.all([getSceneIdentity(obr), obr.tool.getActiveTool()]);
  if (!sceneId) throw new Error("Nincs aktív térkép.");
  return new Promise<MapPointChoice>((resolve, reject) => {
    PENDING.set(obr, { resolve, reject, sceneId, oldTool });
    void obr.tool.activateTool(TOOL_ID).catch(error => {
      PENDING.delete(obr);
      reject(error instanceof Error ? error : new Error("Nem sikerült bekapcsolni a térképi kijelölést."));
    });
  });
}

/** Explicit cancellation prevents pending requests after scene changes or unmounts. */
export function cancelMapPointPicker(obr: OBR): void {
  const request = PENDING.get(obr);
  if (!request) return;
  PENDING.delete(obr);
  request.reject(new Error("A térképi célpontválasztás megszakadt."));
  void obr.tool.activateTool(request.oldTool).catch(() => undefined);
}
