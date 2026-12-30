import type {MapToken} from "./battlemapTokens";

export const includedNames=["Myna","Mivera"] as const;
export type IncludedName=typeof includedNames[number];
export function isIncluded(name:string):name is IncludedName{
  return includedNames.some(n=>n===name);
}

const cache=new Map<IncludedName,Promise<MapToken>>();
export function includedMini(name:IncludedName):Promise<MapToken>{
  const loaded=cache.get(name);
  if(loaded)return loaded;
  const task=(async():Promise<MapToken>=>{
    const [response,{importMini}]=await Promise.all([
      fetch("/models/"+name+".glb"+(name==="Myna"?"?v=2":"")),import("./importMini")
    ]);
    if(!response.ok)throw Error(name);
    const file=new File([await response.blob()],name+".glb",{type:"model/gltf-binary"});
    return {...await importMini(file),id:"included-"+name,category:"Hős"};
  })().catch(error=>{cache.delete(name);throw error});
  cache.set(name,task);
  return task;
}
