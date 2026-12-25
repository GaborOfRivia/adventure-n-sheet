import type { Cell, Walkability } from "./ambientAdventurerPath";

export type Terrain = "ground" | "bridge" | "water" | "wall" | "tree" | "void";
export type TerrainGrid = readonly (readonly Terrain[])[];

export function sceneWalkability(terrain: TerrainGrid): Walkability {
  return terrain.map(row => row.map(cell => cell === "ground" || cell === "bridge"));
}

// Scene coordinates are normalized to the original image, not the viewport.
export function sceneCell(x: number, y: number, width: number, height: number): Cell | null {
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width <= 0 || height <= 0 ||
      !Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x >= 1 || y < 0 || y >= 1) return null;
  return { x: Math.floor(x * width), y: Math.floor(y * height) };
}
