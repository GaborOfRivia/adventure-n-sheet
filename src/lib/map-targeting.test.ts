import { describe, expect, it, vi } from "vitest";
import type { OBR } from "./obr";
import { captureSelectedMapToken, tokenTopLeftForCenter, gridDistanceInFeet, onlyOneSelectedCharacter, readMapTargetDistance } from "./map-targeting";

const scale = { parsed: { multiplier: 5, unit: "ft" } };
const source = { id: "self", name: "Szerzetes", layer: "CHARACTER", type: "IMAGE", visible: true };
const enemy = { id: "enemy", name: "Goblin", layer: "CHARACTER", type: "IMAGE", visible: true };

function mapMock(selected: string[] | undefined = ["enemy"], distance = 1, rawScale = scale, measure = "CHEBYSHEV") {
  return {
    scene: {
      isReady: vi.fn().mockResolvedValue(true),
      items: {
        getItems: vi.fn().mockResolvedValue([source, enemy]),
        getItemBounds: vi.fn().mockImplementation(async ([id]: string[]) => ({ center: id === "self" ? { x: 0, y: 0 } : { x: 100, y: 0 } })),
      },
      grid: {
        getMeasurement: vi.fn().mockResolvedValue(measure),
        getDpi: vi.fn().mockResolvedValue(100),
        getScale: vi.fn().mockResolvedValue(rawScale),
        getDistance: vi.fn().mockResolvedValue(distance),
      },
    },
    player: { getSelection: vi.fn().mockResolvedValue(selected) },
  } as unknown as OBR;
}

describe("Owlbear map targeting", () => {
  it("recognizes a single visible CHARACTER image, not maps, hidden items, or multi-selection", () => {
    expect(onlyOneSelectedCharacter(["enemy"], [enemy])).toEqual({ id: "enemy", name: "Goblin" });
    expect(onlyOneSelectedCharacter(["enemy", "self"], [enemy, source])).toBeNull();
    expect(onlyOneSelectedCharacter(["enemy"], [{ ...enemy, layer: "PROP" }])).toBeNull();
    expect(onlyOneSelectedCharacter(["enemy"], [{ ...enemy, visible: false }])).toBeNull();
  });

  it("captures the current map selection, without requiring typed names", async () => {
    await expect(captureSelectedMapToken(mapMock())).resolves.toEqual({ id: "enemy", name: "Goblin" });
    await expect(captureSelectedMapToken(mapMock([]))).rejects.toThrow("pontosan egy");
  });

  it("explains invalid layer, visibility and item type during assignment", async () => {
    const mock = mapMock();
    vi.mocked(mock.scene.items.getItems).mockResolvedValue([{ ...enemy, layer: "PROP" }] as never);
    await expect(captureSelectedMapToken(mock)).rejects.toThrow("Karakterek rétegen");

    vi.mocked(mock.scene.items.getItems).mockResolvedValue([{ ...enemy, visible: false }] as never);
    await expect(captureSelectedMapToken(mock)).rejects.toThrow("rejtett");

    vi.mocked(mock.scene.items.getItems).mockResolvedValue([{ ...enemy, type: "SHAPE" }] as never);
    await expect(captureSelectedMapToken(mock)).rejects.toThrow("nem képtoken");
  });

  it("converts grid cells and Euclidean pixels to feet, including metres", () => {
    expect(gridDistanceInFeet(12, "CHEBYSHEV", 100, scale)).toBe(60);
    expect(gridDistanceInFeet(1200, "EUCLIDEAN", 100, scale)).toBe(60);
    expect(gridDistanceInFeet(2, "CHEBYSHEV", 100, { parsed: { multiplier: 1.5, unit: "m" } })).toBeCloseTo(9.84252);
    expect(gridDistanceInFeet(1, "CHEBYSHEV", 100, { parsed: { multiplier: 5, unit: "mi" } })).toBeNull();
    expect(gridDistanceInFeet(1, "CHEBYSHEV", 0, scale)).toBeNull();
  });

  it("resolves current positions from token bounds, not stale stored distances", async () => {
    const obr = mapMock(["enemy"], 12);
    const result = await readMapTargetDistance(obr, "self", "enemy");
    expect(result).toEqual({ source: { id: "self", name: "Szerzetes" }, target: { id: "enemy", name: "Goblin" }, distanceFeet: 60 });
    expect(obr.scene.items.getItemBounds).toHaveBeenCalledTimes(2);
  });

  it("rejects self-targeting and unsupported map scales", async () => {
    await expect(readMapTargetDistance(mapMock(), "self", "self")).rejects.toThrow("Külön");
    await expect(readMapTargetDistance(mapMock(undefined, 1, { parsed: { multiplier: 1, unit: "km" } }), "self", "enemy")).rejects.toThrow("léptéket");
  });
});

describe("Shadow Step position alignment", () => {
  it("moves token bounds center to marker center without assuming matching image origins", () => {
    expect(tokenTopLeftForCenter({ x: 10, y: 20 }, { x: 60, y: 70 }, { x: 300, y: 350 }))
      .toEqual({ x: 250, y: 300 });
  });
  it("rejects malformed grid coordinates", () => {
    expect(() => tokenTopLeftForCenter({ x: 0, y: 0 }, { x: 1, y: 1 }, { x: Number.NaN, y: 2 })).toThrow();
  });
});
