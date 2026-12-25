export type Activity = "walking" | "exploring" | "resting" | "choosing";
export type Behavior = Readonly<{ activity: Activity; remaining: number }>;
export const initialBehavior: Behavior = { activity: "choosing", remaining: 0 };
export function updateBehavior(state: Behavior, seconds: number, arrived: boolean, routeReady: boolean, random: number): Behavior {
  if (!Number.isFinite(seconds) || seconds < 0) return state;
  const r = Number.isFinite(random) ? Math.max(0, Math.min(1, random)) : 0.5;
  switch (state.activity) {
    case "choosing": return routeReady ? { activity: "walking", remaining: 0 } : state;
    case "walking": return arrived ? { activity: "exploring", remaining: 3 + r * 5 } : state;
    case "exploring": return seconds >= state.remaining
      ? (r < 0.35 ? { activity: "resting", remaining: 4 + r * 8 } : initialBehavior)
      : { ...state, remaining: state.remaining - seconds };
    case "resting": return seconds >= state.remaining ? initialBehavior : { ...state, remaining: state.remaining - seconds };
  }
}
export function partyIsMoving(state: Behavior): boolean {
  return state.activity === "walking";
}
