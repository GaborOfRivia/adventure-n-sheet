import { parseFormula, type DiceTerm } from "./dice";

export type RollMode = "advantage" | "normal" | "disadvantage";
export type RollKind = "check" | "save" | "skill" | "initiative" | "attack" | "damage" | "heal";

export interface RolledDie {
  qty: number;
  sides: number;
  values: number[];
}

export interface RollResult {
  label: string;
  formula: string;
  dice: RolledDie[];
  modifier: number;
  total: number;
  kind: RollKind;
  mode: RollMode;
  critical: boolean;
  natural?: number;
  time: number;
  playerName?: string;
  characterName?: string;
  localRollId?: string;
  sharedRollId?: string;
  criticalThreshold?: number;
  target?: string;
}

export interface RollOptions {
  kind?: RollKind;
  mode?: RollMode;
  critical?: boolean;
  greatWeapon?: boolean;
  portent?: number;
  displayResult?: RollResult;
}

type DiceDriver = (dice: DiceTerm[], signal: AbortSignal) => Promise<number[][]>;

let diceDriver: DiceDriver | null = null;
const rollListeners = new Set<(result: RollResult) => void>();
const activityListeners = new Set<(active: boolean) => void>();
const statusListeners = new Set<(status: DiceStatus) => void>();
let rollQueue: Promise<void> = Promise.resolve();
let activeRollRelease: (() => void) | null = null;
let displayListeners = 0;
let diceStatus: DiceStatus = { loading: true, available: false };

const DICE_TIMEOUT_MS = 8000;
const DISPLAY_TIMEOUT_MS = 5000;

export interface DiceStatus {
  loading: boolean;
  available: boolean;
  error?: string;
}

export function registerDiceDriver(driver: DiceDriver): () => void {
  diceDriver = driver;
  updateDiceStatus({ loading: false, available: true });
  return () => {
    if (diceDriver === driver) {
      diceDriver = null;
      updateDiceStatus({ loading: false, available: false });
    }
  };
}

export function updateDiceStatus(status: DiceStatus): void {
  diceStatus = status;
  for (const listener of statusListeners) listener(status);
}

export function getDiceStatus(): DiceStatus {
  return diceStatus;
}

export function subscribeToDiceStatus(listener: (status: DiceStatus) => void): () => void {
  statusListeners.add(listener);
  listener(diceStatus);
  return () => statusListeners.delete(listener);
}

export function waitForDiceInitialization(): Promise<void> {
  if (!diceStatus.loading) return Promise.resolve();
  return new Promise((resolve) => {
    let unsubscribe: () => void = () => {};
    unsubscribe = subscribeToDiceStatus((status) => {
      if (!status.loading) {
        unsubscribe();
        resolve();
      }
    });
  });
}

export function subscribeToRolls(listener: (result: RollResult) => void): () => void {
  rollListeners.add(listener);
  return () => rollListeners.delete(listener);
}

export function subscribeToRollActivity(listener: (active: boolean) => void): () => void {
  activityListeners.add(listener);
  return () => activityListeners.delete(listener);
}

export function registerRollDisplay(): () => void {
  displayListeners += 1;
  return () => {
    displayListeners = Math.max(0, displayListeners - 1);
    completeCurrentRoll();
  };
}

export function completeCurrentRoll(): void {
  activeRollRelease?.();
}

export function showRoll(result: RollResult): void {
  for (const listener of rollListeners) {
    try {
      listener(result);
    } catch (error) {
      console.error("A dobáseredmény megjelenítése nem sikerült.", error);
    }
  }
}

export function roll(
  inputFormula: string,
  label: string,
  options: RollOptions = {},
): Promise<RollResult> {
  const parsed = parseFormula(inputFormula);
  if (!parsed) throw new Error("Érvénytelen dobásképlet.");

  const kind = options.kind ?? "check";
  const mode = options.portent!==undefined || kind === "damage" || kind === "heal" ? "normal" : (options.mode ?? "normal");
  const critical = kind === "damage" && options.critical === true;
  const dice = parsed.dice.map((term) => ({
    ...term,
    qty: critical ? term.qty * 2 : term.qty,
  }));
  const d20Index = dice.findIndex((term) => term.sides === 20);
  if(options.portent!==undefined&&(!Number.isInteger(options.portent)||options.portent<1||options.portent>20||
      kind==="damage"||kind==="heal"||dice.filter(d=>d.sides===20).length!==1||dice[d20Index]?.qty!==1))throw new Error("A jóslat egyetlen d20-at helyettesíthet.");
  if (kind !== "damage" && mode !== "normal") {
    if (d20Index < 0 || dice[d20Index]!.qty !== 1) {
      throw new Error("Előnyhöz vagy hátrányhoz egyetlen d20 dobás szükséges.");
    }
    dice[d20Index] = { ...dice[d20Index]!, qty: 2 };
  }

  const task = rollQueue.then(
    () =>
      performRoll(
        dice,
        parsed.modifier,
        label,
        kind,
        mode,
        critical,
        d20Index,
        options.displayResult,
        options.greatWeapon === true && kind==="damage",
        options.portent,
      ),
    () =>
      performRoll(
        dice,
        parsed.modifier,
        label,
        kind,
        mode,
        critical,
        d20Index,
        options.displayResult,
        options.greatWeapon === true && kind==="damage",
        options.portent,
      ),
  );
  rollQueue = task.then(
    () => undefined,
    () => undefined,
  );
  return task;
}

async function performRoll(
  dice: DiceTerm[],
  modifier: number,
  label: string,
  kind: RollKind,
  mode: RollMode,
  critical: boolean,
  d20Index: number,
  displayResult?: RollResult,
  greatWeapon = false,
  portent?:number,
): Promise<RollResult> {
  notifyActivity(true);
  try {
    const rawValues = await getRollValues(portent===undefined?dice:dice.filter((_,i)=>i!==d20Index));
    if(portent!==undefined)rawValues.splice(d20Index,0,[portent]);
    const values = dice.map((term, index) => greatWeapon ? rawValues[index]!.map(v=>Math.max(3,v)) : rawValues[index]!);
    let natural: number | undefined;
    let diceTotal = 0;
    values.forEach((termValues, index) => {
      if (index === d20Index && mode !== "normal") {
        natural = mode === "advantage" ? Math.max(...termValues) : Math.min(...termValues);
        diceTotal += natural;
      } else {
        diceTotal += termValues.reduce((sum, value) => sum + value, 0);
      }
    });

    const result: RollResult = {
      label,
      formula: formatFormula(dice, modifier, mode, d20Index),
      dice: dice.map((term, index) => ({ ...term, values: values[index]! })),
      modifier,
      total: diceTotal + modifier,
      kind,
      mode,
      critical,
      ...(d20Index >= 0 ? { natural: natural ?? values[d20Index]![0] } : {}),
      time: Date.now(),
    };
    const display = waitForDisplay();
    showRoll(displayResult ?? result);
    await display;
    return result;
  } finally {
    completeCurrentRoll();
    notifyActivity(false);
  }
}

async function getRollValues(dice: DiceTerm[]): Promise<number[][]> {
  if (!dice.length || !diceDriver) return secureRandomValues(dice);

  const controller = new AbortController();
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    const driverResult = diceDriver(
      dice.map(({ qty, sides }) => ({ qty, sides })),
      controller.signal,
    );
    const rawValues = await Promise.race([
      driverResult,
      new Promise<never>((_, reject) => {
        timeout = setTimeout(() => {
          controller.abort();
          reject(new Error("A 3D kockadobás túllépte az időkorlátot."));
        }, DICE_TIMEOUT_MS);
      }),
    ]);
    validateValues(dice, rawValues);
    return rawValues;
  } catch (error) {
    controller.abort();
    console.error("A 3D kockadobás nem sikerült; véletlen dobás használata.", error);
    return secureRandomValues(dice);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

function validateValues(dice: DiceTerm[], values: number[][]): void {
  if (
    values.length !== dice.length ||
    dice.some((term, index) => {
      const result = values[index];
      return (
        !result ||
        result.length !== term.qty ||
        result.some((value) => !Number.isInteger(value) || value < 1 || value > term.sides)
      );
    })
  ) {
    throw new Error("A kockadobás eredménye érvénytelen.");
  }
}

function waitForDisplay(): Promise<void> {
  if (displayListeners === 0) return Promise.resolve();
  return new Promise((resolve) => {
    const timeout: ReturnType<typeof setTimeout> = setTimeout(finish, DISPLAY_TIMEOUT_MS);
    function finish() {
      if (activeRollRelease !== finish) return;
      activeRollRelease = null;
      clearTimeout(timeout);
      resolve();
    }
    activeRollRelease = finish;
  });
}

function notifyActivity(active: boolean): void {
  for (const listener of activityListeners) listener(active);
}

function formatFormula(
  dice: DiceTerm[],
  modifier: number,
  mode: RollMode,
  d20Index: number,
): string {
  const terms = dice.map((term, index) =>
    index === d20Index && mode !== "normal"
      ? `2d20${mode === "advantage" ? "kh1" : "kl1"}`
      : `${term.qty}d${term.sides}`,
  );
  const formula = terms.join("+");
  if (modifier === 0) return formula || "0";
  return `${formula}${modifier > 0 ? "+" : ""}${modifier}`;
}

export function secureRandomValues(dice: DiceTerm[]): number[][] {
  return dice.map(({ qty, sides }) => {
    const values = new Uint32Array(qty);
    globalThis.crypto.getRandomValues(values);
    return Array.from(values, (value) => (value % sides) + 1);
  });
}
