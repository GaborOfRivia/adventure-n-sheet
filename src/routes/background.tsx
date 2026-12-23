import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import type { RollResult } from "@/lib/dice";
import { getOBR, openDiceModal, ROLL_CHANNEL } from "@/lib/obr";
import { registerCharacterTokenMenu } from "@/lib/character-token-menu";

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
    let disposed = false;
    let queue = Promise.resolve();
    void getOBR().then(async (OBR) => {
      if (!OBR || disposed) return;
      // Token commands must be registered even if the shared dice channel fails.
      void registerCharacterTokenMenu(OBR).catch(error => console.error("A tokenmenü inicializálása nem sikerült.", error));
      const me = await OBR.player.getConnectionId();
      if (disposed) return;
      off = OBR.broadcast.onMessage(ROLL_CHANNEL, (ev) => {
        if (ev.connectionId === me) return;
        const result = ev.data as RollResult;
        queue = queue.then(async () => {
          if (disposed) return;
          await openDiceModal(OBR, "show", result);
          // The modal's dice animation and fade-out take approximately 3.6 seconds.
          await new Promise((resolve) => setTimeout(resolve, 3700));
        }).catch((error) => console.error("A közös dobás megjelenítése nem sikerült.", error));
      });
    }).catch((error) => {
      if (!disposed) console.error("Az Owlbear háttérfolyamat inicializálása nem sikerült.", error);
    });
    return () => {
      disposed = true;
      off?.();
    };
  }, []);
  return null;
}
