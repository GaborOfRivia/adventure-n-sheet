import { describe, expect, it } from "vitest";
import srdContent from "@/data/rules/srd-content.json";
import {
  ALL_CLASS_THEME_IDS,
  CLASS_THEMES,
  DEFAULT_CLASS_THEME,
  getClassTheme,
} from "./class-themes";

describe("class themes", () => {
  it("provides a dedicated theme for every SRD class", () => {
    const srdClassIds = srdContent.classes.map((c) => c.id);
    for (const id of srdClassIds) {
      expect(ALL_CLASS_THEME_IDS).toContain(id);
      const theme = getClassTheme(id);
      expect(theme.id).toBe(id);
      expect(theme.tagline.length).toBeGreaterThan(0);
      expect(theme.sidebarTitle.length).toBeGreaterThan(0);
    }
  });

  it("uses unique primary accent colors across all 12 classes", () => {
    const accents = ALL_CLASS_THEME_IDS.map((id) => CLASS_THEMES[id].accentHex.toLowerCase());
    expect(new Set(accents).size).toBe(ALL_CLASS_THEME_IDS.length);
  });

  it("falls back cleanly for unknown or missing class IDs", () => {
    expect(getClassTheme(undefined)).toEqual(DEFAULT_CLASS_THEME);
    expect(getClassTheme(null)).toEqual(DEFAULT_CLASS_THEME);
    expect(getClassTheme("custom-alchemist")).toEqual(DEFAULT_CLASS_THEME);
  });
});
