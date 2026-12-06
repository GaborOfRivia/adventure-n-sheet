import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DiceOverlay } from "@/components/DiceOverlay";
import type { RollRequest, RollResult } from "@/lib/dice";
import { appendRoomLog, DICE_MODAL_ID, getOBR, ROLL_CHANNEL } from "@/lib/obr";

// Full-screen transparent Owlbear modal that throws the 3D dice.
export const Route = createFileRoute("/dice")({
  head: () => ({
    meta: [
      { title: "Kockadobás – D&D 5e Karakterlap" },
      { name: "description", content: "3D kockadobás animáció az Owlbear Rodeo-hoz." },
      { property: "og:title", content: "Kockadobás – D&D 5e Karakterlap" },
      { property: "og:description", content: "3D kockadobás animáció az Owlbear Rodeo-hoz." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DicePage,
});

function DicePage() {
  const [state, setState] = useState<{ request: RollRequest; preset?: RollResult } | null>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    try {
      const show = p.get("show");
      const roll = p.get("roll");
      if (show) {
        const r = JSON.parse(show) as RollResult;
        const request: RollRequest = {
          ...r,
          dice: r.dice.map((die) => ({
            qty: r.kind !== "damage" && r.mode !== "normal" && die.sides === 20
              ? Math.max(1, Math.floor(die.qty / 2))
              : r.crit
                ? Math.max(1, Math.floor(die.qty / 2))
                : die.qty,
            sides: die.sides,
          })),
        };
        setState({ request, preset: r });
      } else if (roll) setState({ request: JSON.parse(roll) as RollRequest });
    } catch (e) {
      console.error("Invalid roll payload", e);
    }
  }, []);

  const close = async () => {
    const OBR = await getOBR();
    if (OBR) await OBR.modal.close(DICE_MODAL_ID);
  };

  const publish = async (r: RollResult) => {
    const OBR = await getOBR();
    if (!OBR) return;
    await OBR.broadcast.sendMessage(ROLL_CHANNEL, r, { destination: "ALL" });
    await appendRoomLog(OBR, r).catch((e) => console.warn("log write failed", e));
  };

  return (
    <div className="dice-route fixed inset-0">
      {state && <DiceOverlay request={state.request} {...(state.preset ? { preset: state.preset } : {})} onResult={(r) => void publish(r)} onDone={() => void close()} />}
    </div>
  );
}
