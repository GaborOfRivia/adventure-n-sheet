import {describe,it,expect} from "vitest";
import {ROOM_THEMES,roomTheme,canChangeRoomTheme,DEFAULT_ROOM_THEME} from "./roomThemes";
describe("room theme packages",()=>{
  it("defines five unique valid cosmetic packages",()=>{
    expect(ROOM_THEMES).toHaveLength(5);
    expect(new Set(ROOM_THEMES.map(t=>t.id)).size).toBe(5);
    for(const t of ROOM_THEMES){
      expect(t.name).toBeTruthy();expect(t.description).toBeTruthy();
      for(const color of [t.accent,t.table.frameColor,t.light.main.color,t.light.ambient.color])expect(color).toMatch(/^#[0-9a-f]{6}$/i);
      expect(t.light.main.direction.every(Number.isFinite)).toBe(true);
      expect(t.light.main.intensity).toBeGreaterThan(0);
      expect(t.light.ambient.intensity).toBeGreaterThanOrEqual(0);
      expect(t.sound.volume).toBeGreaterThanOrEqual(0);expect(t.sound.volume).toBeLessThanOrEqual(1);
      expect(t.environment.model).toBeNull();expect(t.table.model).toBeNull();expect(t.sound.asset).toBeNull();
    }
  });
  it("falls back safely and rejects non-DM or unknown selections",()=>{
    expect(roomTheme("unknown")).toBe(DEFAULT_ROOM_THEME);
    expect(canChangeRoomTheme("dm","cell")).toBe(true);
    for(const role of ["player",null,undefined])expect(canChangeRoomTheme(role,"cell")).toBe(false);
    expect(canChangeRoomTheme("dm","unknown")).toBe(false);
  });
});
