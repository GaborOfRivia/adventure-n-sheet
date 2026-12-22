// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { defaultCharacter, type Character } from "@/lib/character";
import { BUILTIN_CONTENT } from "@/lib/content";
import { consumeEldritchKnightAttack } from "@/lib/eldritch-knight-war-magic";
import { EldritchKnightWarMagic } from "./EldritchKnightWarMagic";

afterEach(cleanup);
const spells = BUILTIN_CONTENT.spells;
const fire = spells.find(spell => spell.id === "fire-bolt")!;
const pc = (extra: Partial<Character> = {}): Character => ({
  ...defaultCharacter(), classId: "fighter", level: 7, classLevels: [{ classId: "fighter", level: 7 }],
  subclasses: { fighter: "eldritch-knight" }, hp: { current: 20, max: 20, temp: 0 },
  fighterChampionTurnStarted: true, fighterEldritchKnightCantripIds: ["fire-bolt", "mending"], ...extra,
});
const props = () => ({ character: pc(), spells, source: "normal" as const, busy: false, onSourceChange: vi.fn(), onCast: vi.fn(), onManualAttack: vi.fn() });

describe("War Magic combat controls", () => {
  it("offers only eligible learned cantrips and submits the cast as an attack replacement", () => {
    const p = props();
    render(<EldritchKnightWarMagic {...p} />);
    const picker = screen.getByLabelText("Varázstrükk a támadás helyett");
    expect(within(picker).getAllByRole("option").map(option => (option as HTMLOptionElement).value)).toEqual(["", "fire-bolt"]);
    const button = screen.getByRole("button", { name: "Elmondás · 1 támadás helyett" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    fireEvent.change(picker, { target: { value: "fire-bolt" } });
    expect(button.disabled).toBe(false);
    fireEvent.click(button);
    expect(p.onCast).toHaveBeenCalledWith(fire, "normal");
  });
  it("disables a second cantrip after the first without disabling the remaining attack", () => {
    const p = props();
    const { rerender } = render(<EldritchKnightWarMagic {...p} />);
    fireEvent.change(screen.getByLabelText("Varázstrükk a támadás helyett"), { target: { value: "fire-bolt" } });
    rerender(<EldritchKnightWarMagic {...p} character={consumeEldritchKnightAttack(p.character, "normal", fire)} />);
    expect((screen.getByRole("button", { name: "Elmondás · 1 támadás helyett" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Más, kézzel kezelt támadás jelölése" }) as HTMLButtonElement).disabled).toBe(false);
    expect(screen.getByText(/1\/2 támadás felhasználva/)).toBeTruthy();
  });
  it("exposes the separate Action Surge source only after activation", () => {
    const p = props();
    const { rerender } = render(<EldritchKnightWarMagic {...p} />);
    expect(screen.queryByRole("option", { name: "Akcióhullám · Támadás akció" })).toBeNull();
    rerender(<EldritchKnightWarMagic {...p} character={pc({ fighterActionSurgeUsedThisTurn: true })} source="surge" />);
    expect(screen.getByRole("option", { name: "Akcióhullám · Támadás akció" })).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Varázstrükk a támadás helyett"), { target: { value: "fire-bolt" } });
    fireEvent.click(screen.getByRole("button", { name: "Elmondás · 1 támadás helyett" }));
    expect(p.onCast).toHaveBeenCalledWith(fire, "surge");
  });
  it("does not offer spell replacement for exceptional extra attacks or outside the own turn", () => {
    const p = props();
    const { rerender } = render(<EldritchKnightWarMagic {...p} source="extra" />);
    expect(screen.queryByRole("button", { name: "Elmondás · 1 támadás helyett" })).toBeNull();
    rerender(<EldritchKnightWarMagic {...p} character={pc({ fighterChampionTurnStarted: false })} />);
    fireEvent.change(screen.getByLabelText("Varázstrükk a támadás helyett"), { target: { value: "fire-bolt" } });
    expect((screen.getByRole("button", { name: "Elmondás · 1 támadás helyett" }) as HTMLButtonElement).disabled).toBe(true);
  });
});
