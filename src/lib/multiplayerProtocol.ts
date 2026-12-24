import { z } from "zod";

const id = z.string().min(1).max(128).regex(/^[A-Za-z0-9_-]+$/);
const revision = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const coordinate = z.number().finite();
const base = { tokenId: id, expectedRevision: revision };
const command = z.discriminatedUnion("kind", [
  z.strictObject({ ...base, kind: z.literal("move"), x: coordinate, y: coordinate }),
  z.strictObject({ ...base, kind: z.literal("create"), x: coordinate, y: coordinate }),
  z.strictObject({ ...base, kind: z.literal("delete") }),
  z.strictObject({ ...base, kind: z.literal("visibility"), hidden: z.boolean() }),
  z.strictObject({ ...base, kind: z.literal("owner"), ownerId: id.nullable() }),
]);
export const multiplayerRequestSchema = z.strictObject({
  version: z.literal(1), requestId: id, roomId: id, command,
});
export type MultiplayerRequest = z.infer<typeof multiplayerRequestSchema>;
/** Parse untrusted JSON text; authentication and authorization are separate server responsibilities. */
export function parseMultiplayerRequest(raw: string): MultiplayerRequest | null {
  if (typeof raw !== "string" || raw.length > 8192) return null;
  try {
    const result = multiplayerRequestSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
