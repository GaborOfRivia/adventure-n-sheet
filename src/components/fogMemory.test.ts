import {describe,it,expect,vi} from "vitest";
import {createFogMemoryStore,fogMemoryKey,isFogMemory} from "./fogMemory";
const png=(name:string)=>new Blob([name],{type:"image/png"});
const key=fogMemoryKey("campaign","player","floor");
describe("private exploration memory",()=>{
  it("isolates campaigns, players and floors without delimiter collisions",()=>{
    expect(new Set([key,fogMemoryKey("campaign2","player","floor"),fogMemoryKey("campaign","player2","floor"),fogMemoryKey("campaign","player","floor2"),fogMemoryKey("campaign,player","floor","")]).size).toBe(5);
    expect(fogMemoryKey("a:b","c","d")).not.toBe(fogMemoryKey("a","b:c","d"));
  });
  it("stores different explored images independently and reloads them",async()=>{
    const records=new Map<string,Blob>();
    const storage={read:async(k:string)=>records.get(k),write:async(k:string,b:Blob)=>{records.set(k,b);}};
    const first=createFogMemoryStore(storage),a=png("first"),b=png("second"),other=fogMemoryKey("campaign","other","floor");
    expect(await first.commit(key,a)).toBe(true);
    expect(await first.commit(other,b)).toBe(true);
    const reloaded=createFogMemoryStore(storage);
    expect(await reloaded.read(key)).toBe(a);
    expect(await reloaded.read(other)).toBe(b);
    expect(await reloaded.read(fogMemoryKey("campaign","player","other-floor"))).toBeUndefined();
    const reset=png("only current");
    await reloaded.commit(key,reset);
    expect(await first.read(key)).toBe(reset);
    expect(await first.read(other)).toBe(b);
  });
  it("uses a scoped in-memory fallback if browser storage is blocked",async()=>{
    const storage={read:vi.fn(async()=>{throw new Error("blocked");}),write:vi.fn(async()=>{throw new Error("quota");})};
    const store=createFogMemoryStore(storage),a=png("first");
    expect(await store.commit(key,a)).toBe(false);
    expect(await store.read(key)).toBe(a);
    expect(await store.read(fogMemoryKey("campaign","other","floor"))).toBeUndefined();
  });
  it("rejects non-PNG and empty memory payloads",async()=>{
    const storage={read:vi.fn(async()=>undefined),write:vi.fn(async()=>{})};
    const store=createFogMemoryStore(storage);
    expect(isFogMemory(new Blob([],{type:"image/png"}))).toBe(false);
    expect(await store.commit(key,new Blob(["x"],{type:"image/jpeg"}))).toBe(false);
    expect(storage.write).not.toHaveBeenCalled();
  });
});
