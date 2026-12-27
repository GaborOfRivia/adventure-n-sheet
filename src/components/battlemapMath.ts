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
export function clampScale(scale: number) { return Math.min(8, Math.max(.00001, scale)); }
export function zoomAt(view: View, factor: number, anchor: Point, destination = anchor, minScale=.02): View {
  const scale = Math.max(minScale,clampScale(view.scale * factor));
  const ratio = scale / view.scale;
  return { scale, x: destination.x - (anchor.x - view.x) * ratio, y: destination.y - (anchor.y - view.y) * ratio };
}
export function fitView(viewport: Dimensions, media: Dimensions): View {
  const scale = viewport.width>0&&viewport.height>0?clampScale(Math.min(viewport.width / media.width, viewport.height / media.height, 1) * .94):.02;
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

export type MapCamera = { mode: "top" | "tilted"; tilt: number; yaw: number };
export const DEFAULT_CAMERA: MapCamera = { mode: "top", tilt: 48, yaw: 0 };
export function normalizeCamera(value: unknown): MapCamera {
  if (!value || typeof value !== "object") return {...DEFAULT_CAMERA};
  const c = value as Partial<MapCamera>;
  const bounded = (v: unknown, min: number, max: number, fallback: number) =>
    typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
  return { mode: c.mode === "tilted" ? "tilted" : "top",
    tilt: bounded(c.tilt, 20, 70, 48), yaw: bounded(c.yaw, -180, 180, 0) };
}
const perspectiveDistance = (media: Dimensions) => Math.max(media.width, media.height) * 2;
export function planeTransform(camera: MapCamera, media: Dimensions | null): string {
  if (camera.mode !== "tilted" || !media) return "none";
  // A planar homography preserves the exact projected x/y coordinates without
  // sending the large source image through a tilted 3D depth plane.
  const yaw = camera.yaw * Math.PI / 180, tilt = camera.tilt * Math.PI / 180;
  const c = Math.cos(yaw), s = Math.sin(yaw), t = Math.cos(tilt);
  const k = Math.sin(tilt) / perspectiveDistance(media);
  return `matrix3d(${[c,s*t,0,-s*k,-s,c*t,0,-c*k,0,0,1,0,0,0,0,1].join(",")})`;
}
// Match CSS perspective/rotateX/rotateZ (rightmost transform first).
export function projectMapPoint(point: Point, media: Dimensions, camera: MapCamera): Point {
  if (camera.mode === "top") return point;
  const yaw = camera.yaw * Math.PI / 180, tilt = camera.tilt * Math.PI / 180;
  const x = point.x - media.width / 2, y = point.y - media.height / 2;
  const rx = x * Math.cos(yaw) - y * Math.sin(yaw);
  const ry = x * Math.sin(yaw) + y * Math.cos(yaw);
  const d = perspectiveDistance(media), factor = d / (d - ry * Math.sin(tilt));
  return {x: media.width / 2 + rx * factor, y: media.height / 2 + ry * Math.cos(tilt) * factor};
}
export function fitCameraView(viewport: Dimensions, media: Dimensions, camera: MapCamera): View {
  if (camera.mode === "top") return fitView(viewport, media);
  const points = [{x:0,y:0},{x:media.width,y:0},{x:0,y:media.height},{x:media.width,y:media.height}]
    .map(point => projectMapPoint(point, media, camera));
  const minX = Math.min(...points.map(p=>p.x)), maxX = Math.max(...points.map(p=>p.x));
  const minY = Math.min(...points.map(p=>p.y)), maxY = Math.max(...points.map(p=>p.y));
  const scale = viewport.width>0&&viewport.height>0?clampScale(Math.min(viewport.width/(maxX-minX),viewport.height/(maxY-minY),1)*.94):.02;
  return {scale, x: viewport.width/2-(minX+maxX)/2*scale, y: viewport.height/2-(minY+maxY)/2*scale};
}

// Use a bounded CSS fallback surface, but leave the game in original image coordinates.
export function mapDisplaySize(media: Dimensions) {
  const ratio = Math.min(1, 2048 / Math.max(media.width, media.height));
  return {width:media.width*ratio,height:media.height*ratio,ratio};
}
export function orbitCamera(camera: MapCamera, delta: Point): MapCamera {
  return normalizeCamera({...camera,yaw:((camera.yaw+delta.x*.5+540)%360+360)%360-180,tilt:camera.tilt+delta.y*.25});
}
