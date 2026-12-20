import { z } from "zod";

const abilitySchema = z.enum(["str", "dex", "con", "int", "wis", "cha"], {
  message: "Érvénytelen képességazonosító.",
});

const formulaSchema = z
  .string({ message: "A képletnek szövegnek kell lennie." })
  .trim()
  .min(1, { message: "A képlet nem lehet üres." })
  .max(200, { message: "A képlet legfeljebb 200 karakter lehet." })
  .regex(/^[\d\s@a-zA-Z_.dDkKhHlL()+*/-]+$/, {
    message: "A képlet csak számokat, kockajelölést, változókat és alapműveleteket tartalmazhat.",
  });

const sourceSchema = z
  .string({ message: "A forrásnak szövegnek kell lennie." })
  .trim()
  .min(1, { message: "A forrás megadása kötelező (SRD5.2, custom vagy csomagnév)." })
  .max(100, { message: "A forrás neve legfeljebb 100 karakter lehet." });

const rechargeSchema = z.enum(["short", "long", "dawn", "none"], {
  message: "Az újratöltés értéke short, long, dawn vagy none lehet.",
});

export const effectSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("modifier"),
    target: z.string().trim().min(1, { message: "A módosító célpontja kötelező." }),
    value: formulaSchema,
  }),
  z.object({
    type: z.literal("grantProficiency"),
    target: z.string().trim().min(1, { message: "A jártasság célpontja kötelező." }),
    level: z.enum(["proficient", "expertise"]).default("proficient"),
  }),
  z.object({
    type: z.literal("grantSpell"),
    spellId: z.string().trim().min(1, { message: "A varázslat azonosítója kötelező." }),
  }),
  z.object({
    type: z.literal("grantResource"),
    id: z.string().trim().min(1, { message: "Az erőforrás azonosítója kötelező." }),
    name: z.string().trim().min(1, { message: "Az erőforrás neve kötelező." }),
    max: formulaSchema,
    recharge: rechargeSchema,
  }),
  z.object({
    type: z.literal("roll"),
    label: z.string().trim().min(1, { message: "A dobás neve kötelező." }),
    formula: formulaSchema,
    damageType: z.string().trim().optional(),
    saveDC: formulaSchema.optional(),
    attackBonus: formulaSchema.optional(),
  }),
  z.object({
    type: z.literal("advantage"),
    on: z.string().trim().min(1, { message: "Az előny célpontja kötelező." }),
  }),
  z.object({
    type: z.literal("disadvantage"),
    on: z.string().trim().min(1, { message: "A hátrány célpontja kötelező." }),
  }),
  z.object({
    type: z.literal("resistance"),
    damageTypes: z.array(z.enum(["bludgeoning", "piercing", "slashing", "acid", "cold", "fire", "force", "lightning", "necrotic", "poison", "psychic", "radiant", "thunder"])).min(1),
  }),
  z.object({
    type: z.literal("setValue"),
    target: z.string().trim().min(1, { message: "A beállított érték célpontja kötelező." }),
    value: formulaSchema,
  }),
]);

export const featureSchema = z.object({
  id: z.string().trim().min(1, { message: "A képesség azonosítója kötelező." }),
  name: z.string().trim().min(1, { message: "A képesség neve kötelező." }),
  level: z.number().int().min(1).max(20, { message: "A szint 1 és 20 közé essen." }),
  description: z.string().default(""),
  activation: z.enum(["passive", "action", "bonus", "reaction", "free"], {
    message: "Érvénytelen aktiválási mód.",
  }),
  scaling: z.object({
    classId: z.string().trim().min(1),
    values: z.array(z.object({
      level: z.number().int().min(1).max(20),
      value: z.string().trim().min(1),
    })).min(1),
  }).optional(),
  uses: z
    .object({
      max: formulaSchema,
      minimum: z.number().int().min(0).optional(),
      recharge: rechargeSchema,
      shortRestRecovery: z.number().int().min(0).optional(),
      scaling: z.object({
        classId: z.string().trim().min(1),
        values: z.array(z.object({
          level: z.number().int().min(1).max(20),
          value: formulaSchema,
        })).min(1),
      }).optional(),
    })
    .optional(),
  effects: z.array(effectSchema).default([]),
});

const ruleEntityFields = {
  id: z.string().trim().min(1, { message: "Az azonosító kötelező." }),
  name: z.string().trim().min(1, { message: "A név kötelező." }),
  source: sourceSchema,
  features: z.array(featureSchema).default([]),
};

export const classSchema = z.object({
  ...ruleEntityFields,
  hitDie: z.union([z.literal(4), z.literal(6), z.literal(8), z.literal(10), z.literal(12)]),
  primaryAbilities: z.array(abilitySchema).default([]),
  savingThrows: z.array(abilitySchema).default([]),
  skillChoices: z.number().int().min(0).default(0),
  skillOptions: z.union([z.array(z.string().trim().min(1)), z.literal("any")]).default([]),
  spellcasting: z
    .object({
      casterType: z.enum(["full", "half", "third", "pact", "none"]),
      ability: abilitySchema.optional(),
    })
    .optional(),
});

export const subclassSchema = z.object({
  ...ruleEntityFields,
  classId: z.string().trim().min(1, { message: "Az alaposztály azonosítója kötelező." }),
  selectionLevel: z.number().int().min(1).max(20).default(3),
});

export const speciesSchema = z.object({
  ...ruleEntityFields,
  size: z.string().trim().min(1).default("medium"),
  speed: z.number().int().min(0).max(200).default(30),
});

export const backgroundSchema = z.object({
  ...ruleEntityFields,
  abilityOptions: z.array(abilitySchema).default([]),
  skills: z.array(z.string().trim().min(1)).default([]),
  featId: z.string().trim().min(1).optional(),
});

export const featSchema = z.object({
  ...ruleEntityFields,
  category: z.enum(["origin", "general", "fighting-style", "epic-boon"]).optional(),
  prerequisite: z.string().trim().min(1).optional(),
});

export const itemSchema = z.object({
  ...ruleEntityFields,
  category: z.string().trim().min(1).default("other"),
  weight: z.number().min(0).optional(),
});

export const spellSchema = z.object({
  ...ruleEntityFields,
  englishName: z.string().trim().min(1).optional(),
  classes: z.array(z.string()).optional(),
  classIds: z.array(z.string()).optional(),
  description: z.string().trim().default(""),
  school: z.string().trim().min(1).optional(),
  duration: z.string().trim().min(1).optional(),
  ritual: z.boolean().default(false),
  concentration: z.boolean().default(false),
  level: z.number().int().min(0).max(9),
  castingTime: z.string().trim().min(1, { message: "A varázslási idő kötelező." }),
  range: z.string().trim().min(1, { message: "A hatótáv kötelező." }),
  components: z.object({
    verbal: z.boolean().default(false),
    somatic: z.boolean().default(false),
    material: z.boolean().default(false),
    materialDescription: z.string().default(""),
  }),
  saveOrAttack: z
    .object({
      type: z.enum(["save", "attack"]),
      ability: abilitySchema.optional(),
    })
    .optional(),
  saveSuccess: z.enum(["half", "none"]).optional(),
  healingMode: z.enum(["full", "pool"]).optional(),
  secondaryDamage: z.object({
    formula: formulaSchema,
    damageType: z.string().trim().min(1),
    saveAbility: abilitySchema,
    saveSuccess: z.enum(["half", "none"]),
    upcast: z.object({ formulaPerLevel: formulaSchema, startsAtLevel: z.number().int().min(1).max(9) }).optional(),
  }).optional(),
  damageFormula: formulaSchema.optional(),
  damageType: z.string().trim().optional(),
  targetUpcast: z.object({
    additionalTargetsPerLevel: z.number().int().min(1).max(10),
    startsAtLevel: z.number().int().min(1).max(9),
  }).optional(),
  upcast: z
    .object({
      formulaPerLevel: formulaSchema,
      startsAtLevel: z.number().int().min(1).max(9),
    })
    .optional(),
  rollOptions: z.array(z.object({
    id: z.string().trim().min(1),
    label: z.string().trim().min(1),
    formula: formulaSchema,
    damageType: z.string().trim().optional(),
    upcast: z.object({
      formulaPerLevel: formulaSchema,
      startsAtLevel: z.number().int().min(1).max(9),
    }).optional(),
  })).min(1).optional(),
});

export const contentPackSchema = z.object({
  schemaVersion: z.literal(1, { message: "A tartalomcsomag schemaVersion értéke 1 legyen." }),
  id: z.string().trim().min(1, { message: "A csomag azonosítója kötelező." }),
  name: z.string().trim().min(1, { message: "A csomag neve kötelező." }),
  source: sourceSchema,
  classes: z.array(classSchema).default([]),
  subclasses: z.array(subclassSchema).default([]),
  species: z.array(speciesSchema).default([]),
  backgrounds: z.array(backgroundSchema).default([]),
  feats: z.array(featSchema).default([]),
  items: z.array(itemSchema).default([]),
  spells: z.array(spellSchema).default([]),
});

export type RuleSource = "SRD5.2" | "custom" | (string & {});
export type FeatureEffect = z.infer<typeof effectSchema>;
export type RuleFeature = z.infer<typeof featureSchema>;
export type ClassRule = z.infer<typeof classSchema>;
export type SubclassRule = z.infer<typeof subclassSchema>;
export type SpeciesRule = z.infer<typeof speciesSchema>;
export type BackgroundRule = z.infer<typeof backgroundSchema>;
export type FeatRule = z.infer<typeof featSchema>;
export type ItemRule = z.infer<typeof itemSchema>;
export type SpellRule = z.infer<typeof spellSchema>;
export type ContentPack = z.infer<typeof contentPackSchema>;

export type ContentPackValidation =
  { success: true; data: ContentPack } | { success: false; errors: string[] };

function hungarianIssueMessage(issue: z.core.$ZodIssue): string {
  if (/[áéíóöőúüű]/i.test(issue.message)) return issue.message;
  switch (issue.code) {
    case "invalid_type":
      return "A mező hiányzik vagy nem megfelelő típusú.";
    case "too_small":
      return "Az érték kisebb a megengedettnél.";
    case "too_big":
      return "Az érték nagyobb a megengedettnél.";
    case "invalid_value":
      return "Érvénytelen érték.";
    case "invalid_format":
      return "Érvénytelen formátum.";
    default:
      return "Érvénytelen adat.";
  }
}

export function validateContentPack(input: unknown): ContentPackValidation {
  const result = contentPackSchema.safeParse(input);
  if (result.success) return { success: true, data: result.data };
  return {
    success: false,
    errors: result.error.issues.map((issue) => {
      const path = issue.path.map(String).join(".");
      return `${path ? `${path}: ` : ""}${hungarianIssueMessage(issue)}`;
    }),
  };
}
