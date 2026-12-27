const DB="ans-vtt-fog-memory",STORE="explored";
const MAX_BYTES=10*1024*1024;

// No key is assembled by concatenating potentially ambiguous user-controlled names.
export function fogMemoryKey(campaign:string,player:string,floor:string):string{
  return JSON.stringify([campaign,player,floor]);
}
export function isFogMemory(value:unknown):value is Blob{
  return value instanceof Blob&&value.type==="image/png"&&value.size>0&&value.size<=MAX_BYTES;
}
function open():Promise<IDBDatabase>{
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open(DB,1);
    req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE);};
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(new Error("Fog memory blocked"));
  });
}
async function read(key:string):Promise<Blob|undefined>{
  const db=await open();
  try{return await new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,"readonly"),req=tx.objectStore(STORE).get(key);
    req.onsuccess=()=>resolve(isFogMemory(req.result)?req.result:undefined);
    req.onerror=()=>reject(req.error);tx.onabort=()=>reject(tx.error);
  });}finally{db.close();}
}
async function write(key:string,blob:Blob):Promise<void>{
  const db=await open();
  try{await new Promise<void>((resolve,reject)=>{
    const tx=db.transaction(STORE,"readwrite");
    tx.objectStore(STORE).put(blob,key);
    tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
  });}finally{db.close();}
}
export type FogMemoryStorage={read:(key:string)=>Promise<Blob|undefined>;write:(key:string,blob:Blob)=>Promise<void>};
export function createFogMemoryStore(storage:FogMemoryStorage={read,write}){
  // Fallback when private browsing or quota prevents durable storage. Bounded and scoped.
  const fallback=new Map<string,Blob>();
  return {
    async read(key:string):Promise<Blob|undefined>{
      if(fallback.has(key))return fallback.get(key);
      try{return await storage.read(key);}catch{return undefined;}
    },
    async commit(key:string,blob:Blob):Promise<boolean>{
      if(!isFogMemory(blob))return false;
      try{await storage.write(key,blob);fallback.delete(key);return true;}
      catch{
        fallback.delete(key);fallback.set(key,blob);
        while(fallback.size>8){const oldest=fallback.keys().next().value;if(oldest===undefined)break;fallback.delete(oldest);}
        return false;
      }
    }
  };
}
