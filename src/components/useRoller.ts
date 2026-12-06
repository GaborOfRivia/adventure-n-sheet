import { useCallback, useEffect, useState } from "react";
import type { RollMode, RollRequest, RollResult, DiceTerm } from "@/lib/dice";
import { critDice } from "@/lib/dice";
import { getOBR, LOG_KEY, openDiceModal, ROLL_CHANNEL, type OBR } from "@/lib/obr";

export interface RollInput {
  label: string;
  kind: RollRequest["kind"];
  dice: DiceTerm[];
  modifier: number;
  attackId?: string;
  crit?: boolean;
}

/** Builds roll requests, opens the dice modal (or an inline overlay outside Owlbear) and tracks the log. */
export function useRoller(characterName: string) {
  const [obr, setObr] = useState<OBR | null>(null);
  const [me, setMe] = useState<{ id: string; name: string; color: string }>({ id: "local", name: "", color: "#9b1c1c" });
  const [mode, setMode] = useState<RollMode>("normal");
  const [log, setLog] = useState<RollResult[]>([]);
  const [pendingCrit, setPendingCrit] = useState<Record<string, boolean>>({});
  const [localRoll, setLocalRoll] = useState<RollRequest | null>(null);

  const handleOwnResult = useCallback((r: RollResult, myId: string) => {
    if (r.rollerId !== myId || r.kind !== "attack" || !r.attackId) return;
    setPendingCrit((p) => ({ ...p, [r.attackId as string]: r.natural === 20 }));
  }, []);

  useEffect(() => {
    const offs: Array<() => void> = [];
    void getOBR().then(async (OBR) => {
      if (!OBR) return;
      setObr(OBR);
      const [id, name, color, meta] = await Promise.all([
        OBR.player.getConnectionId(),
        OBR.player.getName(),
        OBR.player.getColor(),
        OBR.room.getMetadata(),
      ]);
      setMe({ id, name, color });
      if (Array.isArray(meta[LOG_KEY])) setLog(meta[LOG_KEY] as RollResult[]);
      offs.push(
        OBR.room.onMetadataChange((m) => {
          if (Array.isArray(m[LOG_KEY])) setLog(m[LOG_KEY] as RollResult[]);
        }),
        OBR.broadcast.onMessage(ROLL_CHANNEL, (ev) => handleOwnResult(ev.data as RollResult, id)),
        OBR.player.onChange((p) => setMe({ id, name: p.name, color: p.color })),
      );
    });
    return () => offs.forEach((o) => o());
  }, [handleOwnResult]);

  const roll = useCallback(
    async (input: RollInput) => {
      const crit = input.kind === "damage" && !!input.crit;
      const req: RollRequest = {
        id: crypto.randomUUID(),
        rollerId: me.id,
        who: me.name || characterName,
        color: me.color,
        label: input.label,
        kind: input.kind,
        mode: input.kind === "damage" ? "normal" : mode,
        crit,
        dice: crit ? critDice(input.dice) : input.dice,
        modifier: input.modifier,
        ...(input.attackId ? { attackId: input.attackId } : {}),
      };
      if (input.kind === "damage" && input.attackId) setPendingCrit((p) => ({ ...p, [input.attackId as string]: false }));
      if (input.kind !== "damage") setMode("normal");
      if (obr) await openDiceModal(obr, "roll", req);
      else setLocalRoll(req);
    },
    [obr, me, mode, characterName],
  );

  const onLocalResult = useCallback(
    (r: RollResult) => {
      setLog((l) => [r, ...l].slice(0, 25));
      handleOwnResult(r, "local");
    },
    [handleOwnResult],
  );

  return { inOwlbear: !!obr, mode, setMode, log, pendingCrit, roll, localRoll, clearLocalRoll: () => setLocalRoll(null), onLocalResult };
}
