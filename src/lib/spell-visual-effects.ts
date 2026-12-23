/** Visual styles are cosmetic only. Never couple them to spell costs, duration, or targeting. */
export type SpellEffectKind = "darkness" | "fire" | "lightning" | "healing" | "shield" | "shadow-step";
export type SpellEffectStyle = {
  color: string;
  glowColor: string;
  opacity: number;
  animation: "pulse" | "swirl" | "flash" | "none";
  durationMs: number | null;
};

const EFFECT_STYLES: Record<SpellEffectKind, SpellEffectStyle> = {
  darkness: { color: "#18142b", glowColor: "#a18cff", opacity: 0.62, animation: "swirl", durationMs: null },
  fire: { color: "#f26b21", glowColor: "#ffcb5b", opacity: 0.72, animation: "flash", durationMs: 1200 },
  lightning: { color: "#38bdf8", glowColor: "#d8f6ff", opacity: 0.85, animation: "flash", durationMs: 800 },
  healing: { color: "#38a169", glowColor: "#ffe59b", opacity: 0.64, animation: "pulse", durationMs: 1500 },
  shield: { color: "#547cf8", glowColor: "#c5e0ff", opacity: 0.50, animation: "pulse", durationMs: 900 },
  "shadow-step": { color: "#08080d", glowColor: "#242331", opacity: 0.82, animation: "swirl", durationMs: 1800 },
};

/** Resolves appearance independently of mechanics. Disabled motion retains a static indicator. */
export function resolveSpellEffectStyle(kind: SpellEffectKind, enabled = true, reduceMotion = false): SpellEffectStyle {
  const style = EFFECT_STYLES[kind];
  if (!enabled) return { ...style, animation: "none", opacity: Math.min(style.opacity, 0.25) };
  return reduceMotion ? { ...style, animation: "none" } : { ...style };
}

/** A durable effect follows its spell. Temporary effects have a finite visual duration. */
export function isPersistentSpellEffect(kind: SpellEffectKind): boolean {
  return EFFECT_STYLES[kind].durationMs === null;
}
