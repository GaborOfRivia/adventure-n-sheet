// @vitest-environment jsdom
import {describe,it,expect,vi,beforeEach} from "vitest";
import {createMapWorkspaceSync,type MapSyncState} from "./mapWorkspaceSync";
import {WorkspaceMapConflict,type MapSnapshot,type MapWorkspaceClient} from "./mapWorkspaceClient";
import {readLocalMap,saveLocalMap,type StoredMap} from "../components/battlemapStorage";
import {DEFAULT_DEPTH,type FloorBook} from "../components/battlemapFloors";
vi.mock("../components/battlemapStorage",()=>({readLocalMap:vi.fn(),saveLocalMap:vi.fn(async()=>{})}));
const user="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const floor=(id:string)=>({id,name:id+".png",kind:"image" as const,blob:new Blob(["png"],{type:"image/png"}),level:0,label:"Földszint",width:100,height:100,offsetX:0,offsetY:0});
function map(id:string):StoredMap{const f=floor(id),book:FloorBook={floors:[f],activeId:id,depth:DEFAULT_DEPTH,portals:[]};return {...f,book};}
const snap=(revision:string,id:string):MapSnapshot=>({revision,manifest:{activeId:id,depth:DEFAULT_DEPTH,portals:[],floors:[{...floor(id),path:user+"/personal/asset",bytes:3,mime:"image/png"}]}});
const tick=async()=>{for(let i=0;i<15;i++)await Promise.resolve();};
beforeEach(()=>{vi.clearAllMocks();vi.mocked(readLocalMap).mockResolvedValue(undefined);});

function fixture(remote:MapSnapshot|null,legacy?:StoredMap){
  let current=remote,callback=()=>{};
  const states:MapSyncState[]=[],maps:(StoredMap|undefined)[]=[];
  vi.mocked(readLocalMap).mockImplementation(async(_scope,id)=>id?undefined:legacy);
  const api:MapWorkspaceClient={user,scope:"personal",
    read:vi.fn(async()=>current),
    materialize:vi.fn(async s=>({...map(s.manifest.activeId),cloudRevision:s.revision,cloudDirty:false})),
    save:vi.fn(async(m,base)=>{
      if(base?.revision!==current?.revision)throw new WorkspaceMapConflict();
      current=snap("revision-"+(current?.revision??"new"),m.book!.activeId);return current;
    }),
    subscribe:vi.fn(refresh=>{callback=refresh;return ()=>{};})
  };
  const controller=createMapWorkspaceSync({onState:s=>states.push(s),onMap:m=>maps.push(m),canApply:()=>true,connect:async()=>api});
  return {controller,states,maps,api,change:(s:MapSnapshot)=>{current=s;callback();},last:()=>states.at(-1)?.phase};
}
describe("private workspace sync lifecycle",()=>{
  it("does not automatically publish a pre-existing browser map; explicit seed is account-scoped",async()=>{
    const f=fixture(null,map("laptop"));try{
      await f.controller.start();expect(f.last()).toBe("legacy");expect(f.api.save).not.toHaveBeenCalled();
      await f.controller.seed();await tick();expect(f.last()).toBe("saved");
      expect(f.api.save).toHaveBeenCalledWith(expect.objectContaining({name:"laptop.png"}),null,false);
      expect(saveLocalMap).toHaveBeenCalledWith(expect.objectContaining({cloudDirty:false}),undefined,user);
    }finally{f.controller.dispose();}
  });
  it("prefers an existing account cloud copy and applies a remote change without publishing it",async()=>{
    const f=fixture(snap("r1","cloud"),map("different-phone"));try{
      await f.controller.start();expect(f.maps.at(-1)?.name).toBe("cloud.png");expect(f.last()).toBe("saved");
      f.change(snap("r2","new-floor"));await tick();
      expect(f.maps.at(-1)?.name).toBe("new-floor.png");expect(f.api.save).not.toHaveBeenCalled();
    }finally{f.controller.dispose();}
  });
  it("detects stale local edits, keeps the map, and backs it up before choosing the cloud copy",async()=>{
    const f=fixture(snap("r1","cloud"));try{
      await f.controller.start();
      vi.mocked(f.api.save).mockRejectedValueOnce(new WorkspaceMapConflict());
      await f.controller.save(map("unsent"));await tick();expect(f.last()).toBe("conflict");
      f.change(snap("r2","remote"));
      await f.controller.chooseCloud();expect(f.maps.at(-1)?.name).toBe("remote.png");
      expect(saveLocalMap).toHaveBeenCalledWith(expect.objectContaining({name:"unsent.png"}),"backup:personal",user);
      expect(f.last()).toBe("saved");
    }finally{f.controller.dispose();}
  });
  it("shows an unsaved edit immediately while its local cache write is pending",async()=>{
    const f=fixture(null);try{
      await f.controller.start();expect(f.last()).toBe("saved");
      let release!:()=>void;
      vi.mocked(saveLocalMap).mockImplementationOnce(()=>new Promise<void>(resolve=>{release=resolve;}));
      const saving=f.controller.save(map("new-floor"));
      expect(f.last()).toBe("saving");
      await tick();expect(f.api.save).not.toHaveBeenCalled();
      release();await saving;await tick();
      expect(f.api.save).toHaveBeenCalledTimes(1);expect(f.last()).toBe("saved");
    }finally{f.controller.dispose();}
  });
  it("preserves standalone local mode without cloud services",async()=>{
    const states:MapSyncState[]=[],first=map("offline");
    vi.mocked(readLocalMap).mockResolvedValue(first);
    const c=createMapWorkspaceSync({connect:async()=>null,scope:"campaign",onMap:m=>expect(m).toBe(first),onState:s=>states.push(s),canApply:()=>true});
    try{await c.start();expect(states.at(-1)?.phase).toBe("local");await c.save(first);expect(saveLocalMap).toHaveBeenCalledWith(first,"campaign");}finally{c.dispose();}
  });
});
