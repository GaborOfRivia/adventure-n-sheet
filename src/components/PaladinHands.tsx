import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character,ConditionId} from "@/lib/character";
import {CONDITION_LABELS,hasIncapacitatingCondition,type DerivedSpellSlot} from "@/lib/engine";
import {adjustHitPoints} from "@/lib/adjust-hit-points";

const pool="paladin.lay-on-hands";
const extended:ConditionId[]=["blinded","deafened","charmed","frightened","paralyzed","stunned"];
const level=(c:Character)=>c.classLevels.find(x=>x.classId==="paladin")?.level??(c.classId==="paladin"?c.level:0);
export function useHands(c:Character,max:number,hp:number,remove:ConditionId[],self:boolean){
  const n=level(c),limit=n*5;
  const left=Math.min(limit,c.resources?.featureUses?.[pool]??limit);
  const cost=hp+5*remove.length;
  if(!n||c.turnActionUsage?.bonusAction||hasIncapacitatingCondition(c.conditions)||!Number.isSafeInteger(hp)||hp<0||cost<=0||cost>left||
    self&&hp>0&&hp>max-c.hp.current||new Set(remove).size!==remove.length||
    remove.some(k=>self&&!c.conditions.includes(k)||k!=="poisoned"&&(n<14||!extended.includes(k))))return c;
  const next=self&&hp?adjustHitPoints(c,max,"healing",hp):c;
  return {...next,turnActionUsage:{action:false,reaction:false,...next.turnActionUsage,bonusAction:true},conditions:self?next.conditions.filter(k=>!remove.includes(k)):next.conditions,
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
    <label>Gyógyítás (ÉP) <input type="number" min={0} max={Math.max(0,Math.min(left-remove.length*5,self?max-c.hp.current:left))} value={hp} onChange={e=>setHp(e.target.value)}/></label>
    {options.filter(k=>!self||c.conditions.includes(k)).map(k=><label key={k}>
      <input type="checkbox" checked={remove.includes(k)} onChange={()=>set(prev=>prev.includes(k)?prev.filter(x=>x!==k):[...prev,k])}/>
      {CONDITION_LABELS[k]} megszüntetése (5)
    </label>)}
    <button type="button" disabled={!valid} onClick={()=>{
      change(prev=>useHands(prev,max,Number(hp),remove,self));
      say(self?"Kézrátétel felhasználva.":"A pontokat levontuk. A másik lény lapján külön vezesd át a hatást.");
      set([]);setHp("0");
    }}>Kézrátétel · {cost}/{left} pont</button>
    {c.turnActionUsage?.bonusAction && <small>A bónuszakciót már felhasználtad.</small>}
    {notice&&<small role="status">{notice}</small>}
  </div>;
}

export const smitePool="paladin.paladins-smite";
export function smitePayment(c:Character, slot:DerivedSpellSlot|undefined, special:boolean){
  if(level(c)<2 || c.turnActionUsage?.bonusAction || hasIncapacitatingCondition(c.conditions) || c.barbarianRageActive) return null;
  const uses=c.resources?.featureUses??{};
  const slots=c.resources?.spellSlots??{};
  const left=slot?Math.min(slot.current,slots[slot.id]??slot.current):(uses[smitePool]??1);
  if(left<1 || (slot && (!Number.isInteger(slot.level)||slot.level<1||slot.level>9)))return null;
  const next:Character={...c,turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true},
    resources:{...c.resources,...(slot?{spellSlots:{...slots,[slot.id]:left-1}}:{featureUses:{...uses,[smitePool]:0}})}};
  return {next,formula:((slot?.level??1)+1+Number(special))+"d8"};
}

export function PaladinSmite({c,slots,critical,ready,cast}:{
  c:Character;slots:DerivedSpellSlot[];critical:boolean;ready:boolean;
  cast:(slot:DerivedSpellSlot|undefined,special:boolean)=>void;
}){
  const free=(c.resources?.featureUses?.[smitePool]??1)>0;
  const [payment,choose]=useState(free?"free":slots.find(s=>s.current>0)?.id??"");
  const [special,toggle]=useState(false);
  const slot=slots.find(s=>s.id===payment);
  const plan=payment==="free"||slot?smitePayment(c,slot,special):null;
  return <div className="ddb-inline-edit" aria-label="Isteni sújtás">
    <strong>Isteni sújtás · bónuszakció</strong>
    <select aria-label="Sújtás költsége" value={payment} onChange={e=>choose(e.target.value)}>
      <option disabled={!free} value="free">Ingyenes · {free?1:0}/1</option>
      {slots.map(s=><option key={s.id} value={s.id} disabled={!s.current}>{s.level}. szint · {s.casterType==="pact"?"Paktum":"Varázshely"} · {s.current}/{s.max}</option>)}
    </select>
    <label><input type="checkbox" checked={special} onChange={e=>toggle(e.target.checked)}/> Pokolfajzat vagy élőholt</label>
    <button type="button" disabled={!ready||!plan} onClick={()=>cast(slot,special)}>
      Találat · Isteni sújtás {plan && "· "+(parseInt(plan.formula)*(critical?2:1))+"d8 sugárzó"}
    </button>
  </div>;
}
