import { describe, expect, it } from "vitest";
import { createPortalRenderQuality } from "./portalRenderQuality";

function clock(quality: ReturnType<typeof createPortalRenderQuality>) {
  let time = 0;
  quality.observe(time);
  return {
    run(frameMs: number, count: number) {
      const changes: number[] = [];
      for (let i = 0; i < count; i++) {
        time += frameMs;
        const result = quality.observe(time);
        if (result !== undefined) changes.push(result);
      }
      return changes;
    },
  };
}

describe("Portal adaptive render resolution", () => {
  it("starts sharper on high-density phones without exceeding the native DPR", () => {
    expect(createPortalRenderQuality(3, true).ratio).toBe(1.5);
    expect(createPortalRenderQuality(1.25, true).ratio).toBe(1.25);
    expect(createPortalRenderQuality(1, false).ratio).toBe(1);
    expect(createPortalRenderQuality(NaN, true).ratio).toBe(1);
  });

  it("reduces resolution rapidly on sustained slow rendering, but keeps a floor", () => {
    const quality = createPortalRenderQuality(3, true);
    const frames = clock(quality);
    expect(frames.run(35, 40)).toEqual([1.3]);
    frames.run(35, 200);
    expect(quality.ratio).toBe(1);
  });

  it("increases resolution only after two fast windows and respects the mobile cap", () => {
    const quality = createPortalRenderQuality(3, true);
    const frames = clock(quality);
    expect(frames.run(16, 88)).toEqual([]);
    expect(frames.run(16, 88)).toEqual([1.7]);
    frames.run(16, 600);
    expect(quality.ratio).toBe(1.9);
  });

  it("does not oscillate when frame times are in the stable range", () => {
    const quality = createPortalRenderQuality(2, false);
    const frames = clock(quality);
    expect(frames.run(22, 400)).toEqual([]);
    expect(quality.ratio).toBe(1.65);
  });

  it("does not mistake background tab suspension for a slow scene", () => {
    const quality = createPortalRenderQuality(2, true);
    quality.observe(0);
    quality.observe(16);
    quality.observe(10000);
    quality.observe(10016);
    expect(quality.ratio).toBe(1.5);
  });

  it("normalizes sampling after resize or animation start", () => {
    const quality = createPortalRenderQuality(2, true);
    const frames = clock(quality);
    frames.run(16, 88);
    quality.reset();
    expect(frames.run(16, 88)).toEqual([]);
    expect(quality.ratio).toBe(1.5);
  });

  it("never supersamples a low-density display", () => {
    const quality = createPortalRenderQuality(0.9, true);
    const frames = clock(quality);
    frames.run(16, 800);
    frames.run(35, 400);
    expect(quality.ratio).toBe(0.9);
  });
});
