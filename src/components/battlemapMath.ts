export type MapMediaKind = "image" | "video";
export type Point = { x: number; y: number };
export type View = Point & { scale: number };
export type Dimensions = { width: number; height: number };
export type GridKind = "none" | "square" | "hex";
export type Grid = { kind: GridKind; size: number; opacity: number; x: number; y: number };
export const DEFAULT_GRID: Grid = { kind: "square", size: 70, opacity: .45, x: 0, y: 0 };
export const MAX_MAP_BYTES = 100 * 1024 * 1024;

const imageTypes = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const videoTypes = ["video/webm", "video/mp4"];
export function mediaKind(file: Pick<File,"name"|"type">): MapMediaKind | null {
  const type = file.type.toLowerCase();
  if (imageTypes.includes(type)) return "image";
  if (videoTypes.includes(type)) return "video";
  if (type !== "" && type !== "application/octet-stream") return null;
  if (/\.(png|jpe?g|webp|gif)$/i.test(file.name)) return "image";
  if (/\.(webm|mp4)$/i.test(file.name)) return "video";
  return null;
}
export function clampScale(scale: number) { return Math.min(8, Math.max(.02, scale)); }
export function zoomAt(view: View, factor: number, anchor: Point, destination = anchor): View {
  const scale = clampScale(view.scale * factor);
  const ratio = scale / view.scale;
  return { scale, x: destination.x - (anchor.x - view.x) * ratio, y: destination.y - (anchor.y - view.y) * ratio };
}
export function fitView(viewport: Dimensions, media: Dimensions): View {
  const scale = clampScale(Math.min(viewport.width / media.width, viewport.height / media.height, 1) * .94);
  return { scale, x: (viewport.width - media.width * scale) / 2, y: (viewport.height - media.height * scale) / 2 };
}
export function normalizeGrid(value: unknown): Grid {
  if (!value || typeof value !== "object") return DEFAULT_GRID;
  const g = value as Partial<Grid>;
  const number = (v: unknown, min: number, max: number, fallback: number) => typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
  return { kind: g.kind === "none" || g.kind === "hex" || g.kind === "square" ? g.kind : "square",
    size: number(g.size, 10, 300, 70), opacity: number(g.opacity, 0, 1, .45),
    x: number(g.x, -300, 300, 0), y: number(g.y, -300, 300, 0) };
}
