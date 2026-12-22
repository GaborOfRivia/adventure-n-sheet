import { describe, expect, it } from "vitest";
import {
  BATTLE_MASTER_RALLY_RANGE_FEET,
  battleMasterManeuverCount,
  battleMasterSaveDc,
  battleMasterSuperiorityDiceCount,
  battleMasterSuperiorityDieSides,
  resolveBattleMasterAmbush,
  resolveBattleMasterBaitAndSwitch,
  resolveBattleMasterCommandersStrike,
  resolveBattleMasterCommandingPresence,
  resolveBattleMasterDisarmingAttack,
  resolveBattleMasterDistractingStrike,
  battleMasterDistractingStrikeGrantsAdvantage,
  resolveBattleMasterEvasiveFootwork,
  resolveBattleMasterFeintingAttack,
  battleMasterFeintingAttackApplies,
  resolveBattleMasterGoadingAttack,
  battleMasterGoadingAttackAppliesDisadvantage,
  resolveBattleMasterLungingAttack,
  resolveBattleMasterManeuveringAttack,
  resolveBattleMasterMenacingAttack,
  resolveBattleMasterParry,
  resolveBattleMasterPrecisionAttack,
  resolveBattleMasterPushingAttack,
  resolveBattleMasterRally,
  resolveBattleMasterRiposte,
  resolveBattleMasterSweepingAttack,
  resolveBattleMasterTacticalAssessment,
  resolveBattleMasterTripAttack,
  battleMasterTripAttackKnocksProne,
  battleMasterMenacingAttackAppliesFrightened,
} from "@/lib/battle-master";

describe("PHB 2024 Battle Master progression", () => {
  it("uses the 30-foot Rally range from the user-provided PHB text", () => {
    expect(BATTLE_MASTER_RALLY_RANGE_FEET).toBe(30);
  });
  it("learns three maneuvers at level 3 and two more at levels 7, 10, and 15", () => {
    expect([2, 3, 6, 7, 9, 10, 14, 15, 20].map(battleMasterManeuverCount))
      .toEqual([0, 3, 3, 5, 5, 7, 7, 9, 9]);
  });

  it("gains four, five, then six Superiority Dice", () => {
    expect([2, 3, 6, 7, 14, 15, 20].map(battleMasterSuperiorityDiceCount))
      .toEqual([0, 4, 4, 5, 5, 6, 6]);
  });

  it("increases the Superiority Die from d8 to d10 at level 10 and d12 at level 18", () => {
    expect([2, 3, 9, 10, 17, 18, 20].map(battleMasterSuperiorityDieSides))
      .toEqual([0, 8, 8, 10, 10, 12, 12]);
  });

  it("calculates the maneuver save DC using the chosen Strength or Dexterity modifier", () => {
    expect(battleMasterSaveDc(3, 2, 4, 1, "str")).toBe(14);
    expect(battleMasterSaveDc(3, 2, 4, 1, "dex")).toBe(11);
    expect(battleMasterSaveDc(2, 2, 4, 1, "str")).toBeNull();
  });
});


describe("Battle Master Ambush", () => {
  const base = {
    maneuverKnown: true,
    incapacitated: false,
    superiorityDiceAvailable: 2,
    superiorityDieResult: 6,
    superiorityDieSides: 8,
  };

  it("adds the Superiority Die to a Dexterity (Stealth) check", () => {
    expect(resolveBattleMasterAmbush({ ...base, rollType: "stealth-check" }))
      .toEqual({ bonus: 6, expendsSuperiorityDie: true });
  });

  it("adds the Superiority Die to an Initiative roll", () => {
    expect(resolveBattleMasterAmbush({ ...base, rollType: "initiative" }))
      .toEqual({ bonus: 6, expendsSuperiorityDie: true });
  });

  it("does not apply to other roll types", () => {
    expect(resolveBattleMasterAmbush({ ...base, rollType: "other" })).toBeNull();
  });

  it("cannot be used while Incapacitated", () => {
    expect(resolveBattleMasterAmbush({ ...base, rollType: "initiative", incapacitated: true })).toBeNull();
  });

  it("requires the maneuver to be known and an available Superiority Die", () => {
    expect(resolveBattleMasterAmbush({ ...base, rollType: "initiative", maneuverKnown: false })).toBeNull();
    expect(resolveBattleMasterAmbush({ ...base, rollType: "initiative", superiorityDiceAvailable: 0 })).toBeNull();
  });

  it("rejects a die result outside the character's Superiority Die", () => {
    expect(resolveBattleMasterAmbush({ ...base, rollType: "initiative", superiorityDieResult: 9 })).toBeNull();
    expect(resolveBattleMasterAmbush({ ...base, rollType: "initiative", superiorityDieResult: 0 })).toBeNull();
  });
});


describe("Battle Master Bait and Switch", () => {
  const base = {
    maneuverKnown: true,
    fighterLevel: 3,
    incapacitated: false,
    targetWilling: true,
    targetIncapacitated: false,
    targetWithinFiveFeet: true,
    movementAvailableFeet: 5,
    superiorityDiceAvailable: 1,
    superiorityDieResult: 7,
    superiorityDieSides: 8,
    acBonusRecipient: "self" as const,
  };

  it("swaps with an eligible creature and grants the chosen creature the die result as AC", () => {
    expect(resolveBattleMasterBaitAndSwitch(base)).toEqual({
      acBonus: 7, acBonusRecipient: "self", expendsSuperiorityDie: true,
      movementRequiredFeet: 5, provokesOpportunityAttacks: false,
    });
    expect(resolveBattleMasterBaitAndSwitch({ ...base, acBonusRecipient: "other" })?.acBonusRecipient).toBe("other");
  });

  it.each([
    { fighterLevel: 2 }, { maneuverKnown: false }, { incapacitated: true },
    { targetWilling: false }, { targetIncapacitated: true }, { targetWithinFiveFeet: false },
    { movementAvailableFeet: 4 }, { superiorityDiceAvailable: 0 },
    { superiorityDieResult: 9 }, { superiorityDieResult: 0 },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterBaitAndSwitch({ ...base, ...overrides })).toBeNull();
  });
});


describe("Battle Master Commander's Strike", () => {
  const base = {
    fighterLevel: 3,
    maneuverKnown: true,
    onOwnTurn: true,
    takingAttackAction: true,
    attackAvailableToReplace: true,
    companionWilling: true,
    companionCanSeeOrHear: true,
    companionReactionAvailable: true,
    superiorityDiceAvailable: 1,
    superiorityDieResult: 6,
    superiorityDieSides: 8,
  };

  it("replaces one attack and lets the companion use a Reaction, adding the die to damage on a hit", () => {
    expect(resolveBattleMasterCommandersStrike(base)).toEqual({
      companionUsesReaction: true,
      damageBonusOnHit: 6,
      expendsSuperiorityDie: true,
      replacesOneAttack: true,
    });
  });

  it.each([
    { fighterLevel: 2 }, { maneuverKnown: false }, { onOwnTurn: false },
    { takingAttackAction: false }, { attackAvailableToReplace: false },
    { companionWilling: false }, { companionCanSeeOrHear: false },
    { companionReactionAvailable: false }, { superiorityDiceAvailable: 0 },
    { superiorityDieResult: 9 }, { superiorityDieResult: 0 },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterCommandersStrike({ ...base, ...overrides })).toBeNull();
  });
});


describe("Battle Master Commanding Presence", () => {
  const base = {
    fighterLevel: 3,
    maneuverKnown: true,
    check: "intimidation" as const,
    superiorityDiceAvailable: 1,
    superiorityDieResult: 5,
    superiorityDieSides: 8,
  };

  it.each(["intimidation", "performance", "persuasion"] as const)(
    "adds the Superiority Die to a Charisma (%s) check",
    (check) => {
      expect(resolveBattleMasterCommandingPresence({ ...base, check }))
        .toEqual({ bonus: 5, expendsSuperiorityDie: true });
    },
  );

  it.each([
    { fighterLevel: 2 },
    { maneuverKnown: false },
    { check: "insight" as never },
    { superiorityDiceAvailable: 0 },
    { superiorityDieResult: 9 },
    { superiorityDieResult: 0 },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterCommandingPresence({ ...base, ...overrides })).toBeNull();
  });
});


describe("Battle Master Disarming Attack", () => {
  const base = {
    fighterLevel: 3,
    maneuverKnown: true,
    attackRollHit: true,
    superiorityDiceAvailable: 1,
    superiorityDieResult: 6,
    superiorityDieSides: 8,
  };

  it("adds the Superiority Die to damage and calls for a Strength save", () => {
    expect(resolveBattleMasterDisarmingAttack(base)).toEqual({
      damageBonus: 6,
      targetMustMakeStrengthSave: true,
      droppedObjectLandsInTargetSpace: true,
      expendsSuperiorityDie: true,
    });
  });

  it.each([
    { fighterLevel: 2 },
    { maneuverKnown: false },
    { attackRollHit: false },
    { superiorityDiceAvailable: 0 },
    { superiorityDieResult: 9 },
    { superiorityDieResult: 0 },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterDisarmingAttack({ ...base, ...overrides })).toBeNull();
  });
});


describe("Battle Master Distracting Strike", () => {
  const base = {
    fighterLevel: 3,
    maneuverKnown: true,
    attackRollHit: true,
    superiorityDiceAvailable: 1,
    superiorityDieResult: 6,
    superiorityDieSides: 8,
  };

  it("adds the Superiority Die to damage and grants advantage to another attacker's next attack", () => {
    expect(resolveBattleMasterDistractingStrike(base)).toEqual({
      damageBonus: 6,
      grantsAdvantageToNextAttackByAnotherAttacker: true,
      advantageExpiresAt: "start-of-your-next-turn",
      expendsSuperiorityDie: true,
    });
  });

  it("grants advantage only to another attacker before the start of your next turn", () => {
    expect(battleMasterDistractingStrikeGrantsAdvantage({
      effectActive: true, attackerIsYou: false, beforeStartOfYourNextTurn: true,
    })).toBe(true);
    expect(battleMasterDistractingStrikeGrantsAdvantage({
      effectActive: true, attackerIsYou: true, beforeStartOfYourNextTurn: true,
    })).toBe(false);
    expect(battleMasterDistractingStrikeGrantsAdvantage({
      effectActive: true, attackerIsYou: false, beforeStartOfYourNextTurn: false,
    })).toBe(false);
    expect(battleMasterDistractingStrikeGrantsAdvantage({
      effectActive: false, attackerIsYou: false, beforeStartOfYourNextTurn: true,
    })).toBe(false);
  });

  it.each([
    { fighterLevel: 2 },
    { maneuverKnown: false },
    { attackRollHit: false },
    { superiorityDiceAvailable: 0 },
    { superiorityDieResult: 9 },
    { superiorityDieResult: 0 },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterDistractingStrike({ ...base, ...overrides })).toBeNull();
  });
});


describe("Battle Master Evasive Footwork", () => {
  const base = {
    fighterLevel: 3,
    maneuverKnown: true,
    bonusActionAvailable: true,
    superiorityDiceAvailable: 1,
    superiorityDieResult: 5,
    superiorityDieSides: 8,
  };

  it("uses a Bonus Action to Disengage and adds the die to AC until the next turn", () => {
    expect(resolveBattleMasterEvasiveFootwork(base)).toEqual({
      acBonus: 5,
      expendsSuperiorityDie: true,
      takesDisengageAction: true,
      acBonusExpiresAt: "start-of-your-next-turn",
    });
  });

  it.each([
    { fighterLevel: 2 },
    { maneuverKnown: false },
    { bonusActionAvailable: false },
    { superiorityDiceAvailable: 0 },
    { superiorityDieResult: 9 },
    { superiorityDieResult: 0 },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterEvasiveFootwork({ ...base, ...overrides })).toBeNull();
  });
});


describe("Battle Master Feinting Attack", () => {
  const base = {
    fighterLevel: 3,
    maneuverKnown: true,
    bonusActionAvailable: true,
    targetId: "target-1",
    targetWithinFiveFeet: true,
    superiorityDiceAvailable: 1,
    superiorityDieResult: 6,
    superiorityDieSides: 8,
  };

  it("grants Advantage against the chosen target and adds the die to damage on a hit", () => {
    expect(resolveBattleMasterFeintingAttack(base)).toEqual({
      attackAdvantage: true,
      damageBonusIfHit: 6,
      expendsSuperiorityDie: true,
      targetId: "target-1",
      expires: "end-of-current-turn",
    });
  });

  it("applies only to the next attack against the chosen target before turn end", () => {
    const eligible = {
      effectActive: true, alreadyConsumed: false, attackTargetId: "target-1",
      feintedTargetId: "target-1", beforeEndOfCurrentTurn: true,
    };
    expect(battleMasterFeintingAttackApplies(eligible)).toBe(true);
    expect(battleMasterFeintingAttackApplies({ ...eligible, alreadyConsumed: true })).toBe(false);
    expect(battleMasterFeintingAttackApplies({ ...eligible, attackTargetId: "target-2" })).toBe(false);
    expect(battleMasterFeintingAttackApplies({ ...eligible, beforeEndOfCurrentTurn: false })).toBe(false);
  });

  it.each([
    { fighterLevel: 2 }, { maneuverKnown: false }, { bonusActionAvailable: false },
    { targetId: "" }, { targetWithinFiveFeet: false }, { superiorityDiceAvailable: 0 },
    { superiorityDieResult: 9 }, { superiorityDieResult: 0 },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterFeintingAttack({ ...base, ...overrides })).toBeNull();
  });
});


describe("Battle Master Goading Attack", () => {
  const base = {
    fighterLevel: 3,
    maneuverKnown: true,
    attackRollHit: true,
    superiorityDiceAvailable: 1,
    superiorityDieResult: 6,
    superiorityDieSides: 8,
    maneuverSaveDc: 14,
  };

  it("adds the Superiority Die to damage and requires a Wisdom save", () => {
    expect(resolveBattleMasterGoadingAttack(base)).toEqual({
      damageBonus: 6,
      wisdomSaveRequired: true,
      wisdomSaveDc: 14,
      expendsSuperiorityDie: true,
    });
  });

  it("imposes Disadvantage only against targets other than the Battle Master until turn end", () => {
    const eligible = {
      effectActive: true, wisdomSaveFailed: true, attackerTargetId: "ally",
      battleMasterId: "fighter", beforeEndOfBattleMastersNextTurn: true,
    };
    expect(battleMasterGoadingAttackAppliesDisadvantage(eligible)).toBe(true);
    expect(battleMasterGoadingAttackAppliesDisadvantage({ ...eligible, attackerTargetId: "fighter" })).toBe(false);
    expect(battleMasterGoadingAttackAppliesDisadvantage({ ...eligible, wisdomSaveFailed: false })).toBe(false);
    expect(battleMasterGoadingAttackAppliesDisadvantage({ ...eligible, beforeEndOfBattleMastersNextTurn: false })).toBe(false);
    expect(battleMasterGoadingAttackAppliesDisadvantage({ ...eligible, effectActive: false })).toBe(false);
  });

  it.each([
    { fighterLevel: 2 }, { maneuverKnown: false }, { attackRollHit: false },
    { superiorityDiceAvailable: 0 }, { superiorityDieResult: 9 },
    { superiorityDieResult: 0 }, { maneuverSaveDc: 0 },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterGoadingAttack({ ...base, ...overrides })).toBeNull();
  });
});


describe("Battle Master Lunging Attack", () => {
  const base = {
    fighterLevel: 3,
    maneuverKnown: true,
    bonusActionAvailable: true,
    attackIsPartOfAttackAction: true,
    attackIsMelee: true,
    attackHit: true,
    movedAtLeastFiveFeetStraightImmediatelyBeforeHit: true,
    superiorityDiceAvailable: 1,
    superiorityDieResult: 6,
    superiorityDieSides: 8,
  };

  it("uses a Bonus Action for Dash and adds the Superiority Die to a qualifying melee hit", () => {
    expect(resolveBattleMasterLungingAttack(base)).toEqual({
      damageBonus: 6,
      expendsSuperiorityDie: true,
      takesBonusActionDash: true,
    });
  });

  it.each([
    { fighterLevel: 2 },
    { maneuverKnown: false },
    { bonusActionAvailable: false },
    { attackIsPartOfAttackAction: false },
    { attackIsMelee: false },
    { attackHit: false },
    { movedAtLeastFiveFeetStraightImmediatelyBeforeHit: false },
    { superiorityDiceAvailable: 0 },
    { superiorityDieResult: 9 },
    { superiorityDieResult: 0 },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterLungingAttack({ ...base, ...overrides })).toBeNull();
  });
});


describe("Battle Master Maneuvering Attack", () => {
  const base = {
    fighterLevel: 3,
    maneuverKnown: true,
    attackHit: true,
    allyWilling: true,
    allyCanSeeOrHear: true,
    allyReactionAvailable: true,
    allySpeedFeet: 30,
    superiorityDiceAvailable: 1,
    superiorityDieResult: 6,
    superiorityDieSides: 8,
  };

  it("adds the die to damage and lets a willing ally use a Reaction to move up to half Speed", () => {
    expect(resolveBattleMasterManeuveringAttack(base)).toEqual({
      damageBonus: 6,
      allyUsesReaction: true,
      allyMovementMaxFeet: 15,
      doesNotProvokeOpportunityAttacksFromTarget: true,
      expendsSuperiorityDie: true,
    });
  });

  it("calculates half of the ally's actual Speed", () => {
    expect(resolveBattleMasterManeuveringAttack({ ...base, allySpeedFeet: 25 })?.allyMovementMaxFeet).toBe(12.5);
  });

  it.each([
    { fighterLevel: 2 }, { maneuverKnown: false }, { attackHit: false },
    { allyWilling: false }, { allyCanSeeOrHear: false },
    { allyReactionAvailable: false }, { allySpeedFeet: -1 },
    { superiorityDiceAvailable: 0 }, { superiorityDieResult: 9 },
    { superiorityDieResult: 0 },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterManeuveringAttack({ ...base, ...overrides })).toBeNull();
  });
});


describe("Battle Master Menacing Attack", () => {
  const base = {
    fighterLevel: 3,
    maneuverKnown: true,
    attackRollHit: true,
    superiorityDiceAvailable: 1,
    superiorityDieResult: 6,
    superiorityDieSides: 8,
    maneuverSaveDc: 14,
  };

  it("adds the Superiority Die to damage and requires a Wisdom save", () => {
    expect(resolveBattleMasterMenacingAttack(base)).toEqual({
      damageBonus: 6,
      wisdomSaveRequired: true,
      wisdomSaveDc: 14,
      expendsSuperiorityDie: true,
      frightenedOnFailedSave: true,
      frightenedExpiresAt: "end-of-your-next-turn",
    });
  });

  it("applies Frightened only after a failed save and before the end of your next turn", () => {
    const eligible = { effectActive: true, wisdomSaveFailed: true, beforeEndOfYourNextTurn: true };
    expect(battleMasterMenacingAttackAppliesFrightened(eligible)).toBe(true);
    expect(battleMasterMenacingAttackAppliesFrightened({ ...eligible, wisdomSaveFailed: false })).toBe(false);
    expect(battleMasterMenacingAttackAppliesFrightened({ ...eligible, beforeEndOfYourNextTurn: false })).toBe(false);
    expect(battleMasterMenacingAttackAppliesFrightened({ ...eligible, effectActive: false })).toBe(false);
  });

  it.each([
    { fighterLevel: 2 }, { maneuverKnown: false }, { attackRollHit: false },
    { superiorityDiceAvailable: 0 }, { superiorityDieResult: 9 },
    { superiorityDieResult: 0 }, { maneuverSaveDc: 0 },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterMenacingAttack({ ...base, ...overrides })).toBeNull();
  });
});


describe("Battle Master Parry", () => {
  const base = {
    fighterLevel: 3,
    maneuverKnown: true,
    damageFromAnotherCreature: true,
    damageFromMeleeAttackRoll: true,
    reactionAvailable: true,
    ability: "str" as const,
    strengthModifier: 3,
    dexterityModifier: 2,
    incomingDamage: 12,
    superiorityDiceAvailable: 1,
    superiorityDieResult: 6,
    superiorityDieSides: 8,
  };

  it("reduces melee attack damage by the Superiority Die plus Strength modifier", () => {
    expect(resolveBattleMasterParry(base)).toEqual({
      damageReduction: 9,
      damageAfterReduction: 3,
      expendsSuperiorityDie: true,
      usesReaction: true,
    });
  });

  it("can use Dexterity instead of Strength", () => {
    expect(resolveBattleMasterParry({ ...base, ability: "dex" })).toMatchObject({
      damageReduction: 8,
      damageAfterReduction: 4,
    });
  });

  it("does not reduce damage below zero", () => {
    expect(resolveBattleMasterParry({ ...base, incomingDamage: 4 })?.damageAfterReduction).toBe(0);
    expect(resolveBattleMasterParry({ ...base, incomingDamage: 4 })?.damageReduction).toBe(4);
  });

  it.each([
    { fighterLevel: 2 },
    { maneuverKnown: false },
    { damageFromAnotherCreature: false },
    { damageFromMeleeAttackRoll: false },
    { reactionAvailable: false },
    { superiorityDiceAvailable: 0 },
    { superiorityDieResult: 9 },
    { superiorityDieResult: 0 },
    { incomingDamage: -1 },
    { strengthModifier: Number.NaN },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterParry({ ...base, ...overrides })).toBeNull();
  });
});


describe("Battle Master Precision Attack", () => {
  const base = {
    fighterLevel: 3,
    maneuverKnown: true,
    attackRollTotal: 13,
    targetArmorClass: 18,
    naturalD20Result: 10,
    superiorityDiceAvailable: 1,
    superiorityDieResult: 6,
    superiorityDieSides: 8,
  };

  it("adds the Superiority Die to a missed attack and can turn it into a hit", () => {
    expect(resolveBattleMasterPrecisionAttack(base)).toEqual({
      superiorityDieBonus: 6,
      adjustedAttackTotal: 19,
      attackHits: true,
      expendsSuperiorityDie: true,
    });
  });

  it("adds the die even when the adjusted attack still misses", () => {
    expect(resolveBattleMasterPrecisionAttack({
      ...base, superiorityDieResult: 2,
    })).toMatchObject({
      adjustedAttackTotal: 15,
      attackHits: false,
      expendsSuperiorityDie: true,
    });
  });

  it("does not turn a natural 1 into a hit", () => {
    expect(resolveBattleMasterPrecisionAttack({
      ...base, attackRollTotal: 1, naturalD20Result: 1,
    })).toMatchObject({
      adjustedAttackTotal: 7,
      attackHits: false,
    });
  });

  it.each([
    { fighterLevel: 2 },
    { maneuverKnown: false },
    { attackRollTotal: 18 },
    { superiorityDiceAvailable: 0 },
    { superiorityDieResult: 9 },
    { superiorityDieResult: 0 },
    { naturalD20Result: 0 },
    { naturalD20Result: 21 },
    { targetArmorClass: Number.NaN },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterPrecisionAttack({ ...base, ...overrides })).toBeNull();
  });
});


describe("Battle Master Pushing Attack", () => {
  const base = {
    fighterLevel: 3,
    maneuverKnown: true,
    attackHit: true,
    attackType: "weapon" as const,
    targetSize: "large" as const,
    superiorityDiceAvailable: 1,
    superiorityDieResult: 6,
    superiorityDieSides: 8,
    maneuverSaveDc: 14,
  };

  it("adds the Superiority Die to damage and requires a Strength save against a Large target", () => {
    expect(resolveBattleMasterPushingAttack(base)).toEqual({
      damageBonus: 6,
      strengthSaveRequired: true,
      strengthSaveDc: 14,
      canBePushed: true,
      pushDistanceMaxFeet: 15,
      pushDirection: "directly-away-from-you",
      expendsSuperiorityDie: true,
    });
  });

  it("supports Unarmed Strikes and targets smaller than Large", () => {
    expect(resolveBattleMasterPushingAttack({
      ...base, attackType: "unarmed-strike", targetSize: "tiny",
    })?.canBePushed).toBe(true);
  });

  it("still adds damage against Huge and Gargantuan targets, but they cannot be pushed by this maneuver", () => {
    for (const targetSize of ["huge", "gargantuan"] as const) {
      expect(resolveBattleMasterPushingAttack({ ...base, targetSize })).toMatchObject({
        damageBonus: 6,
        strengthSaveRequired: false,
        canBePushed: false,
        pushDistanceMaxFeet: 15,
      });
    }
  });

  it.each([
    { fighterLevel: 2 },
    { maneuverKnown: false },
    { attackHit: false },
    { attackType: "other" as const },
    { superiorityDiceAvailable: 0 },
    { superiorityDieResult: 9 },
    { superiorityDieResult: 0 },
    { maneuverSaveDc: 0 },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterPushingAttack({ ...base, ...overrides })).toBeNull();
  });
});

describe("Battle Master Rally", () => {
  const base = {
    fighterLevel: 3,
    maneuverKnown: true,
    bonusActionAvailable: true,
    allyWithinRange: true,
    allyCanSeeOrHear: true,
    superiorityDiceAvailable: 1,
    superiorityDieResult: 6,
    superiorityDieSides: 8,
  };

  it("uses a Bonus Action and grants the die roll plus half Fighter level, rounded down", () => {
    expect(resolveBattleMasterRally(base)).toEqual({
      temporaryHitPoints: 7,
      rangeFeet: 30,
      usesBonusAction: true,
      expendsSuperiorityDie: true,
    });
  });

  it("rounds half the Fighter level down", () => {
    expect(resolveBattleMasterRally({ ...base, fighterLevel: 7 }))
      .toMatchObject({ temporaryHitPoints: 9 });
  });

  it.each([
    { fighterLevel: 2 },
    { maneuverKnown: false },
    { bonusActionAvailable: false },
    { allyWithinRange: false },
    { allyCanSeeOrHear: false },
    { superiorityDiceAvailable: 0 },
    { superiorityDieResult: 0 },
    { superiorityDieResult: 9 },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterRally({ ...base, ...overrides })).toBeNull();
  });
});


describe("Battle Master Riposte", () => {
  const base = {
    fighterLevel: 3,
    maneuverKnown: true,
    triggeringAttackWasMelee: true,
    triggeringAttackMissed: true,
    reactionAvailable: true,
    riposteAttackType: "melee-weapon" as const,
    riposteAttackHit: true,
    superiorityDiceAvailable: 1,
    superiorityDieResult: 5,
    superiorityDieSides: 8,
  };

  it("uses a Reaction and adds the Superiority Die to damage on a hit", () => {
    expect(resolveBattleMasterRiposte(base)).toEqual({
      damageBonus: 5,
      usesReaction: true,
      expendsSuperiorityDie: true,
    });
  });

  it("supports an Unarmed Strike", () => {
    expect(resolveBattleMasterRiposte({ ...base, riposteAttackType: "unarmed-strike" }))
      .toMatchObject({ damageBonus: 5 });
  });

  it.each([
    { fighterLevel: 2 },
    { maneuverKnown: false },
    { triggeringAttackWasMelee: false },
    { triggeringAttackMissed: false },
    { reactionAvailable: false },
    { riposteAttackType: "other" as const },
    { riposteAttackHit: false },
    { superiorityDiceAvailable: 0 },
    { superiorityDieResult: 0 },
    { superiorityDieResult: 9 },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterRiposte({ ...base, ...overrides })).toBeNull();
  });
});


describe("Battle Master Sweeping Attack", () => {
  const base = {
    fighterLevel: 3,
    maneuverKnown: true,
    originalAttackHit: true,
    attackType: "melee-weapon" as const,
    secondCreatureWithinFiveFeetOfOriginalTarget: true,
    secondCreatureWithinReach: true,
    originalAttackRollTotal: 18,
    secondCreatureArmorClass: 15,
    originalDamageType: "slashing",
    superiorityDiceAvailable: 1,
    superiorityDieResult: 6,
    superiorityDieSides: 8,
  };

  it("damages the second creature when the original attack roll would hit it", () => {
    expect(resolveBattleMasterSweepingAttack(base)).toEqual({
      secondaryTargetHit: true,
      secondaryTargetDamage: 6,
      damageType: "slashing",
      expendsSuperiorityDie: true,
    });
  });

  it("deals no secondary damage when the original roll would miss the second creature", () => {
    expect(resolveBattleMasterSweepingAttack({
      ...base,
      secondCreatureArmorClass: 19,
    })).toMatchObject({ secondaryTargetHit: false, secondaryTargetDamage: 0 });
  });

  it("supports Unarmed Strikes and preserves their original damage type", () => {
    expect(resolveBattleMasterSweepingAttack({
      ...base,
      attackType: "unarmed-strike",
      originalDamageType: "bludgeoning",
    })).toMatchObject({ secondaryTargetHit: true, secondaryTargetDamage: 6, damageType: "bludgeoning" });
  });

  it.each([
    { fighterLevel: 2 },
    { maneuverKnown: false },
    { originalAttackHit: false },
    { attackType: "other" as const },
    { secondCreatureWithinFiveFeetOfOriginalTarget: false },
    { secondCreatureWithinReach: false },
    { superiorityDiceAvailable: 0 },
    { superiorityDieResult: 0 },
    { superiorityDieResult: 9 },
    { originalDamageType: "" },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterSweepingAttack({ ...base, ...overrides })).toBeNull();
  });
});

describe("Battle Master Tactical Assessment", () => {
  const base = {
    fighterLevel: 3,
    maneuverKnown: true,
    check: "history" as const,
    superiorityDiceAvailable: 1,
    superiorityDieResult: 6,
    superiorityDieSides: 8,
  };

  it.each(["history", "investigation", "insight"] as const)(
    "adds the Superiority Die to a qualifying %s check",
    (check) => {
      expect(resolveBattleMasterTacticalAssessment({ ...base, check })).toEqual({
        bonus: 6,
        expendsSuperiorityDie: true,
      });
    },
  );

  it.each([
    { fighterLevel: 2 },
    { maneuverKnown: false },
    { check: "perception" as const },
    { superiorityDiceAvailable: 0 },
    { superiorityDieResult: 0 },
    { superiorityDieResult: 9 },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterTacticalAssessment({ ...base, ...overrides })).toBeNull();
  });
});

describe("Battle Master Trip Attack", () => {
  const base = {
    fighterLevel: 3,
    maneuverKnown: true,
    attackHit: true,
    attackType: "weapon" as const,
    targetSize: "large" as const,
    superiorityDiceAvailable: 1,
    superiorityDieResult: 6,
    superiorityDieSides: 8,
    maneuverSaveDc: 14,
  };

  it("adds the Superiority Die to damage and requires a Strength save against a Large target", () => {
    expect(resolveBattleMasterTripAttack(base)).toEqual({
      damageBonus: 6,
      strengthSaveRequired: true,
      strengthSaveDc: 14,
      targetCanBeKnockedProne: true,
      expendsSuperiorityDie: true,
    });
  });

  it("supports Unarmed Strikes and targets smaller than Large", () => {
    expect(resolveBattleMasterTripAttack({
      ...base, attackType: "unarmed-strike", targetSize: "tiny",
    })).toMatchObject({ damageBonus: 6, strengthSaveRequired: true });
  });

  it("does not require a Strength save against Huge or Gargantuan targets", () => {
    for (const targetSize of ["huge", "gargantuan"] as const) {
      expect(resolveBattleMasterTripAttack({ ...base, targetSize }))
        .toMatchObject({ damageBonus: 6, strengthSaveRequired: false, targetCanBeKnockedProne: false });
    }
  });

  it("applies Prone only when an eligible target fails its Strength save", () => {
    expect(battleMasterTripAttackKnocksProne({ targetCanBeKnockedProne: true, strengthSaveFailed: true })).toBe(true);
    expect(battleMasterTripAttackKnocksProne({ targetCanBeKnockedProne: true, strengthSaveFailed: false })).toBe(false);
    expect(battleMasterTripAttackKnocksProne({ targetCanBeKnockedProne: false, strengthSaveFailed: true })).toBe(false);
  });

  it.each([
    { fighterLevel: 2 },
    { maneuverKnown: false },
    { attackHit: false },
    { attackType: "other" as const },
    { superiorityDiceAvailable: 0 },
    { superiorityDieResult: 0 },
    { superiorityDieResult: 9 },
    { maneuverSaveDc: 0 },
  ])("rejects an invalid use: %o", (overrides) => {
    expect(resolveBattleMasterTripAttack({ ...base, ...overrides })).toBeNull();
  });
});

