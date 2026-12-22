import { describe, expect, it } from "vitest";
import { resolveBattleMasterBaitAndSwitch, resolveBattleMasterCommandersStrike } from "@/lib/battle-master";

describe("Bait and Switch", () => {
  const input = {
    maneuverKnown: true, fighterLevel: 3, incapacitated: false,
    targetWilling: true, targetIncapacitated: false, targetWithinFiveFeet: true,
    movementAvailableFeet: 5, superiorityDiceAvailable: 4,
    superiorityDieResult: 6, superiorityDieSides: 8, acBonusRecipient: "self" as const,
  };
  it("resolves either recipient and the movement cost", () => {
    const expected = { acBonus: 6, acBonusRecipient: "self", expendsSuperiorityDie: true, movementRequiredFeet: 5, provokesOpportunityAttacks: false };
    expect(resolveBattleMasterBaitAndSwitch(input)).toEqual(expected);
    expect(resolveBattleMasterBaitAndSwitch({ ...input, acBonusRecipient: "other" })).toEqual({ ...expected, acBonusRecipient: "other" });
  });
  it.each([
    { fighterLevel: 2 }, { maneuverKnown: false }, { incapacitated: true },
    { targetWilling: false }, { targetIncapacitated: true }, { targetWithinFiveFeet: false },
    { movementAvailableFeet: 4 }, { superiorityDiceAvailable: 0 },
    { superiorityDieResult: 0 }, { superiorityDieResult: 9 },
  ])("rejects invalid input %j", (override) => {
    expect(resolveBattleMasterBaitAndSwitch({ ...input, ...override })).toBeNull();
  });
});

describe("Commander's Strike", () => {
  const input = {
    fighterLevel: 3, maneuverKnown: true, onOwnTurn: true, takingAttackAction: true,
    attackAvailableToReplace: true, companionWilling: true, companionCanSeeOrHear: true,
    companionReactionAvailable: true, superiorityDiceAvailable: 4,
    superiorityDieResult: 6, superiorityDieSides: 8,
  };
  it("replaces an attack and requires the companion's reaction", () => {
    expect(resolveBattleMasterCommandersStrike(input)).toEqual({
      companionUsesReaction: true, damageBonusOnHit: 6, expendsSuperiorityDie: true, replacesOneAttack: true,
    });
  });
  it.each([
    { fighterLevel: 2 }, { maneuverKnown: false }, { onOwnTurn: false },
    { takingAttackAction: false }, { attackAvailableToReplace: false },
    { companionWilling: false }, { companionCanSeeOrHear: false },
    { companionReactionAvailable: false }, { superiorityDiceAvailable: 0 },
    { superiorityDieResult: 0 }, { superiorityDieResult: 9 },
  ])("rejects invalid input %j", (override) => {
    expect(resolveBattleMasterCommandersStrike({ ...input, ...override })).toBeNull();
  });
});
