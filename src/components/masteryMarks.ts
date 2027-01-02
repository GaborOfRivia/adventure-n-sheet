import type {MapToken} from "./battlemapTokens";
export const labels:Record<string,string>={slow:"−10 láb",sap:"Gyengítés",topple:"Földön",vex:"Zavarás",numb:"Dermesztés"};
export function markTarget(t:MapToken,id:string,damage:number,expected?:number):MapToken|undefined{
 if(t.invisible||t.illusion)return;
 if(id==="graze"){
  const hp=t.encounter?.current;
  if(hp===undefined||hp!==expected||hp<=0||!Number.isSafeInteger(damage)||damage<=0)return;
  return {...t,encounter:{...t.encounter,current:Math.max(0,hp-damage)}};
 }
 if(!Object.hasOwn(labels,id)||t.masteryMarks?.includes(id))return;
 return {...t,masteryMarks:[...t.masteryMarks??[],id]};
}
