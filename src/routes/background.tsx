import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import type { RollResult } from "@/lib/dice";
import { getOBR, openDiceModal, ROLL_CHANNEL } from "@/lib/obr";

// Owlbear background page: always running, replays other players' rolls on this screen.
export const Route = createFileRoute("/background")({
  head: () => ({
    meta: [
      { title: "Háttér – D&D 5e Karakterlap" },
      { name: "description", content: "Owlbear Rodeo háttérfolyamat a közös kockadobásokhoz." },
      { property: "og:title", content: "Háttér – D&D 5e Karakterlap" },
      { property: "og:description", content: "Owlbear Rodeo háttérfolyamat a közös kockadobásokhoz." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Background,
});

function Background() {
  useEffect(() => {
    let off: (() => void) | undefined;
    void getOBR().then(async (OBR) => {
      if (!OBR) return;
      const me = await OBR.player.getConnectionId();
      off = OBR.broadcast.onMessage(ROLL_CHANNEL, (ev) => {
        if (ev.connectionId === me) return;
        void openDiceModal(OBR, "show", ev.data as RollResult);
      });
    });
    return () => off?.();
  }, []);
  return null;
}
