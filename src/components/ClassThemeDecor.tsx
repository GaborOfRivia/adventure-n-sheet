import type { ReactNode } from "react";
import {
  BookOpen,
  Compass,
  Eye,
  Flame,
  Leaf,
  Music,
  Shield,
  Skull,
  Sparkles,
  Sun,
  Swords,
  Wind,
} from "lucide-react";
import type { ClassTheme } from "@/lib/class-themes";

export function ClassIcon({
  icon,
  className,
  size = 18,
}: {
  icon: ClassTheme["icon"];
  className?: string;
  size?: number;
}) {
  const props = { className, size, strokeWidth: 1.85, "aria-hidden": true as const };
  switch (icon) {
    case "flame":
      return <Flame {...props} />;
    case "music":
      return <Music {...props} />;
    case "sun":
      return <Sun {...props} />;
    case "leaf":
      return <Leaf {...props} />;
    case "swords":
      return <Swords {...props} />;
    case "wind":
      return <Wind {...props} />;
    case "shield":
      return <Shield {...props} />;
    case "compass":
      return <Compass {...props} />;
    case "eye":
      return <Eye {...props} />;
    case "sparkles":
      return <Sparkles {...props} />;
    case "skull":
      return <Skull {...props} />;
    case "book":
      return <BookOpen {...props} />;
  }
}

/**
 * Custom geometric crest SVG behind/around the character avatar so every class
 * has an unmistakable tabletop emblem silhouette.
 */
export function ClassCrestFrame({ theme }: { theme: ClassTheme }) {
  const paths: Record<ClassTheme["id"], ReactNode> = {
    barbarian: (
      <>
        <polygon points="50,3 88,22 95,62 72,94 28,94 5,62 12,22" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.7" />
        <path d="M50 8 L58 24 L50 18 L42 24 Z M20 35 L30 48 L16 50 Z M80 35 L70 48 L84 50 Z" fill="currentColor" opacity="0.45" />
      </>
    ),
    bard: (
      <>
        <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
        <circle cx="50" cy="50" r="39" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" opacity="0.55" />
        <path d="M50 2 L54 11 L50 14 L46 11 Z M50 98 L54 89 L50 86 L46 89 Z M2 50 L11 46 L14 50 L11 54 Z M98 50 L89 46 L86 50 L89 54 Z" fill="currentColor" opacity="0.65" />
      </>
    ),
    cleric: (
      <>
        <circle cx="50" cy="50" r="39" fill="none" stroke="currentColor" strokeWidth="1.6" opacity="0.65" />
        <path d="M50 2 V14 M50 86 V98 M2 50 H14 M86 50 H98 M16 16 L24 24 M76 76 L84 84 M84 16 L76 24 M24 76 L16 84" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
      </>
    ),
    druid: (
      <>
        <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.55" />
        <path d="M12 50 C12 22, 34 8, 50 8 C66 8, 88 22, 88 50" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.5" strokeDasharray="7 5" />
        <path d="M50 4 C54 10, 54 15, 50 19 C46 15, 46 10, 50 4 Z M50 96 C54 90, 54 85, 50 81 C46 85, 46 90, 50 96 Z" fill="currentColor" opacity="0.6" />
      </>
    ),
    fighter: (
      <>
        <path d="M50 4 L90 18 L86 62 L50 96 L14 62 L10 18 Z" fill="none" stroke="currentColor" strokeWidth="2.2" opacity="0.65" />
        <path d="M50 10 L83 22 L80 58 L50 88 L20 58 L17 22 Z" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.4" />
      </>
    ),
    monk: (
      <>
        <circle cx="50" cy="50" r="43" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="230 35" strokeLinecap="round" opacity="0.65" />
        <circle cx="50" cy="50" r="36" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.45" />
      </>
    ),
    paladin: (
      <>
        <path d="M50 3 L92 17 L88 60 L50 96 L12 60 L8 17 Z" fill="none" stroke="currentColor" strokeWidth="2.2" opacity="0.72" />
        <path d="M50 0 L53 9 L50 13 L47 9 Z M28 9 L35 16 M72 9 L65 16" stroke="currentColor" strokeWidth="2" opacity="0.6" />
        <circle cx="50" cy="50" r="34" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" opacity="0.45" />
      </>
    ),
    ranger: (
      <>
        <polygon points="50,3 63,37 97,50 63,63 50,97 37,63 3,50 37,37" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.58" />
        <circle cx="50" cy="50" r="39" fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.48" />
      </>
    ),
    rogue: (
      <>
        <polygon points="24,6 76,6 94,24 94,76 76,94 24,94 6,76 6,24" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.68" />
        <path d="M16 26 L26 16 M84 26 L74 16 M16 74 L26 84 M84 74 L74 84" stroke="currentColor" strokeWidth="2" opacity="0.55" />
      </>
    ),
    sorcerer: (
      <>
        <polygon points="50,2 66,30 98,38 74,62 80,94 50,78 20,94 26,62 2,38 34,30" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.58" />
        <circle cx="50" cy="50" r="35" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.42" />
      </>
    ),
    warlock: (
      <>
        <circle cx="50" cy="50" r="43" fill="none" stroke="currentColor" strokeWidth="1.8" opacity="0.62" />
        <polygon points="50,9 86,70 14,70" fill="none" stroke="currentColor" strokeWidth="1.3" opacity="0.48" />
        <polygon points="50,91 14,30 86,30" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.34" />
      </>
    ),
    wizard: (
      <>
        <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="1.6" opacity="0.6" />
        <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 5" opacity="0.65" />
        <rect x="20" y="20" width="60" height="60" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.38" transform="rotate(45 50 50)" />
      </>
    ),
  };

  return (
    <svg
      className="class-crest-frame"
      viewBox="0 0 100 100"
      width="86"
      height="86"
      aria-hidden="true"
    >
      {paths[theme.id]}
    </svg>
  );
}

/**
 * Corner ornament SVGs placed on the character banner to give each class
 * a distinct architectural border treatment.
 */
export function ClassBannerOrnaments({ theme }: { theme: ClassTheme }) {
  const cornerPath: Record<ClassTheme["cornerStyle"], string> = {
    jagged: "M2 24 L2 10 L10 2 L24 2 M7 17 L17 7",
    flourish: "M2 26 C2 10, 10 2, 26 2 M6 18 C6 11, 11 6, 18 6 M2 2 L9 9",
    halo: "M2 24 V8 C2 4.5, 4.5 2, 8 2 H24 M11 2 V10 H2",
    leaf: "M2 26 C2 12, 12 2, 26 2 M2 2 C9 4, 14 9, 16 16 C9 14, 4 9, 2 2 Z",
    rivet: "M2 24 V2 H24 M7 7 H11 V11 H7 Z",
    enso: "M2 24 C2 12, 12 2, 24 2",
    crest: "M2 26 V2 H26 M2 12 H12 V2 M16 2 L2 16",
    compass: "M2 24 V2 H24 M2 2 L14 14 M11 2 L2 11",
    blade: "M2 24 L2 8 L8 2 L24 2 M2 2 L12 12",
    prism: "M2 24 L6 6 L24 2 M12 12 L2 2 M12 2 L2 12",
    sigil: "M2 26 V2 H26 M7 16 A9 9 0 0 1 16 7 M2 2 L13 13",
    rune: "M2 26 V2 H26 M6 20 V6 H20 M11 11 H15 V15 H11 Z",
  };

  const d = cornerPath[theme.cornerStyle];

  return (
    <div className="class-banner-ornaments" aria-hidden="true">
      <svg className="class-corner tl" viewBox="0 0 28 28"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <svg className="class-corner tr" viewBox="0 0 28 28"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <svg className="class-corner bl" viewBox="0 0 28 28"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <svg className="class-corner br" viewBox="0 0 28 28"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <span className="class-banner-strip">{theme.ornamentStrip}</span>
    </div>
  );
}

/**
 * Subtle ambient visual layer behind the sheet content. Pure CSS-animated,
 * pointer-events-none, and disabled automatically under prefers-reduced-motion.
 */
export function ClassAmbientLayer({ theme }: { theme: ClassTheme }) {
  return (
    <div className={`class-ambient class-ambient-${theme.effect}`} aria-hidden="true">
      <span className="class-ambient-orb orb-a" />
      <span className="class-ambient-orb orb-b" />
      <span className="class-ambient-orb orb-c" />
      <span className="class-ambient-pattern" />
      <span className="class-ambient-rune-rail left">{theme.ornamentStrip}</span>
      <span className="class-ambient-rune-rail right">{theme.ornamentStrip}</span>
    </div>
  );
}
