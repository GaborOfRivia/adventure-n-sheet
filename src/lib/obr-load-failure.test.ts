// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { getOBR } from "./obr";

vi.mock("@owlbear-rodeo/sdk", () => {
  throw new TypeError("Class extends value undefined is not a constructor or null");
});

describe("Owlbear SDK startup failure", () => {
  afterEach(() => vi.restoreAllMocks());

  it("resolves to standalone mode instead of rejecting the shared connection", async () => {
    const report = vi.spyOn(console, "error").mockImplementation(() => {});
    const first = getOBR();
    const second = getOBR();
    expect(second).toBe(first);
    await expect(first).resolves.toBeNull();
    await expect(second).resolves.toBeNull();
    expect(report).toHaveBeenCalledTimes(1);
  });
});
