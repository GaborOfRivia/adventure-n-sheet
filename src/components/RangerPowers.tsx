import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {hasIncapacitatingCondition,type DerivedSheet,type DerivedSpellSlot} from "@/lib/engine";

export const favored="ranger.favored-enemy";
type Target={id:string;name:string;distance:number};
const level=(c:Character)=>c.classLevels.find(row=>row.classId==="ranger")?.level??0;
export const markedName=(c:Character)=>c.concentrationSpell?.spellId==="hunters-mark"?c.concentrationSpell.targetNames?.[0]:undefined;
export const markDie=(c:Character)=>level(c)>=20?"1d10":"1d6";
export const relentless=(c:Character)=>level(c)>=13&&c.concentrationSpell?.spellId==="hunters-mark";
const unable=(c:Character)=>c.hp.current<=0||hasIncapacitatingCondition(c.conditions);
export function mark(c:Character,t:Target,pay:"free"|"move"|DerivedSpellSlot):Character{
  const n=level(c),name=t.name.trim().slice(0,100);
  if(!n||unable(c)||c.barbarianRageActive||c.turnActionUsage?.bonusAction||!name||!Number.isFinite(t.distance)||t.distance<0||t.distance>90)return c;
  const turnActionUsage={action:false,reaction:false,...c.turnActionUsage,bonusAction:true};
  const quarryId=t.id==="manual"?undefined:t.id;
  if(pay==="move"){
    if(!markedName(c)||!c.concentrationSpell||(quarryId&&c.concentrationSpell.quarryId?quarryId===c.concentrationSpell.quarryId:name===markedName(c)))return c;
    return {...c,turnActionUsage,concentrationSpell:{...c.concentrationSpell,quarryId,targetNames:[name]}};
  }
  const resources={...c.resources};
  let slotLevel=1;
  if(pay==="free"){
    const uses=resources.featureUses??{};
    const max=2+Math.floor((n-1)/4);
    const left=Math.min(max,uses[favored]??max);
    if(left<1)return c;
    resources.featureUses={...uses,[favored]:left-1};
  }else{
    const slots=resources.spellSlots??{};
    const left=Math.min(pay.current,slots[pay.id]??pay.current);
    if(!Number.isInteger(pay.level)||pay.level<1||pay.level>9||left<1)return c;
    resources.spellSlots={...slots,[pay.id]:left-1};
    slotLevel=pay.level;
  }
  const hours=slotLevel>=5?24:slotLevel>=3?8:1;
  return {...c,resources,turnActionUsage,concentrationSpell:{spellId:"hunters-mark",name:"Vadász jele",quarryId,targetNames:[name],targetLimit:1,slotLevel,duration:hours+" óra",remainingSeconds:hours*3600}};
}

export function rangerPower(c:Character,power:"tireless"|"natures-veil",wis:number,die=0):Character{
  const veil=power==="natures-veil",key=veil?"bonusAction":"action";
  const id="ranger."+power,uses=c.resources.featureUses??{},max=Math.max(1,wis);
  const left=Math.min(max,uses[id]??max);
  if(level(c)<(veil?14:10)||unable(c)||c.turnActionUsage?.[key]||left<1||
    (!veil&&(!Number.isInteger(die)||die<1||die>8)))return c;
  const turn={action:false,bonusAction:false,reaction:false,...c.turnActionUsage};
  return {...c,turnActionUsage:{...turn,[key]:true},resources:{...c.resources,featureUses:{...uses,[id]:left-1}},
    ...(veil?{rangerVeil:2}:{hp:{...c.hp,temp:Math.max(c.hp.temp,1,die+wis)}})};
}

export function RangerPowers({c,d,change,rows,busy,roll}:{
  c:Character;d:DerivedSheet;change:Dispatch<SetStateAction<Character>>;rows:Target[];busy:boolean;
  roll:(dice:string,label:string,heal:boolean,critical:boolean)=>Promise<number|null>;
}){
  const [id,select]=useState(""),[name,setName]=useState(""),[feet,setFeet]=useState("");
  const [payment,setPayment]=useState("free");
  const current=markedName(c),wis=d.abilities.wis.modifier;
  const left=(key:string)=>d.resources.find(r=>r.id===key)?.current??0;
  const pay=payment==="free"||payment==="move"?payment:d.spellSlots.find(s=>s.id===payment);
  const target=id?rows.find(r=>r.id===id):{id:"manual",name,distance:feet.trim()?Number(feet):NaN};
  return <div className="ddb-feature-controls">
    <details><summary>Vadász jele · {current||"Célpont"} · {left(favored)} ingyenes</summary>
      <small>90 láb · Bónuszakció · Koncentráció · A megjelölt lény kereséséhez Észlelés és Túlélés előnnyel.</small>
      <select aria-label="Vadász jele célpont" value={id} onChange={e=>select(e.target.value)}>
        <option value="">Kézi célpont</option>
        {rows.filter(r=>r.distance>=0&&r.distance<=90).map(r=><option key={r.id} value={r.id}>{r.name} · {Math.round(r.distance)} láb</option>)}
      </select>
      {!id&&<><input aria-label="Célpont neve" maxLength={100} placeholder="Név" value={name} onChange={e=>setName(e.target.value)}/>
        <input aria-label="Távolság lábban" type="number" placeholder="Láb" min={0} max={90} value={feet} onChange={e=>setFeet(e.target.value)}/></>}
      <select aria-label="Vadász jele költsége" value={payment} onChange={e=>setPayment(e.target.value)}>
        <option value="free">Esküdt ellenség · {left(favored)}</option>
        {current&&<option value="move">Áthelyezés 0 HP után</option>}
        {d.spellSlots.map(s=><option key={s.id} value={s.id}>{s.level}. szint · {s.current}/{s.max}</option>)}
      </select>
      <button type="button" disabled={busy||!target||!pay||mark(c,target,pay)===c} onClick={()=>{
        if(!target||!pay)return;
        if(!window.confirm(pay==="move"?"Az előző célpont 0 HP-ra került, és látod az új célpontot?":"Látod a célpontot? "+(c.concentrationSpell?"A korábbi koncentráció megszűnik.":"")))return;
        change(prev=>mark(prev,target,pay));select("");setName("");setFeet("");setPayment("free");
      }}>Jelölés · Bónuszakció</button>
    </details>
    {current&&<>
      <button type="button" disabled={busy||unable(c)} onClick={()=>void roll(markDie(c),"Vadász jele · "+current+" · erő",false,window.confirm("Kritikus találat volt?"))}>Találat · +{markDie(c)} erő</button>
      {relentless(c)&&<small>Sebzés nem töri meg a koncentrációt.</small>}
      <button type="button" onClick={()=>change(prev=>markedName(prev)?{...prev,concentrationSpell:undefined}:prev)}>Jel lezárása</button>
    </>}
    {level(c)>=10&&<button type="button" disabled={busy||rangerPower(c,"tireless",wis,1)===c} onClick={async()=>{
      const die=await roll("1d8","Fáradhatatlan · ideiglenes HP",true,false);
      if(die!==null)change(prev=>rangerPower(prev,"tireless",wis,die));
    }}>Fáradhatatlan · Akció · {left("ranger.tireless")}</button>}
    {level(c)>=14&&<button type="button" disabled={busy||rangerPower(c,"natures-veil",wis)===c} onClick={()=>change(prev=>rangerPower(prev,"natures-veil",wis))}>A természet fátyla · Bónuszakció · {left("ranger.natures-veil")}</button>}
  </div>;
}
