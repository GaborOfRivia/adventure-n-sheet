import { describe, expect, it } from "vitest";
import { advanceSpellDuration, remainingSpellDurationLabel, spellDurationSeconds } from "./spell-duration";

describe("spell duration tracking", () => {
  it("parses supported Hungarian durations", () => {
    expect(spellDurationSeconds("Összpontosítás, legfeljebb 1 perc")).toBe(60);
    expect(spellDurationSeconds("Összpontosítás, legfeljebb 10 perc")).toBe(600);
    expect(spellDurationSeconds("Összpontosítás, legfeljebb 1 óra")).toBe(3600);
    expect(spellDurationSeconds("Összpontosítás, legfeljebb 8 óra")).toBe(28800);
    expect(spellDurationSeconds("Összpontosítás, legfeljebb 1 nap")).toBe(86400);
  });
  it("does not invent a countdown for unsupported or open-ended durations", () => {
    expect(spellDurationSeconds(undefined)).toBeUndefined();
    expect(spellDurationSeconds("Amíg meg nem szüntetik")).toBeUndefined();
  });
  it("advances duration in rounds or minutes without going below zero", () => {
    expect(advanceSpellDuration(60, 6)).toBe(54);
    expect(advanceSpellDuration(600, 60)).toBe(540);
    expect(advanceSpellDuration(6, 60)).toBe(0);
  });
  it("shows rounds for the final minute and minutes for longer durations", () => {
    expect(remainingSpellDurationLabel(54)).toBe("9 kör van hátra");
    expect(remainingSpellDurationLabel(600)).toBe("10 perc van hátra");
  });
});
