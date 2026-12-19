export type ClassThemeId =
  | "barbarian"
  | "bard"
  | "cleric"
  | "druid"
  | "fighter"
  | "monk"
  | "paladin"
  | "ranger"
  | "rogue"
  | "sorcerer"
  | "warlock"
  | "wizard";

export type ClassEffectKind =
  | "embers"
  | "spotlight"
  | "radiance"
  | "spores"
  | "steel"
  | "ki"
  | "halo"
  | "mist"
  | "shadow"
  | "chaos"
  | "eldritch"
  | "astral";

export interface ClassTheme {
  id: ClassThemeId;
  /** Short Hungarian thematic tagline shown in the banner/sidebar. */
  tagline: string;
  /** Flavor note shown in the sidebar box. */
  sidebarTitle: string;
  sidebarNote: string;
  /** Compact decorative glyphs for headers & badges. */
  glyph: string;
  combatGlyph: string;
  profGlyph: string;
  sectionDivider: string;
  /** Primary accent hex (useful for SVG & 3D dice tinting if needed). */
  accentHex: string;
  accent2Hex: string;
  /** Effect kind driving the subtle ambient CSS/DOM layer. */
  effect: ClassEffectKind;
  /** Rune/motif strip characters shown faintly as ambient ornament. */
  ornamentStrip: string;
  /** Visual corner treatment on banner & main panels. */
  cornerStyle: "jagged" | "flourish" | "halo" | "leaf" | "rivet" | "enso" | "crest" | "compass" | "blade" | "prism" | "sigil" | "rune";
  /** Lucide icon name hint (mapped in ClassThemeDecor). */
  icon:
    | "flame"
    | "music"
    | "sun"
    | "leaf"
    | "swords"
    | "wind"
    | "shield"
    | "compass"
    | "eye"
    | "sparkles"
    | "skull"
    | "book";
}

export const CLASS_THEMES: Record<ClassThemeId, ClassTheme> = {
  barbarian: {
    id: "barbarian",
    tagline: "Ősi düh · Törhetetlen akarat",
    sidebarTitle: "A harag ösvénye",
    sidebarNote: "A csata heve táplálja az erődet; minden seb csak tovább szítja a tüzet.",
    glyph: "ᛉ",
    combatGlyph: "⚔",
    profGlyph: "◈",
    sectionDivider: "▲",
    accentHex: "#ef6443",
    accent2Hex: "#f6b24d",
    effect: "embers",
    ornamentStrip: "ᛉ ᚦ ᚱ ᚨ ᛉ",
    cornerStyle: "jagged",
    icon: "flame",
  },
  bard: {
    id: "bard",
    tagline: "Hangszer · Varázslatos dallam",
    sidebarTitle: "A nagy előadás",
    sidebarNote: "Szavaid és dallamaid hősöket lelkesítenek és királyokat bűvölnek el.",
    glyph: "♪",
    combatGlyph: "𝄞",
    profGlyph: "❖",
    sectionDivider: "♪",
    accentHex: "#e395b7",
    accent2Hex: "#ecc26b",
    effect: "spotlight",
    ornamentStrip: "♪ ❖ ♫ ✦ ♪",
    cornerStyle: "flourish",
    icon: "music",
  },
  cleric: {
    id: "cleric",
    tagline: "Szent fohász · Égi oltalom",
    sidebarTitle: "Isteni kegyelem",
    sidebarNote: "Hited pajzsként óvja a társaidat, és fényt visz a legmélyebb sötétbe is.",
    glyph: "✦",
    combatGlyph: "☨",
    profGlyph: "✧",
    sectionDivider: "✦",
    accentHex: "#e8c46a",
    accent2Hex: "#9bc6f2",
    effect: "radiance",
    ornamentStrip: "✦ ✧ ☨ ✧ ✦",
    cornerStyle: "halo",
    icon: "sun",
  },
  druid: {
    id: "druid",
    tagline: "Ősi liget · A természet szava",
    sidebarTitle: "Élő egyensúly",
    sidebarNote: "A gyökerek, a szél és a vadállatok egyaránt hallják a hívásodat.",
    glyph: "❧",
    combatGlyph: "✾",
    profGlyph: "❀",
    sectionDivider: "❧",
    accentHex: "#7bc98d",
    accent2Hex: "#d8b468",
    effect: "spores",
    ornamentStrip: "❧ ❀ ✾ ❀ ❧",
    cornerStyle: "leaf",
    icon: "leaf",
  },
  fighter: {
    id: "fighter",
    tagline: "Kovácsolt acél · Fegyelem",
    sidebarTitle: "Haditerv és acél",
    sidebarNote: "A győzelmet a felkészülés, a fegyelem és a biztos kéz kovácsolja.",
    glyph: "⛨",
    combatGlyph: "⚔",
    profGlyph: "⬡",
    sectionDivider: "◆",
    accentHex: "#9eb8cf",
    accent2Hex: "#d76e5a",
    effect: "steel",
    ornamentStrip: "◆ ⬡ ⚔ ⬡ ◆",
    cornerStyle: "rivet",
    icon: "swords",
  },
  monk: {
    id: "monk",
    tagline: "Belső csend · Fókuszált csapás",
    sidebarTitle: "Az egyensúly útja",
    sidebarNote: "Légzés, mozdulat és figyelem: a test és a lélek tökéletes összhangja.",
    glyph: "☯",
    combatGlyph: "◎",
    profGlyph: "◯",
    sectionDivider: "○",
    accentHex: "#76d1be",
    accent2Hex: "#e37e63",
    effect: "ki",
    ornamentStrip: "○ ◎ ☯ ◎ ○",
    cornerStyle: "enso",
    icon: "wind",
  },
  paladin: {
    id: "paladin",
    tagline: "Szent eskü · Igazságos pajzs",
    sidebarTitle: "Az eskü fénye",
    sidebarNote: "Törhetetlen ígéreted vezeti a kardodat és erősíti minden társad bátorságát.",
    glyph: "✠",
    combatGlyph: "⛨",
    profGlyph: "♛",
    sectionDivider: "✠",
    accentHex: "#f0c969",
    accent2Hex: "#79b9f5",
    effect: "halo",
    ornamentStrip: "✠ ✦ ⛨ ✦ ✠",
    cornerStyle: "crest",
    icon: "shield",
  },
  ranger: {
    id: "ranger",
    tagline: "Vadon nyomán · Biztos célzás",
    sidebarTitle: "Tábor és ösvény",
    sidebarNote: "A térkép és a jelek olvasása életben tart ott, ahol mások eltévednek.",
    glyph: "⌖",
    combatGlyph: "➳",
    profGlyph: "◇",
    sectionDivider: "⌖",
    accentHex: "#6ec4b0",
    accent2Hex: "#d6ad67",
    effect: "mist",
    ornamentStrip: "◇ ⌖ ➳ ⌖ ◇",
    cornerStyle: "compass",
    icon: "compass",
  },
  rogue: {
    id: "rogue",
    tagline: "Árnyékcéh · Pontos ütés",
    sidebarTitle: "Hangtalan lépések",
    sidebarNote: "Egyetlen jókor jött mozdulat többet ér száz hangos kardcsapásnál.",
    glyph: "⟐",
    combatGlyph: "†",
    profGlyph: "◆",
    sectionDivider: "▸",
    accentHex: "#62d49a",
    accent2Hex: "#b3c0cd",
    effect: "shadow",
    ornamentStrip: "▸ ⟐ ◆ ⟐ ◂",
    cornerStyle: "blade",
    icon: "eye",
  },
  sorcerer: {
    id: "sorcerer",
    tagline: "Nyers mágia · Veleszületett szikra",
    sidebarTitle: "Vérbeli erő",
    sidebarNote: "A varázserő nem könyvekből ered: a lelkedben izzó vihar formálja.",
    glyph: "✧",
    combatGlyph: "✶",
    profGlyph: "◈",
    sectionDivider: "✶",
    accentHex: "#d37df2",
    accent2Hex: "#62d4f5",
    effect: "chaos",
    ornamentStrip: "✶ ◈ ✧ ◈ ✶",
    cornerStyle: "prism",
    icon: "sparkles",
  },
  warlock: {
    id: "warlock",
    tagline: "Ősi alku · Suttogó hatalom",
    sidebarTitle: "A paktum pecsétje",
    sidebarNote: "Titkos erő köt össze egy túlvilági pártfogóval — minden áldásnak ára van.",
    glyph: "◈",
    combatGlyph: "☾",
    profGlyph: "◉",
    sectionDivider: "☾",
    accentHex: "#5de0b8",
    accent2Hex: "#a87be8",
    effect: "eldritch",
    ornamentStrip: "☾ ◉ ◈ ◉ ☽",
    cornerStyle: "sigil",
    icon: "skull",
  },
  wizard: {
    id: "wizard",
    tagline: "Asztrális grimórium · Rúnatudomány",
    sidebarTitle: "Varázskönyv és tudás",
    sidebarNote: "Minden formula gondos tanulmányozás és pontos akarat gyümölcse.",
    glyph: "✶",
    combatGlyph: "✦",
    profGlyph: "⬡",
    sectionDivider: "⋆",
    accentHex: "#7db8f5",
    accent2Hex: "#e6c778",
    effect: "astral",
    ornamentStrip: "⋆ ✦ ⬡ ✦ ⋆",
    cornerStyle: "rune",
    icon: "book",
  },
};

export const DEFAULT_CLASS_THEME: ClassTheme = {
  ...CLASS_THEMES.fighter,
  tagline: "Kalandor · Úton a legenda felé",
  sidebarTitle: "Úton a kaland felé",
  sidebarNote: "A karakter adatai automatikusan mentődnek ezen az eszközön.",
};

export function getClassTheme(classId: string | null | undefined): ClassTheme {
  if (!classId) return DEFAULT_CLASS_THEME;
  const normalized = classId.toLowerCase().trim() as ClassThemeId;
  return CLASS_THEMES[normalized] ?? DEFAULT_CLASS_THEME;
}

export const ALL_CLASS_THEME_IDS = Object.keys(CLASS_THEMES) as ClassThemeId[];
