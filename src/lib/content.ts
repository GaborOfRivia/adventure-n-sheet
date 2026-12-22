import { SRD_CONTENT, SPELLS } from "./rules";

// The runtime character sheet needs the same merged spell catalogue as the rules helpers.
export const BUILTIN_CONTENT = { ...SRD_CONTENT, spells: SPELLS };
