// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RoomThemePicker } from "./RoomThemePicker";

afterEach(cleanup);
describe("room theme picker",()=>{
  it("does not render a theme toggle for players",()=>{
    render(<RoomThemePicker role="player" value="hearth" onChange={vi.fn()}/>);
    expect(screen.queryByRole("button",{name:"Szobatéma"})).toBeNull();
  });
  it("shows all five choices, selected state and applies a DM choice",()=>{
    const change=vi.fn();
    render(<RoomThemePicker role="dm" value="hearth" onChange={change}/>);
    fireEvent.click(screen.getByRole("button",{name:"Szobatéma"}));
    expect(screen.getAllByRole("button",{pressed:true})).toHaveLength(1);
    expect(screen.getByRole("button",{name:/Kandallós szoba/}).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button",{name:/Druida liget/}));
    expect(change).toHaveBeenCalledWith("druid-grove");
    fireEvent.keyDown(screen.getByRole("region",{name:"Szobatémák"}),{key:"Escape"});
    expect(screen.queryByRole("region",{name:"Szobatémák"})).toBeNull();
  });
  it("blocks selection while the campaign is loading or saving",()=>{
    const change=vi.fn();
    render(<RoomThemePicker role="dm" value="hearth" onChange={change} busy notice="Betöltés"/>);
    fireEvent.click(screen.getByRole("button",{name:"Szobatéma"}));
    fireEvent.click(screen.getByRole("button",{name:/Sötét cella/}));
    expect(change).not.toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toBe("Betöltés");
  });
});
