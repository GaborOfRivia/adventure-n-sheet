export type EldritchKnightSpellcastingProgression = {
  fighterLevel: number;
  preparedSpells: number;
  spellSlots: [number, number, number, number];
  cantripsKnown: number;
};

const PROGRESSION: EldritchKnightSpellcastingProgression[] = [
  { fighterLevel: 3, preparedSpells: 3, spellSlots: [2, 0, 0, 0], cantripsKnown: 2 },
  { fighterLevel: 4, preparedSpells: 4, spellSlots: [3, 0, 0, 0], cantripsKnown: 2 },
  { fighterLevel: 5, preparedSpells: 4, spellSlots: [3, 0, 0, 0], cantripsKnown: 2 },
  { fighterLevel: 6, preparedSpells: 4, spellSlots: [3, 0, 0, 0], cantripsKnown: 2 },
  { fighterLevel: 7, preparedSpells: 5, spellSlots: [4, 2, 0, 0], cantripsKnown: 2 },
  { fighterLevel: 8, preparedSpells: 6, spellSlots: [4, 2, 0, 0], cantripsKnown: 2 },
  { fighterLevel: 9, preparedSpells: 6, spellSlots: [4, 2, 0, 0], cantripsKnown: 2 },
  { fighterLevel: 10, preparedSpells: 7, spellSlots: [4, 3, 0, 0], cantripsKnown: 3 },
  { fighterLevel: 11, preparedSpells: 8, spellSlots: [4, 3, 0, 0], cantripsKnown: 3 },
  { fighterLevel: 12, preparedSpells: 8, spellSlots: [4, 3, 0, 0], cantripsKnown: 3 },
  { fighterLevel: 13, preparedSpells: 9, spellSlots: [4, 3, 2, 0], cantripsKnown: 3 },
  { fighterLevel: 14, preparedSpells: 10, spellSlots: [4, 3, 2, 0], cantripsKnown: 3 },
  { fighterLevel: 15, preparedSpells: 10, spellSlots: [4, 3, 2, 0], cantripsKnown: 3 },
  { fighterLevel: 16, preparedSpells: 11, spellSlots: [4, 3, 3, 0], cantripsKnown: 3 },
  { fighterLevel: 17, preparedSpells: 11, spellSlots: [4, 3, 3, 0], cantripsKnown: 3 },
  { fighterLevel: 18, preparedSpells: 11, spellSlots: [4, 3, 3, 0], cantripsKnown: 3 },
  { fighterLevel: 19, preparedSpells: 12, spellSlots: [4, 3, 3, 1], cantripsKnown: 3 },
  { fighterLevel: 20, preparedSpells: 13, spellSlots: [4, 3, 3, 1], cantripsKnown: 3 },
];

export function eldritchKnightSpellcastingProgression(
  fighterLevel: number,
): EldritchKnightSpellcastingProgression | null {
  if (fighterLevel < 3 || fighterLevel > 20) return null;
  const row = PROGRESSION[fighterLevel - 3];
  return { ...row, spellSlots: [...row.spellSlots] as [number, number, number, number] };
}

export function eldritchKnightCantripsKnown(fighterLevel: number): number {
  if (fighterLevel < 3) return 0;
  return fighterLevel >= 10 ? 3 : 2;
}
