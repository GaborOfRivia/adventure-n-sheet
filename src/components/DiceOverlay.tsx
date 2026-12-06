import { useEffect, useRef, useState } from "react";
import { computeResult, diceToThrow, randomValues, type RollRequest, type RollResult } from "@/lib/dice";

interface Props {
  request: RollRequest;
  /** When given, the authoritative result from another player is shown instead of the local throw. */
  preset?: RollResult;
  onResult?: (r: RollResult) => void;
  onDone: () => void;
}

interface DieOut { sides?: number; value?: number; rolls?: DieOut[] }

const STAGE_ID = "dice-stage";
const SHOW_MS = 3000;
const FADE_MS = 700;

export function DiceOverlay({ request, preset, onResult, onDone }: Props) {
  const [result, setResult] = useState<RollResult | null>(null);
  const [fading, setFading] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    let cancelled = false;
    let box: { clear?: () => void } | null = null;
    const throwDice = diceToThrow(request);

    const run = async () => {
      let values: number[][] | null = null;
      try {
        const { default: DiceBox } = await import("@3d-dice/dice-box");
        const b = new DiceBox({
          container: `#${STAGE_ID}`,
          assetPath: "/assets/dice-box/",
          origin: window.location.origin,
          theme: "default",
          themeColor: request.color || "#9b1c1c",
          scale: 6,
          gravity: 1.5,
          settleTimeout: 4000,
        });
        box = b;
        await b.init();
        const rolled = (await Promise.race([
          b.roll(throwDice.map((d) => `${d.qty}d${d.sides}`)),
          new Promise((_, rej) => setTimeout(() => rej(new Error("dice timeout")), 9000)),
        ])) as DieOut[];
        values = throwDice.map((d, i) => {
          const g = rolled[i];
          const vals = (g?.rolls ?? []).map((r) => Number(r.value ?? 0));
          return vals.length === d.qty ? vals : randomValues([d])[0] ?? [];
        });
      } catch (e) {
        console.warn("3D dice unavailable, using random fallback", e);
      }
      if (cancelled) return;
      const final = preset ?? computeResult(request, values ?? randomValues(throwDice));
      setResult(final);
      if (!preset) onResult?.(final);
      setTimeout(() => setFading(true), SHOW_MS);
      setTimeout(() => {
        box?.clear?.();
        onDone();
      }, SHOW_MS + FADE_MS);
    };
    void run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nat = result?.natural;
  const tone = result?.kind !== "damage" && nat === 20 ? "text-crit" : result?.kind !== "damage" && nat === 1 ? "text-fumble" : "text-parchment";

  return (
    <div
      className="dice-overlay pointer-events-none fixed inset-0 z-50 transition-opacity"
      style={{ opacity: fading ? 0 : 1, transitionDuration: `${FADE_MS}ms` }}
    >
      <div id={STAGE_ID} className="dice-stage absolute inset-0" />
      {result && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center animate-in zoom-in-50 fade-in duration-300">
          <div className="rounded-full bg-black/55 px-5 py-1 font-display text-lg text-parchment backdrop-blur-sm">
            {result.who} · {result.label}
          </div>
          <div className={`font-display text-[9rem] leading-none font-bold drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)] ${tone}`}>
            {result.total}
          </div>
          <div className="rounded-md bg-black/55 px-3 py-1 font-mono text-sm text-parchment/90">
            {result.formula} → [{result.values.map((v) => v.join(", ")).join(" | ")}]
            {result.crit && " · KRITIKUS"}
          </div>
          {result.kind !== "damage" && nat === 20 && <div className="font-display text-3xl text-crit">Természetes 20!</div>}
          {result.kind !== "damage" && nat === 1 && <div className="font-display text-3xl text-fumble">Természetes 1…</div>}
        </div>
      )}
    </div>
  );
}
