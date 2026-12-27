// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useRoomTheme } from "./useRoomTheme";

const api=vi.hoisted(()=>({read:vi.fn(),save:vi.fn(),subscribe:vi.fn()}));
vi.mock("./roomThemeClient",()=>({getRoomThemeClient:()=>api}));

describe("campaign room theme",()=>{
  const values = new Map<string,string>();
  const listeners = new Map<string,Set<()=>void>>();
  const refresh=(id:string)=>listeners.get(id)?.forEach(f=>f());
  beforeEach(()=>{
    values.clear();listeners.clear();vi.resetAllMocks();
    api.read.mockImplementation(async (id:string)=>values.get(id)??"hearth");
    api.save.mockImplementation(async (id:string,_role:string,theme:string)=>{values.set(id,theme);refresh(id);});
    api.subscribe.mockImplementation((id:string,f:()=>void)=>{
      const set=listeners.get(id)??new Set<()=>void>();set.add(f);listeners.set(id,set);
      return ()=>set.delete(f);
    });
  });
  afterEach(cleanup);
  it("updates both clients, restores the stored selection, and isolates campaigns",async()=>{
    const dm=renderHook(()=>useRoomTheme("one","dm"));
    const player=renderHook(()=>useRoomTheme("one","player"));
    const other=renderHook(()=>useRoomTheme("two","player"));
    await waitFor(()=>expect(dm.result.current.ready&&player.result.current.ready&&other.result.current.ready).toBe(true));
    act(()=>dm.result.current.select("druid-grove"));
    expect(dm.result.current.theme.id).toBe("druid-grove");
    await waitFor(()=>expect(player.result.current.theme.id).toBe("druid-grove"));
    expect(other.result.current.theme.id).toBe("hearth");
    expect(api.save).toHaveBeenCalledWith("one","dm","druid-grove");
    player.unmount();
    const reconnect=renderHook(()=>useRoomTheme("one","player"));
    await waitFor(()=>expect(reconnect.result.current.theme.id).toBe("druid-grove"));
  });
  it("rejects player writes and invalid theme IDs before calling the client",async()=>{
    const player=renderHook(()=>useRoomTheme("one","player"));
    const dm=renderHook(()=>useRoomTheme("one","dm"));
    await waitFor(()=>expect(player.result.current.ready&&dm.result.current.ready).toBe(true));
    act(()=>{player.result.current.select("cell");dm.result.current.select("invalid");});
    expect(api.save).not.toHaveBeenCalled();
    expect(player.result.current.theme.id).toBe("hearth");
  });
  it("rolls back optimistic changes if persistence fails",async()=>{
    api.save.mockRejectedValueOnce(new Error("denied"));
    const dm=renderHook(()=>useRoomTheme("one","dm"));
    await waitFor(()=>expect(dm.result.current.ready).toBe(true));
    act(()=>dm.result.current.select("cell"));
    await waitFor(()=>expect(dm.result.current.notice).toContain("nem menthető"));
    expect(dm.result.current.theme.id).toBe("hearth");
    expect(dm.result.current.busy).toBe(false);
  });
  it("discards reads from an earlier campaign and unsubscribes",async()=>{
    let resolve!: (id:string)=>void;
    api.read.mockImplementationOnce(()=>new Promise<string>(r=>{resolve=r;}));
    const hook=renderHook(({id})=>useRoomTheme(id,"player"),{initialProps:{id:"one"}});
    values.set("two","high-fantasy");
    hook.rerender({id:"two"});
    await waitFor(()=>expect(hook.result.current.theme.id).toBe("high-fantasy"));
    await act(async()=>resolve("cell"));
    expect(hook.result.current.theme.id).toBe("high-fantasy");
    expect(listeners.get("one")?.size).toBe(0);
  });
  it("supports local play without accessing campaign storage",()=>{
    const dm=renderHook(()=>useRoomTheme(undefined,"dm"));
    act(()=>dm.result.current.select("cell"));
    expect(dm.result.current.theme.id).toBe("cell");
    expect(api.read).not.toHaveBeenCalled();
    expect(api.save).not.toHaveBeenCalled();
  });
});
