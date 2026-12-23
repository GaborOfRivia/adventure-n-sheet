import { useEffect, useRef, useState } from "react";
import type { TavernView } from "./tavernWorld";

export function TavernScene({ view, onArrived }: { view: TavernView; onArrived: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<{ moveTo(view: TavernView): void; dispose(): void } | null>(null);
  const currentView = useRef(view);
  const arrival = useRef(onArrived);
  currentView.current = view;
  arrival.current = onArrived;
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");

  useEffect(() => {
    let cancelled = false;
    const element = canvas.current;
    if (!element) return;
    void import("./tavernWorld").then(({ createTavernWorld }) => {
      if (cancelled) return;
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      const instance = createTavernWorld(element, currentView.current, reduced, () => arrival.current());
      world.current = instance;
      setStatus("ready");
    }).catch(error => {
      if (cancelled) return;
      console.warn("A 3D fogadó nem érhető el ezen az eszközön.", error);
      setStatus("fallback");
      arrival.current();
    });
    return () => { cancelled = true; world.current?.dispose(); world.current = null; };
  }, []);
  useEffect(() => {
    world.current?.moveTo(view);
    if (status === "fallback") arrival.current();
  }, [view, status]);

  return <div className="ans-world-scene" data-status={status}>
    <canvas ref={canvas} aria-hidden="true" className="ans-world-canvas" />
    {status === "loading" && <div className="ans-world-loading" role="status">A fogadó betöltése…</div>}
    {status === "fallback" && <p className="ans-world-fallback">Egyszerűsített nézet · A 3D jelenet nem érhető el.</p>}
  </div>;
}
