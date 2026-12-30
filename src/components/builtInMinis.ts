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
    return {...await importMini(file),glb:name,id:"included-"+name,category:"Hős"};
  })().catch(error=>{cache.delete(name);throw error});
  cache.set(name,task);
  return task;
}

export type Source=IncludedName|Blob;
export function original(t:MapToken):Source|undefined{
  if(t.glb instanceof Blob||typeof t.glb==="string"&&isIncluded(t.glb))return t.glb;
  // Older saves contain the coloured proxy only. Identify bundled models by
  // both the triangle count and the stored preview name, including renamed copies.
  if(t.top?.name==="mini-2D.png"&&t.standee?.name==="mini-allo.png"){
    if(t.model?.length===34907)return "Myna";
    if(t.model?.length===36212)return "Mivera";
  }
  if(t.model?.length===34907&&t.top?.name==="Myna.png")return "Myna";
  if(t.model?.length===36212&&t.top?.name==="Mivera.png")return "Mivera";
}
