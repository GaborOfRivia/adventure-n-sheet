import { afterEach, describe, expect, it, vi } from "vitest";
import {
  completeCurrentRoll,
  registerDiceDriver,
  registerRollDisplay,
  roll,
  subscribeToRolls,
  type RollResult,
} from "./roller";

describe("standalone dice roller", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("keeps the higher d20 for advantage and publishes a serializable result", async () => {
    const driver = vi.fn(async () => [[4, 19]]);
    const unregister = registerDiceDriver(driver);
    let shown: RollResult | undefined;
    const unsubscribe = subscribeToRolls((result) => {
      shown = result;
    });

    const result = await roll("1d20+5", "Ügyesség próba", {
      kind: "check",
      mode: "advantage",
    });

    expect(driver).toHaveBeenCalledWith([{ qty: 2, sides: 20 }], expect.any(AbortSignal));
    expect(result).toMatchObject({
      label: "Ügyesség próba",
      formula: "2d20kh1+5",
      modifier: 5,
      total: 24,
      natural: 19,
    });
    expect(JSON.parse(JSON.stringify(shown))).toEqual(result);
    unsubscribe();
    unregister();
  });

  it("can display an authoritative result while returning the local roll", async () => {
    const unregister = registerDiceDriver(async () => [[8]]);
    const displayedResult: RollResult = {
      label: "Másik játékos · Támadás",
      formula: "1d20+2",
      dice: [{ qty: 1, sides: 20, values: [17] }],
      modifier: 2,
      total: 19,
      kind: "attack",
      mode: "normal",
      critical: false,
      natural: 17,
      time: Date.now(),
    };
    let shown: RollResult | undefined;
    const unsubscribe = subscribeToRolls((result) => {
      shown = result;
    });

    const result = await roll("1d20+2", "Támadás", { displayResult: displayedResult });

    expect(result.total).toBe(10);
    expect(shown).toEqual(displayedResult);
    unsubscribe();
    unregister();
  });

  it("doubles damage dice on a critical hit without doubling the modifier", async () => {
    const unregister = registerDiceDriver(async () => [[3, 5]]);

    const result = await roll("1d8+4", "Hosszúkard sebzése", {
      kind: "damage",
      critical: true,
    });

    expect(result.formula).toBe("2d8+4");
    expect(result.dice).toEqual([{ qty: 2, sides: 8, values: [3, 5] }]);
    expect(result.total).toBe(12);
    unregister();
  });

  it("runs queued rolls one at a time through the display lifetime", async () => {
    const driver = vi.fn(async () => [[8]]);
    const unregisterDriver = registerDiceDriver(driver);
    const unregisterDisplay = registerRollDisplay();
    const first = roll("1d20", "Első dobás");
    const second = roll("1d20", "Második dobás");

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(driver).toHaveBeenCalledTimes(1);
    completeCurrentRoll();

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(driver).toHaveBeenCalledTimes(2);
    completeCurrentRoll();
    await Promise.all([first, second]);

    unregisterDisplay();
    unregisterDriver();
  });

  it("logs a 3D failure and still returns a random result", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const unregister = registerDiceDriver(async () => {
      throw new Error("WebGL unavailable");
    });

    const result = await roll("1d20+2", "Próbadobás");

    expect(result.total).toBeGreaterThanOrEqual(3);
    expect(result.total).toBeLessThanOrEqual(22);
    expect(error).toHaveBeenCalledWith(
      "A 3D kockadobás nem sikerült; véletlen dobás használata.",
      expect.any(Error),
    );
    unregister();
  });

  it("falls back after the 3D driver times out", async () => {
    vi.useFakeTimers();
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const driver = vi.fn(() => new Promise<number[][]>(() => undefined));
    const unregister = registerDiceDriver(driver);
    const pending = roll("1d20", "Időkorlátos dobás");

    await vi.advanceTimersByTimeAsync(8000);
    const result = await pending;

    expect(driver).toHaveBeenCalledOnce();
    expect(result.total).toBeGreaterThanOrEqual(1);
    expect(result.total).toBeLessThanOrEqual(20);
    expect(error).toHaveBeenCalled();
    unregister();
  });
});

it("substitutes Portent without rolling a d20 and preserves bonus dice and modifiers",async()=>{
 const driver=vi.fn(async()=>[[3]]);
 const unregister=registerDiceDriver(driver);
 try{
   const result=await roll("1d20+1d4+5","Jóslat",{kind:"attack",mode:"disadvantage",portent:20});
   expect(driver).toHaveBeenCalledWith([{qty:1,sides:4}],expect.any(AbortSignal));
   expect(result).toMatchObject({total:28,natural:20,mode:"normal"});
   expect(result.dice[0].values).toEqual([20]);
   const save=await roll("1d20-1","Mentő",{kind:"save",mode:"advantage",portent:1});
   expect(save.total).toBe(0);
   expect(driver).toHaveBeenCalledTimes(1);
   expect(()=>roll("1d20","Sebzés",{kind:"damage",portent:5})).toThrow();
   expect(()=>roll("1d20","Próba",{portent:21})).toThrow();
 }finally{unregister();}
});
