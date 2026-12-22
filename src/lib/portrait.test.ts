// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import { isPortrait, makePortrait, readPortrait, removePortrait, storePortrait } from "./portrait";

it("keeps a local thumbnail by id until removed", () => {
  const data = "data:image/jpeg;base64,/9j/AAAA";
  const id = storePortrait(data);
  expect(readPortrait(id)).toBe(data);
  removePortrait(id);
  expect(readPortrait(id)).toBeUndefined();
});

it("rejects remote, oversized and active image content", async () => {
  expect(isPortrait("https://example.com/image.jpg")).toBe(false);
  expect(isPortrait("data:image/svg+xml;base64,AAAA")).toBe(false);
  expect(isPortrait("data:image/jpeg;base64,/9j/" + "a".repeat(160001))).toBe(false);
  await expect(makePortrait(new File(["x"], "test.svg", { type: "image/svg+xml" }))).rejects.toThrow();
});

it("centres a landscape crop and releases the bitmap", async () => {
  const bitmap = { width: 900, height: 600, close: vi.fn() };
  const ctx = { drawImage: vi.fn(), fillRect: vi.fn() };
  vi.stubGlobal("createImageBitmap", async () => bitmap);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("jpeg");
  try {
    await makePortrait(new File(["x"], "test.jpg", { type: "image/jpeg" }));
    expect(ctx.drawImage).toHaveBeenCalledWith(bitmap,150,0,600,600,0,0,256,256);
    expect(bitmap.close).toHaveBeenCalledOnce();
  } finally {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  }
});
