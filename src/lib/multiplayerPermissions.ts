/** Pure domain rules. Server must authenticate actor and load trusted room state.
 * This module is not a network authorization boundary.
 */
export type RoomMember = { userId: string; role: "dm" | "player" };
export type GameRoom = { id: string; members: readonly RoomMember[] };
export type TokenOwnership = { roomId: string; tokenId: string; ownerId: string | null };
export function roomRole(room: GameRoom, actorId: string): RoomMember["role"] | null {
  if (!actorId) return null;
  const matches = room.members.filter((member) => member.userId === actorId);
  return matches.length === 1 ? matches[0].role : null;
}
export function canManageRoom(room: GameRoom, actorId: string): boolean {
  return roomRole(room, actorId) === "dm";
}
export function canMoveToken(room: GameRoom, actorId: string, token: TokenOwnership): boolean {
  if (token.roomId !== room.id) return false;
  const role = roomRole(room, actorId);
  return role === "dm" || (role === "player" && token.ownerId === actorId);
}
export function canAssignToken(room: GameRoom, actorId: string, token: TokenOwnership, ownerId: string | null): boolean {
  return token.roomId === room.id && canManageRoom(room, actorId) &&
    (ownerId === null || roomRole(room, ownerId) !== null);
}
