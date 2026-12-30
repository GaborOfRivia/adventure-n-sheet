import {readLocalMap,saveLocalMap,type StoredMap} from "../components/battlemapStorage";
import {connectMapWorkspace,WorkspaceMapConflict,WorkspaceMapSizeError,type MapSnapshot,type MapWorkspaceClient} from "./mapWorkspaceClient";

export type MapSyncPhase="loading"|"local"|"legacy"|"saved"|"saving"|"offline"|"conflict"|"size";
export type MapSyncState={phase:MapSyncPhase;ready:boolean;notice:string};
const notices:Record<MapSyncPhase,string>={
  loading:"Felhős térkép ellenőrzése…",local:"",
  legacy:"Ez a térkép még csak ezen az eszközön van. A megfelelő eszközről mentsd a felhőbe.",
  saved:"Felhővel szinkronizálva",saving:"Térkép mentése a felhőbe…",
  offline:"A felhő nem érhető el. A helyi példány megmarad.",
  conflict:"Másik eszközön is módosult a térkép. Válassz példányt; egyik sem lesz automatikusan felülírva.",
  size:"A felhőbe egyenként legfeljebb 50 MB-os, támogatott térképfájlok menthetők. A helyi példány megmarad."
};
type Options={scope?:string|undefined;onMap:(map:StoredMap|undefined)=>void;onState:(state:MapSyncState)=>void;canApply:()=>boolean;connect?:typeof connectMapWorkspace};

/** Owns the private manifest revision, cache, migration and reconnect lifecycle.
 * Only explicit map edits are saved; remote reads never publish to the live VTT. */
export function createMapWorkspaceSync({scope,onMap,onState,canApply,connect=connectMapWorkspace}:Options){
  let api:MapWorkspaceClient|null=null,base:MapSnapshot|null=null,revision:string|undefined;
  let alive=true,ready=false,known=false,dirty=false,legacy=false,conflict=false,saving=false,reading=false,blocked=false;
  let cacheFailed=false;
  let generation=0,current:StoredMap|undefined,unsubscribe=()=>{},localQueue=Promise.resolve();
  let interval:number|undefined;
  const state=(phase:MapSyncPhase,notice=notices[phase])=>{if(alive)onState({phase,ready,notice:cacheFailed&&(phase==="offline"||phase==="size"||phase==="conflict")?notice+" A helyi mentés sem sikerült; ne zárd be a munkamenetet.":notice});};
  const legacyRead=()=>scope?readLocalMap(scope):readLocalMap();
  function persist(map:StoredMap,account=true){
    const value=api&&account?{...map,cloudRevision:revision,cloudDirty:dirty,cloudLegacy:legacy}:map;
    const user=api&&account?api.user:undefined;
    localQueue=localQueue.catch(()=>{}).then(async()=>{
      if(account&&current!==map)return;
      try{await (user?saveLocalMap(value,scope,user):scope?saveLocalMap(value,scope):saveLocalMap(value));cacheFailed=false;}
      catch(error){cacheFailed=true;throw error;}
    });
    return localQueue;
  }
  async function cache(map:StoredMap){try{await persist(map);}catch{/* Cloud can still be authoritative when local storage is unavailable. */}}
  function apply(map:StoredMap|undefined){current=map;if(alive)onMap(map);}
  async function flush(reuse=true){
    if(!api||!known||!dirty||legacy||saving||conflict||blocked||!current)return;
    saving=true;
    state("saving");
    try{
      while(dirty&&current&&!legacy&&!conflict){
        const target:StoredMap=current;
        const saved=await api.save(target,base,reuse);
        base=saved;revision=saved.revision;reuse=true;
        if(current===target)dirty=false;
        if(current)await cache(current);
      }
      state("saved");
    }catch(error){
      if(error instanceof WorkspaceMapConflict){conflict=true;known=false;state("conflict");}
      else if(error instanceof WorkspaceMapSizeError){blocked=true;state("size",error.message.includes("256 KiB")?error.message:undefined);}
      else{known=false;state("offline");}
    }finally{saving=false;}
  }
  async function refresh(){
    if(!alive||!api||reading||saving||conflict||blocked||!canApply())return;
    reading=true;const request=generation;
    try{
      const latest=await api.read();
      if(!alive||request!==generation||saving||!canApply())return;
      if(dirty){
        if(latest?.revision!==revision){conflict=true;known=false;state("conflict");return;}
        base=latest;known=true;
        if(legacy)state("legacy");else void flush();
      }else if(latest){
        if(latest.revision!==revision||!current||legacy){
          const next=await api.materialize(latest,current,base);
          if(!alive||request!==generation||saving||!canApply())return;
          base=latest;revision=latest.revision;known=true;legacy=false;apply(next);await cache(next);
        }else{base=latest;known=true;}
        state("saved");
      }else{
        base=null;known=true;
        // A missing remote row must not erase a local or previously cached book.
        if(current){legacy=true;revision=undefined;state("legacy");}
        else state("saved");
      }
    }catch{known=false;state("offline");}
    finally{reading=false;}
  }
  async function start(){
    state("loading");
    try{api=await connect(scope);}catch{/* No network/session yet: preserve the existing local workflow. */}
    if(!alive)return;
    if(!api){
      try{const map=await legacyRead();if(!alive)return;ready=true;apply(map);state("local");}
      catch{ready=true;state("local","A helyi térképtár nem elérhető. Új térkép továbbra is megnyitható.");}
      return;
    }
    let cached:StoredMap|undefined;
    try{cached=await readLocalMap(scope,api.user);}catch{/* Cache is optional. */}
    if(!alive)return;
    if(cached){
      current=cached;revision=cached.cloudRevision;dirty=!!cached.cloudDirty;legacy=!!cached.cloudLegacy;
    }
    try{
      const latest=await api.read();
      if(!alive)return;
      if(latest&&dirty&&latest.revision!==revision){
        conflict=true;known=false;ready=true;apply(cached);state("conflict");
      }else if(latest&&!dirty){
        const map=await api.materialize(latest,cached);
        if(!alive)return;
        base=latest;revision=latest.revision;known=true;legacy=false;ready=true;apply(map);await cache(map);state("saved");
      }else{
        base=latest;known=true;
        if(!cached&&!latest){
          try{cached=await legacyRead();}catch{/* Optional old browser store. */}
          if(cached){legacy=true;revision=undefined;}
        }
        if(!alive)return;
        ready=true;apply(cached);
        if(legacy||cached&&!latest&&!dirty){legacy=true;state("legacy");}
        else if(dirty)void flush();
        else state("saved");
      }
    }catch{
      if(!alive)return;
      known=false;ready=true;
      if(!cached){try{cached=await legacyRead();if(cached)legacy=true;}catch{/* No cache. */}}
      if(!alive)return;
      apply(cached);state("offline");
    }
    if(!alive)return;
    unsubscribe=api.subscribe(()=>{void refresh();});
    interval=window.setInterval(()=>{void refresh();},15000);
    window.addEventListener("online",refresh);window.addEventListener("focus",refresh);
  }
  async function save(map:StoredMap){
    generation++;current=map;
    if(!api){await persist(map);return;}
    dirty=true;blocked=false;
    // Do not advertise the previous revision as saved while the new edit is
    // waiting for IndexedDB or its subsequent cloud commit.
    if(conflict)state("conflict");else if(legacy)state("legacy");else if(known)state("saving");else state("offline");
    try{await persist(map);}catch{/* Still try saving to the cloud. */}
    if(conflict){state("conflict");return;}
    if(legacy){state("legacy");return;}
    if(known)void flush();else {state("offline");void refresh();}
  }
  async function seed(){
    if(!api||!current||saving||reading||conflict)return;
    reading=true;const request=generation;
    try{
      const latest=await api.read();
      if(!alive||request!==generation)return;
      // The first browser may have already seeded another machine's map.
      if(latest){conflict=true;dirty=true;await cache(current);state("conflict");return;}
      base=null;revision=undefined;known=true;legacy=false;dirty=true;blocked=false;await cache(current);void flush(false);
    }catch{state("offline");}finally{reading=false;}
  }
  async function chooseCloud(){
    if(!api||saving||reading||!conflict||!canApply())return;
    reading=true;const request=generation;
    try{
      const latest=await api.read();if(!latest)throw Error("Missing cloud workspace");
      const next=await api.materialize(latest);
      if(!alive||request!==generation||!canApply())return;
      // Preserve the unsynchronized map under a separate account-private backup key.
      if(current)await saveLocalMap(current,"backup:"+(scope??"personal"),api.user);
      if(!alive||request!==generation)return;
      base=latest;revision=latest.revision;known=true;dirty=false;legacy=false;conflict=false;blocked=false;
      apply(next);await cache(next);state("saved");
    }catch{state("conflict","A felhős példány nem tölthető be. A helyi térkép nem változott.");}
    finally{reading=false;}
  }
  async function chooseLocal(){
    if(!api||!current||saving||reading||!conflict)return;
    reading=true;const request=generation;
    try{
      const latest=await api.read();if(!alive||request!==generation)return;
      // User explicitly chose this copy. A second concurrent change still fails CAS.
      base=latest;revision=latest?.revision;known=true;dirty=true;legacy=false;conflict=false;blocked=false;
      await cache(current);void flush(false);
    }catch{state("conflict","A felhős példány nem ellenőrizhető. A helyi térkép nem változott.");}finally{reading=false;}
  }
  return {start,save,seed,chooseCloud,chooseLocal,retry:()=>{blocked=false;void refresh();},dispose(){
    alive=false;unsubscribe();if(interval!==undefined)window.clearInterval(interval);
    window.removeEventListener("online",refresh);window.removeEventListener("focus",refresh);
  }};
}
