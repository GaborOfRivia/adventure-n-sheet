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
  const currency = "(?:réz|ezüst|arany|platina|cp|sp|gp|pp|copper|silver|gold|platinum)";
  const hasSpecifiedCost =
    new RegExp(`\\b\\d[\\d.,]*(?:\\+)?\\s*${currency}\\b`, "i").test(description) ||
    new RegExp(`(?:érték(?:ű|ben)|worth)\\s*(?:legalább\\s*|at least\\s*)?\\d[\\d.,]*(?:\\+)?\\s*${currency}\\b`, "i").test(description);
  const isConsumed = /elfogyaszt|felemészt|consum/i.test(description);
  return hasSpecifiedCost || isConsumed;
}
