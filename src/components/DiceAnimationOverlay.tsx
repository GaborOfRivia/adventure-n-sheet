import { useEffect, useRef, useState, type MutableRefObject } from "react";
import {
  completeCurrentRoll,
  registerDiceDriver,
  registerRollDisplay,
  showRoll,
  subscribeToRollActivity,
  subscribeToRolls,
  updateDiceStatus,
  type RollResult,
} from "@/lib/roller";
import type { DiceTerm } from "@/lib/dice";
import { getOBR } from "@/lib/obr";

interface DiceBoxInstance {
  init(): Promise<void>;
  roll(notation: string[]): Promise<unknown[]>;
  clear(): void;
}

interface DieResult {
  value?: number;
}

const SHOW_MS = 3000;
const FADE_MS = 600;

let diceBox: DiceBoxInstance | null = null;
let diceBoxInitialization: Promise<void> | null = null;
let diceBoxHost: HTMLDivElement | null = null;
let contextCanvas: HTMLCanvasElement | null = null;
let contextLostHandler: ((event: Event) => void) | null = null;
let contextRecovery: Promise<void> | null = null;

function initializeDiceBox(host: HTMLDivElement): Promise<void> {
  if (diceBox) return Promise.resolve();
  if (diceBoxInitialization) return diceBoxInitialization;
  diceBoxHost = host;
  diceBoxInitialization = createDiceBox(host).catch((error: unknown) => {
    diceBoxInitialization = null;
    throw error;
  });
  return diceBoxInitialization;
}

async function createDiceBox(host: HTMLDivElement): Promise<void> {
  const { default: DiceBox } = await import("@3d-dice/dice-box");
  const instance = new DiceBox({
    container: "#ddb-roll-stage",
    assetPath: "/assets/dice-box/",
    origin: window.location.origin,
    theme: "default",
    themeColor: "#2b83b4",
    // Smaller scale keeps the dice inside narrow phone viewports.
    scale: Math.min(6, Math.max(3, Math.min(host.clientWidth || window.innerWidth, host.clientHeight || window.innerHeight) / 110)),
    gravity: 1.5,
    settleTimeout: 4000,
  }) as DiceBoxInstance;
  await instance.init();
  if (diceBoxHost !== host) {
    instance.clear();
    return;
  }
  diceBox = instance;
  watchContextLoss(host);
  registerDiceDriver(rollWithDiceBox);
}

async function rollWithDiceBox(dice: DiceTerm[], signal: AbortSignal): Promise<number[][]> {
  const instance = diceBox;
  if (!instance) throw new Error("A 3D kockadoboz még nem érhető el.");
  instance.clear();
  const clearOnAbort = () => {
    try {
      instance.clear();
    } catch (error) {
      console.error("A kockák törlése megszakításkor nem sikerült.", error);
    }
  };
  signal.addEventListener("abort", clearOnAbort, { once: true });
  try {
    const output = (await instance.roll(
      dice.map(({ qty, sides }) => `${qty}d${sides}`),
    )) as DieResult[];
    if (signal.aborted) throw new Error("A 3D kockadobás megszakadt.");
    if (!Array.isArray(output)) throw new Error("A kockadoboz nem adott dobáseredményt.");
    let cursor = 0;
    return dice.map((term) => {
      const values = output.slice(cursor, cursor + term.qty).map((die) => Number(die.value));
      cursor += term.qty;
      if (
        values.length !== term.qty ||
        values.some((value) => !Number.isInteger(value) || value < 1 || value > term.sides)
      ) {
        throw new Error("A kockadoboz nem adott érvényes dobáseredményt.");
      }
      return values;
    });
  } finally {
    signal.removeEventListener("abort", clearOnAbort);
  }
}

function watchContextLoss(host: HTMLDivElement): void {
  const canvas = host.querySelector("canvas");
  if (!canvas || canvas === contextCanvas) return;
  if (contextCanvas && contextLostHandler) {
    contextCanvas.removeEventListener("webglcontextlost", contextLostHandler);
  }
  contextCanvas = canvas;
  contextLostHandler = (event) => {
    event.preventDefault();
    if (contextRecovery) return;
    updateDiceStatus({ loading: true, available: false });
    contextRecovery = recoverDiceBox(host).finally(() => {
      contextRecovery = null;
    });
  };
  canvas.addEventListener("webglcontextlost", contextLostHandler);
}

async function recoverDiceBox(host: HTMLDivElement): Promise<void> {
  try {
    diceBox?.clear();
  } catch (error) {
    console.error("A kockadoboz törlése kontextusvesztés után nem sikerült.", error);
  }
  diceBox = null;
  diceBoxInitialization = null;
  contextCanvas = null;
  contextLostHandler = null;
  host.replaceChildren();
  try {
    await initializeDiceBox(host);
  } catch (error) {
    console.error("A 3D kockadoboz újraindítása nem sikerült.", error);
    updateDiceStatus({
      loading: false,
      available: false,
      error: "A 3D kocka nem érhető el; a dobások véletlen eredményt használnak.",
    });
  }
}

function clearTimers(
  fadeTimer: MutableRefObject<ReturnType<typeof setTimeout> | null>,
  clearTimer: MutableRefObject<ReturnType<typeof setTimeout> | null>,
): void {
  if (fadeTimer.current) clearTimeout(fadeTimer.current);
  if (clearTimer.current) clearTimeout(clearTimer.current);
  fadeTimer.current = null;
  clearTimer.current = null;
}

export function DiceAnimationOverlay() {
  const stageRef = useRef<HTMLDivElement>(null);
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [result, setResult] = useState<RollResult | null>(null);
  const [active, setActive] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let cleanup = () => {};
    void getOBR().then((OBR) => {
      if (cancelled) return;
      // Owlbear uses the dedicated transparent /dice modal. The in-page overlay is
      // retained only for standalone browser mode.
      if (OBR && window.location.pathname !== "/dice") {
        updateDiceStatus({ loading: false, available: true });
        return;
      }
      const host = stageRef.current;
      if (!host) return;
      const unregisterDisplay = registerRollDisplay();
      const unsubscribeActivity = subscribeToRollActivity((isActive) => {
        setActive(isActive);
        if (isActive) setFading(false);
      });
      const unsubscribeRolls = subscribeToRolls((nextResult) => {
        clearTimers(fadeTimerRef, clearTimerRef);
        setFading(false);
        setResult(nextResult);
        setActive(true);
        fadeTimerRef.current = setTimeout(() => setFading(true), SHOW_MS);
        clearTimerRef.current = setTimeout(() => {
          try {
            diceBox?.clear();
          } catch (error) {
            console.error("A kockadoboz ürítése nem sikerült.", error);
          } finally {
            setResult(null);
            setFading(false);
            completeCurrentRoll();
          }
        }, SHOW_MS + FADE_MS);
      });
      void initializeDiceBox(host).catch((error: unknown) => {
        console.error("A 3D kockadoboz inicializálása nem sikerült.", error);
        updateDiceStatus({
          loading: false,
          available: false,
          error: "A 3D kocka nem érhető el; a dobások véletlen eredményt használnak.",
        });
      });
      cleanup = () => {
        clearTimers(fadeTimerRef, clearTimerRef);
        unsubscribeRolls();
        unsubscribeActivity();
        unregisterDisplay();
      };
    }).catch((error) => {
      console.error("Az Owlbear környezet ellenőrzése nem sikerült.", error);
      updateDiceStatus({ loading: false, available: false });
    });
    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  const visible = active || result !== null;
  return (
    <div
      className="ddb-roll-overlay"
      aria-live="polite"
      aria-atomic="true"
      style={{
        opacity: fading ? 0 : visible ? 1 : 0,
        visibility: visible ? "visible" : "hidden",
        transitionDuration: `${FADE_MS}ms`,
      }}
    >
      <div id="ddb-roll-stage" ref={stageRef} className="ddb-roll-stage" />
      {result && (
        <div className="ddb-roll-result">
          <div className="ddb-roll-label">{result.label}</div>
          <strong>{result.total}</strong>
          <div className="ddb-roll-formula">
            {result.formula} · {result.dice.flatMap((die) => die.values).join(", ")}
          </div>
          {result.kind !== "damage" && result.natural === 20 && (
            <div className="ddb-roll-critical">
              KRITIKUS SIKER!{result.kind === "attack" ? " · Kritikus találat!" : ""}
            </div>
          )}
          {result.kind === "attack" && result.natural === 1 && (
            <div className="ddb-roll-critical">Természetes 1</div>
          )}
        </div>
      )}
    </div>
  );
}
