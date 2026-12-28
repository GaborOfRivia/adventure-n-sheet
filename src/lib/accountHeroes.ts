import {getOnlineAuthClient} from "./onlineAuthClient";
import type {Character} from "./character";

export type HeroRow={id:string;owner_id:string;revision:number;sheet:Character};
type Active=HeroRow & {dirty:boolean;error:string;pending?:Promise<void>;fresh:boolean};
let current:Active|null=null;
const notify=()=>window.dispatchEvent(new Event("ans-sheet-sync"));
export const activeHero=()=>current;
export function chooseHero(row:HeroRow|null,fresh=false){
  current=row?{...row,fresh,dirty:false,error:""}:null;
  notify();
}
export function startCharacterEditor(){
  if(!current?.fresh)return false;
  current.fresh=false;
  return true;
}
export function syncHero(){
  const item=current;
  if(!item||!item.dirty)return Promise.resolve();
  if(item.pending)return item.pending;
  item.error="";
  item.pending=Promise.resolve().then(async()=>{
    const db=getOnlineAuthClient();
    if(!db)throw Error();
    while(item.dirty&&current===item){
      const sheet=item.sheet;
      const {error,data}=await db.from("ans_characters").update({sheet,revision:item.revision+1})
        .eq("owner_id",item.owner_id).eq("id",item.id).eq("revision",item.revision).select("revision").maybeSingle();
      if(error)throw error;
      if(!data){item.error="A lap máshol megváltozott vagy törölték. A módosításaid nincsenek mentve.";break;}
      item.revision=data.revision;
      item.dirty=sheet!==item.sheet;
    }
  }).catch(()=>{item.error="A karakter mentése nem sikerült.";}).finally(()=>{item.pending=undefined;notify();});
  notify();
  return item.pending;
}
export function writeHero(sheet:Character){
  if(!current)return false;
  if(JSON.stringify(sheet)===JSON.stringify(current.sheet))return true;
  current.sheet=sheet;current.dirty=true;
  void syncHero();
  return true;
}
