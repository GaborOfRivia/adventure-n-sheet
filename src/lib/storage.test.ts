import { beforeEach, describe, expect, it } from "vitest";
import { SRD_CONTENT } from "./rules";
import { loadContentPacks, saveContentPacks } from "./storage";
import type { ContentPack } from "@/types/rules";

describe("content pack storage", () => {
  beforeEach(() => {
    const values = new Map<string, string>();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value),
        removeItem: (key: string) => values.delete(key),
      },
    });
  });

  it("persists schema-valid packs and reloads them as serializable data", () => {
    expect(saveContentPacks([SRD_CONTENT])).toBe(true);
    expect(loadContentPacks()).toEqual({ packs: [SRD_CONTENT], errors: [] });
  });

  it("refuses to persist packs that do not match the shared schema", () => {
    const invalid = { ...SRD_CONTENT, schemaVersion: 2 } as unknown as ContentPack;

    expect(saveContentPacks([invalid])).toBe(false);
    expect(loadContentPacks()).toEqual({ packs: [], errors: [] });
  });
});
