/**
 * Resolution controller for the portal's continuous WebGL scene.
 * A slow window steps down quickly; two fast windows are required to step up.
 * Never supersample beyond the device pixel ratio or the configured cap.
 */
const WINDOW_MS = 1400;
const SLOW_FRAME_MS = 26;
const FAST_FRAME_MS = 19;
const STEP = 0.2;
const round = (value: number) => Math.round(value * 100) / 100;

export function createPortalRenderQuality(devicePixelRatio: number, coarsePointer: boolean) {
  const nativeRatio = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  const maxRatio = Math.min(nativeRatio, coarsePointer ? 1.9 : 2);
  const minRatio = Math.min(1, maxRatio);
  let ratio = Math.min(maxRatio, coarsePointer ? 1.5 : 1.65);
  let previous: number | undefined;
  let frames = 0;
  let elapsed = 0;
  let fastWindows = 0;
  function reset() {
    previous = undefined;
    frames = 0;
    elapsed = 0;
    fastWindows = 0;
  }
  function observe(timestamp: number): number | undefined {
    if (!Number.isFinite(timestamp)) {
      reset();
      return;
    }
    const last = previous;
    previous = timestamp;
    if (last === undefined) return;
    const delta = timestamp - last;
    // Ignore tab suspension, debugger pauses, and non-monotonic timestamps.
    if (delta <= 0 || delta > 250) {
      reset();
      previous = timestamp;
      return;
    }
    frames++;
    elapsed += delta;
    if (elapsed < WINDOW_MS) return;
    const average = elapsed / frames;
    elapsed = 0;
    frames = 0;
    let next = ratio;
    if (average > SLOW_FRAME_MS) {
      next = Math.max(minRatio, round(ratio - STEP));
      fastWindows = 0;
    } else if (average < FAST_FRAME_MS) {
      fastWindows++;
      if (fastWindows >= 2) {
        next = Math.min(maxRatio, round(ratio + STEP));
        fastWindows = 0;
      }
    } else {
      fastWindows = 0;
    }
    if (next === ratio) return;
    ratio = next;
    return ratio;
  }
  return {
    get ratio() { return ratio; },
    minRatio,
    maxRatio,
    observe,
    reset,
  };
}
