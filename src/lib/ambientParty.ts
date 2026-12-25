import { ambientPosition } from "./ambientNpcMotion";
import type { Cell } from "./ambientAdventurerPath";

export const PARTY_IDS = ["fighter", "rogue", "wizard", "cleric"] as const;
export type PartyMember = { id: typeof PARTY_IDS[number]; position: Cell };
export type PartyMotion = Readonly<{ route: readonly Cell[]; distance: number; spacing: number }>;

// The leader starts three gaps ahead of the last member.
// A route must be long enough to accommodate the whole party.
export function createPartyMotion(route: readonly Cell[], spacing = 0.6): PartyMotion | null {
  if (!Number.isFinite(spacing) || spacing <= 0 || route.length - 1 < 3 * spacing) return null;
  return { route, distance: 3 * spacing, spacing };
}
export function advanceParty(party: PartyMotion, seconds: number, speed: number): PartyMotion {
  if (!Number.isFinite(seconds) || seconds < 0 || !Number.isFinite(speed) || speed < 0) return party;
  return { ...party, distance: Math.min(party.route.length - 1, party.distance + seconds * speed) };
}
export function partyMembers(party: PartyMotion): PartyMember[] {
  return PARTY_IDS.map((id, i) => ({
    id, position: ambientPosition({route: party.route, distance: party.distance - i * party.spacing})!,
  }));
}
