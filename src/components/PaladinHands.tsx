import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character,ConditionId} from "@/lib/character";
import {CONDITION_LABELS} from "@/lib/engine";
import {adjustHitPoints} from "@/lib/adjust-hit-points";

const pool="paladin.lay-on-hands";
const extended:ConditionId[]=["blinded","deafened","charmed","frightened","paralyzed","stunned"];
const level=(c:Character)=>c.classLevels.find(x=>x.classId==="paladin")?.level??(c.classId==="paladin"?c.level:0);
export function useHands(c:Character,max:number,hp:number,remove:ConditionId[],self:boolean){
  const n=level(c),limit=n*5;
  const left=Math.min(limit,c.resources?.featureUses?.[pool]??limit);
  const cost=hp+5*remove.length;
  if(!n||!Number.isSafeInteger(hp)||hp<0||cost<=0||cost>left||
    self&&hp>0&&hp>max-c.hp.current||new Set(remove).size!==remove.length||
    remove.some(k=>self&&!c.conditions.includes(k)||k!=="poisoned"&&(n<14||!extended.includes(k))))return c;
  const next=self&&hp?adjustHitPoints(c,max,"healing",hp):c;
  return {...next,conditions:self?next.conditions.filter(k=>!remove.includes(k)):next.conditions,
    resources:{...next.resources,featureUses:{...next.resources?.featureUses,[pool]:left-cost}}};
}

export function PaladinHands({c,max,left,change}:{c:Character;max:number;left:number;change:Dispatch<SetStateAction<Character>>}){
  const [self,target]=useState(true),[hp,setHp]=useState("0"),[remove,set]=useState<ConditionId[]>([]);
  const [notice,say]=useState("");
  const cost=Number(hp)+remove.length*5;
  const options:ConditionId[]=["poisoned",...level(c)>=14?extended:[]];
  const valid=useHands(c,max,Number(hp),remove,self)!==c;
  return <div className="ddb-inline-edit" aria-label="Kézrátétel kezelése">
    <select aria-label="Kézrátétel célpontja" value={self?"self":"other"} onChange={e=>{target(e.target.value==="self");set([]);say("");}}>
      <option value="self">Saját karakter</option><option value="other">Másik lény · kézi elszámolás</option>
    </select>
    <label>Gyógyítás (HP) <input type="number" min={0} max={Math.max(0,Math.min(left-remove.length*5,self?max-c.hp.current:left))} value={hp} onChange={e=>setHp(e.target.value)}/></label>
    {options.filter(k=>!self||c.conditions.includes(k)).map(k=><label key={k}>
      <input type="checkbox" checked={remove.includes(k)} onChange={()=>set(prev=>prev.includes(k)?prev.filter(x=>x!==k):[...prev,k])}/>
      {CONDITION_LABELS[k]} megszüntetése (5)
    </label>)}
    <button type="button" disabled={!valid} onClick={()=>{
      change(prev=>useHands(prev,max,Number(hp),remove,self));
      say(self?"Kézrátétel felhasználva.":"A pontokat levontuk. A másik lény lapján külön vezesd át a hatást.");
      set([]);setHp("0");
    }}>Kézrátétel · {cost}/{left} pont</button>
    {notice&&<small role="status">{notice}</small>}
  </div>;
}
