import { describe, expect, it } from "vitest";
import {
  battleMasterRelentlessAvailable,
  battleMasterRelentlessDieSides,
} from "./battle-master";

describe("Battle Master Relentless · PHB 2024", () => {
  it("is available once per turn from Fighter level 15", () => {
    expect(battleMasterRelentlessAvailable(14, "battle-master", false)).toBe(false);
    expect(battleMasterRelentlessAvailable(15, "battle-master", false)).toBe(true);
    expect(battleMasterRelentlessAvailable(20, "battle-master", false)).toBe(true);
  });

  it("is unavailable to other subclasses and after use in the current turn", () => {
    expect(battleMasterRelentlessAvailable(20, "champion", false)).toBe(false);
    expect(battleMasterRelentlessAvailable(20, "battle-master", true)).toBe(false);
  });

  it("uses a d8 as the replacement die without changing the Superiority Die progression", () => {
    expect(battleMasterRelentlessDieSides(15, "battle-master", false)).toBe(8);
    expect(battleMasterRelentlessDieSides(18, "battle-master", false)).toBe(8);
    expect(battleMasterRelentlessDieSides(15, "battle-master", true)).toBeNull();
    expect(battleMasterRelentlessDieSides(14, "battle-master", false)).toBeNull();
  });
});
