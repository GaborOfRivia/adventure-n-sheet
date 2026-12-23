import type { OBR } from "./obr";

/** Generic Owlbear Rodeo map token selection; usable by spells and class features. */
export type MapToken = { id: string; name: string };
export type MapTargetDistance = {
  source: MapToken;
  target: MapToken;
  distanceFeet: number;
};

export function gridDistanceInFeet(
  measuredDistance: number,
  measurement: string,
  gridDpi: number,
  scale: { parsed: { multiplier: number; unit: string } },
): number | null {
  const { multiplier, unit } = scale.parsed;
  if (!Number.isFinite(measuredDistance) || measuredDistance < 0 ||
      !Number.isFinite(gridDpi) || gridDpi <= 0 ||
      !Number.isFinite(multiplier) || multiplier <= 0) return null;
  const unitFactor = /^(ft|foot|feet)$/i.test(unit) ? 1 :
    /^(m|meter|meters|metre|metres)$/i.test(unit) ? 3.280839895 : null;
  if (unitFactor === null) return null;
  // Owlbear's Euclidean measurement is pixel distance; other modes count grid cells.
  const cells = measurement === "EUCLIDEAN" ? measuredDistance / gridDpi : measuredDistance;
  return cells * multiplier * unitFactor;
}

export function onlyOneSelectedCharacter(selection: string[] | undefined, items: ReadonlyArray<{ id: string; name: string; layer: string; type: string; visible: boolean }>): MapToken | null {
  if (selection?.length !== 1) return null;
  const item = items.find((value) => value.id === selection[0]);
  if (!item || item.type !== "IMAGE" || item.layer !== "CHARACTER" || !item.visible) return null;
  return { id: item.id, name: item.name.trim() || "Névtelen token" };
}

/** The player selects a single CHARACTER token on the map, then clicks "Rögzítés". */
export async function captureSelectedMapToken(obr: OBR): Promise<MapToken> {
  if (!await obr.scene.isReady()) throw new Error("Nincs megnyitott Owlbear Rodeo térkép.");
  const selection = await obr.player.getSelection();
  if (selection?.length !== 1) throw new Error("Jelölj ki pontosan egy karaktertokent a térképen.");
  const items = await obr.scene.items.getItems(selection);
  const token = onlyOneSelectedCharacter(selection, items);
  if (token) return token;
  const item = items.find((value) => value.id === selection[0]);
  if (!item) throw new Error("A kijelölt token nem érhető el ezen a térképen.");
  if (item.type !== "IMAGE") throw new Error("A kijelölt elem nem képtoken. Kérlek, egy tokent válassz.");
  if (!item.visible) throw new Error("A kijelölt token rejtett. Tedd láthatóvá a hozzárendeléshez.");
  if (item.layer !== "CHARACTER") throw new Error("A kijelölt token nem a Karakterek rétegen van. Helyezd oda, majd rendeld hozzá.");
  throw new Error("A kijelölt token nem használható.");
}

/** Re-read both tokens and scene scale before authorizing a distance-dependent ability. */
export async function readMapTargetDistance(obr: OBR, sourceId: string, targetId: string): Promise<MapTargetDistance> {
  if (!await obr.scene.isReady()) throw new Error("A térkép már nem elérhető.");
  if (!sourceId || !targetId || sourceId === targetId) throw new Error("Külön saját és célponttokent jelölj ki.");
  const items = await obr.scene.items.getItems([sourceId, targetId]);
  const source = onlyOneSelectedCharacter([sourceId], items);
  const target = onlyOneSelectedCharacter([targetId], items);
  if (!source || !target) throw new Error("Az egyik token már nem található a térképen.");
  const [fromBounds, toBounds, measurement, dpi, scale] = await Promise.all([
    obr.scene.items.getItemBounds([sourceId]),
    obr.scene.items.getItemBounds([targetId]),
    obr.scene.grid.getMeasurement(),
    obr.scene.grid.getDpi(),
    obr.scene.grid.getScale(),
  ]);
  const measured = await obr.scene.grid.getDistance(fromBounds.center, toBounds.center);
  const distanceFeet = gridDistanceInFeet(measured, measurement, dpi, scale);
  if (distanceFeet === null) throw new Error("A térkép méretaránya nem váltható lábra. Állíts be láb vagy méter alapú léptéket.");
  return { source, target, distanceFeet };
}


/** Teleport near a chosen destination marker without placing a token on top of it. */
export function tokenTopLeftForCenter(
  sourcePosition: { x: number; y: number },
  sourceBoundsCenter: { x: number; y: number },
  desiredCenter: { x: number; y: number },
): { x: number; y: number } {
  if (![sourcePosition.x, sourcePosition.y, sourceBoundsCenter.x, sourceBoundsCenter.y, desiredCenter.x, desiredCenter.y].every(Number.isFinite)) {
    throw new Error("Érvénytelen térképi pozíció.");
  }
  return { x: sourcePosition.x + desiredCenter.x - sourceBoundsCenter.x, y: sourcePosition.y + desiredCenter.y - sourceBoundsCenter.y };
}

/** Measure a directly clicked scene point from the linked character token. */
export async function readMapPointDistance(obr: OBR, sourceId: string, point: { x: number; y: number }): Promise<number> {
  if (!await obr.scene.isReady()) throw new Error("A térkép már nem elérhető.");
  if (!sourceId || !Number.isFinite(point.x) || !Number.isFinite(point.y)) throw new Error("Érvénytelen térképi célpont.");
  const source = onlyOneSelectedCharacter([sourceId], await obr.scene.items.getItems([sourceId]));
  if (!source) throw new Error("A saját karaktertoken már nem található a térképen.");
  const [bounds, measurement, dpi, scale] = await Promise.all([
    obr.scene.items.getItemBounds([sourceId]), obr.scene.grid.getMeasurement(), obr.scene.grid.getDpi(), obr.scene.grid.getScale(),
  ]);
  const measured = await obr.scene.grid.getDistance(bounds.center, point);
  const feet = gridDistanceInFeet(measured, measurement, dpi, scale);
  if (feet === null) throw new Error("A térkép méretaránya nem váltható lábra.");
  return feet;
}
