export interface SpellMaterialComponents {
  material: boolean;
  materialDescription?: string;
}

export function canCastMoonCircleSpellWhileWildShaped(
  druidLevel: number,
  subclassId: string | undefined,
  spellId: string,
  alwaysPreparedSpellIds: string[],
): boolean {
  return druidLevel >= 3 && subclassId === "circle-of-the-moon" && alwaysPreparedSpellIds.includes(spellId);
}

/**
 * Beast Spells permits spellcasting in Beast form except when a spell
 * requires a material component with a specified cost or one consumed
 * by the spell.
 */
export function hasBeastSpellsMaterialRestriction(
  components: SpellMaterialComponents | undefined,
): boolean {
  if (!components?.material) return false;
  const description = components.materialDescription?.trim() ?? "";
  if (!description) return false;
  const hasSpecifiedCost =
    /\b\d[\d.,]*\s*(?:arany(?:\s*érték(?:ű|ben))?|gp|gold pieces?)\b/i.test(description) ||
    /(?:érték(?:ű|ben)|worth)\s*(?:legalább\s*)?\d[\d.,]*\s*(?:arany|gp|gold)/i.test(description);
  const isConsumed = /elfogyaszt(?:ja|ódik|andó|va)?|consum(?:e|es|ed|ing)/i.test(description);
  return hasSpecifiedCost || isConsumed;
}
