import { findAmbientPath, type Cell, type Walkability } from "./ambientAdventurerPath";

export function chooseAmbientRoute(grid: Walkability, start: Cell, goals: readonly Cell[], random: () => number): Cell[] | null {
  const routes = goals.map(goal => findAmbientPath(grid, start, goal))
    .filter((route): route is Cell[] => route !== null && route.length > 1);
  if (!routes.length) return null;
  const value = random();
  const index = Number.isFinite(value) ? Math.min(routes.length - 1, Math.max(0, Math.floor(value * routes.length))) : 0;
  return routes[index];
}

export type AmbientMotion = Readonly<{ route: readonly Cell[]; distance: number }>;

export function advanceAmbientMotion(motion: AmbientMotion, seconds: number, cellsPerSecond: number): AmbientMotion {
  if (!Number.isFinite(seconds) || seconds < 0 || !Number.isFinite(cellsPerSecond) || cellsPerSecond < 0) return motion;
  return { ...motion, distance: Math.min(Math.max(0, motion.route.length - 1), motion.distance + seconds * cellsPerSecond) };
}

export function ambientPosition(motion: AmbientMotion): Cell | null {
  if (!motion.route.length) return null;
  const d = Math.max(0, Math.min(motion.distance, motion.route.length - 1));
  const i = Math.floor(d);
  const a = motion.route[i], b = motion.route[i + 1] ?? a;
  return { x: a.x + (b.x - a.x) * (d - i), y: a.y + (b.y - a.y) * (d - i) };
}
