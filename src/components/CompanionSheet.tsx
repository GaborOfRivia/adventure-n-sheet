import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import type {DerivedSheet} from "@/lib/engine";
import {targetSeparation} from "./monkTargets";
import {forms,beastLevel,companionStats,inReach,beastMark,type Form,type Companion} from "@/lib/primalBeast";
import {command,fallen,independent,revive,summon} from "@/lib/beastActions";
import {markedName,markDie} from "./RangerPowers";

const signed=(n:number)=>n<0?String(n):"+"+n;
export function CompanionSheet({c,d,change,rows,busy,dice}:{
  c:Character;d:DerivedSheet;change:Dispatch<SetStateAction<Character>>;
  rows:{id:string;name:string;distance:number}[];busy:boolean;
  dice:(formula:string,label:string,kind:"attack"|"damage"|"check"|"save",critical?:boolean)=>Promise<boolean>;
}){
  const [form,setForm]=useState<Form>("land"),[name,setName]=useState(""),[type,setType]=useState("zúzó");
  const [action,setAction]=useState("Csapás"),[extra,setExtra]=useState("");
  const [amount,setAmount]=useState(""),[rush,setRush]=useState(false),[force,setForce]=useState(false);
  const [critical,setCritical]=useState(false),[marked,setMarked]=useState(false);
  const [victim,setVictim]=useState(""),[manual,setManual]=useState(""),[feet,setFeet]=useState("");
  const [outcome,setOutcome]=useState("");
  const b=c.companion,n=beastLevel(c);
  if(n<3||fallen(c))return null;
  const selection=(!b||c.beastSwap)&&<details open={!b}><summary>{b?"Másik társ idézése":"Ősi állattárs idézése"}</summary>
    <div className="ddb-feature-controls">
      <select aria-label="Állattárs alakja" value={form} onChange={e=>{
        const f=e.target.value as Form;setForm(f);setType(forms[f].types[0]);
      }}>{(Object.keys(forms) as Form[]).map(f=><option key={f} value={f}>{forms[f].title}</option>)}</select>
      <input placeholder="Név vagy állatfaj" aria-label="Társ neve" maxLength={60} value={name} onChange={e=>setName(e.target.value)}/>
      <select aria-label="Sebzéstípus" value={type} onChange={e=>setType(e.target.value)}>
        {forms[form].types.map(t=><option key={t}>{t}</option>)}
      </select>
      <button type="button" disabled={busy||independent(c)} onClick={()=>{
        if(!b||window.confirm("Az eddigi társ eltűnik. Megidézed az új társat 5 lábon belül?"))
          change(prev=>summon(prev,form,name,type));
      }}>Idézés</button>
    </div></details>;
  if(!b)return <section className="ddb-card">{selection}</section>;
  const s=companionStats(c,d.abilities.wis.modifier,d.proficiencyBonus),hp=Math.max(0,s.max-b.lost);
  const patch=(delta:Partial<Companion>)=>change(prev=>prev.companion?{...prev,companion:{...prev.companion,...delta}}:prev);
  const target=rows.find(t=>t.id===b.token),quarry=markedName(c);
  const enemy=rows.find(t=>t.id===victim&&t.id!==b.token);
  const measured=enemy&&target?targetSeparation(c.linkedMiniId,target.id,enemy.id):undefined;
  const distance=measured??(feet.trim()?Number(feet):undefined);
  const legal=(!victim||!!enemy)&&inReach(distance);
  const autoMark=beastMark(c);
  const useMark=!!quarry&&(autoMark??marked);
  const victimName=enemy?.name||manual.trim()||"Kézi célpont";
  const label=b.name+" → "+(b.victimName||victimName);
  const finish=()=>{patch({pending:false,marked:b.marked||useMark,victimId:undefined,victimName:undefined});setCritical(false);setMarked(false);setRush(false);};
  const dmg="1d"+s.die+signed(s.bonus)+(b.form==="land"&&rush?"+1d6":"");
  const delta=Number(amount);
  return <details className="ddb-card"><summary>{b.name} · {s.title} társ · {hp}/{s.max} HP · VF {s.ac}</summary>
    <div className="ddb-feature-controls">
      <small>{s.size} · {s.speed} láb · Sötétlátás {s.darkvision} láb · Passzív észlelés 12 · {n}d{s.hitDie} életerőkocka</small>
      <small>{s.trait} {b.form==="sea"&&"Szabadulás NF "+s.dc} Érti a nyelveidet.</small>
      <label>Térképes figura <select disabled={busy||b.pending} value={b.token??""} onChange={e=>{patch({token:e.target.value||undefined});setVictim("");setFeet("");}}>
        <option value="">Nincs hozzárendelve</option>
        {b.token&&!target&&<option value={b.token}>A társ nincs a látható térképen</option>}
        {rows.map(t=><option key={t.id} value={t.id}>{t.name} · {Math.round(t.distance)} láb</option>)}
      </select></label>
      {!rows.length&&<small>Hozzárendeléshez nyisd meg a térképet a Vándor és a társ figurájával.</small>}
      {n>=15&&c.activeSpellEffects?.filter(e=>e.sharedWithBeast&&e.remainingSeconds>0).map(e=>
        <button type="button" key={e.spellId} onClick={()=>change(prev=>({...prev,activeSpellEffects:prev.activeSpellEffects?.map(x=>x.spellId===e.spellId?{...x,sharedWithBeast:false}:x)}))}>Megosztva · {e.name} ×</button>)}
      {b.shared&&<button type="button" onClick={()=>patch({shared:undefined})}>Megosztva · {b.shared} ×</button>}
      {hp>0?<><input aria-label="HP változás" type="number" min={1} placeholder="HP" value={amount} onChange={e=>setAmount(e.target.value)}/>
        {[-1,1].map(sign=><button type="button" key={sign} disabled={!Number.isSafeInteger(delta)||delta<1} onClick={()=>{
          patch({lost:Math.max(0,Math.min(s.max,b.lost+sign*delta)),deadRounds:0});setAmount("");
        }}>{sign===1?"Sebzés":"Gyógyítás"}</button>)}
        <details><summary>Tulajdonságok · Ősi kötelék +{d.proficiencyBonus}</summary>
          {["Erő","Ügyesség","Állóképesség","Intelligencia","Bölcsesség","Karizma"].map((a,i)=><div key={a}>
            {a} {s.scores[i]} · {signed(s.checks[i])}
            {(["check","save"] as const).map(k=><button type="button" key={k} disabled={busy} onClick={()=>void dice("1d20"+signed(s.checks[i]),b.name+" · "+a+(k==="save"?" mentő":" próba"),k)}>{k==="save"?"Mentő":"Próba"}</button>)}
          </div>)}
        </details>
        <button type="button" disabled={b.reaction} onClick={()=>patch({reaction:true})}>{b.reaction?"Reakció elhasználva":"Reakció jelölése"}</button>
        {!b.action?<><small>Parancs nélkül kitér. Támadás átadásához indítsd el a Vándor körét.</small>
          <select aria-label="Társ akciója" value={action} onChange={e=>setAction(e.target.value)}>
            {["Csapás","Rohanás","Kivonulás","Kitérés","Segítés","Más akció"].map(a=><option key={a}>{a}</option>)}
          </select>
          {n>=7&&!independent(c)&&<select aria-label="Kivételes kiképzés" value={extra} onChange={e=>setExtra(e.target.value)}>
            <option value="">Nincs extra bónuszakció</option>
            {["Rohanás","Kivonulás","Kitérés","Segítés"].map(a=><option key={a}>{a}</option>)}
          </select>}
          {(["free","bonus","attack"] as const).map(way=>{
            const bonus=way==="bonus"&&n>=7?extra:"";
            if(command(c,way,action,bonus)===c)return null;
            return <button type="button" key={way} disabled={busy} onClick={()=>change(prev=>command(prev,way,action,bonus))}>
              {way==="free"?"Önálló akció":way==="bonus"?"Parancs · Bónuszakció":"Egy támadás átadása"}</button>;
          })}
        </>:<strong>{b.action}{b.bonus&&" + "+b.bonus}</strong>}
        {b.action==="Csapás"&&<>
          {!b.pending&&!!b.strikes&&<>
            <label>Csapás célpontja <select disabled={busy} value={victim} onChange={e=>{setVictim(e.target.value);setFeet("");setMarked(false);}}>
              <option value="">Kézi célpont</option>
              {rows.filter(t=>t.id!==b.token).map(t=>{
                const ft=target&&targetSeparation(c.linkedMiniId,target.id,t.id);
                return <option key={t.id} value={t.id}>{t.name}{ft===undefined?"":" · "+ft.toFixed(1)+" láb"}</option>;
              })}
            </select></label>
            {!victim&&<input aria-label="Célpont neve" maxLength={70} value={manual} placeholder="Célpont neve" onChange={e=>setManual(e.target.value)}/>}
            {measured===undefined&&<input type="number" min={0} step="any" aria-label="Távolság az állattárstól" placeholder="A társtól (láb)" value={feet} onChange={e=>setFeet(e.target.value)}/>}
            {!legal&&<small>{victim&&!enemy?"Válassz új célpontot.":"A célpont legfeljebb 5 lábra lehet az állattárstól."}</small>}
          </>}
          {outcome&&<small role="status">{outcome}</small>}
          <button type="button" disabled={busy||!legal||!b.strikes||b.pending} onClick={async()=>{
            if(!legal)return;
            if(enemy&&target){
              const latest=targetSeparation(c.linkedMiniId,target.id,enemy.id);
              if(!inReach(latest??(measured===undefined?distance:undefined))){
                setOutcome("A célpont távolsága változott. Ellenőrizd a térképet.");return;
              }
            }
            setOutcome("");setMarked(false);setRush(false);setCritical(false);
            if(await dice("1d20"+signed(s.attack),b.name+" → "+victimName+" · Csapás","attack"))patch({victimId:enemy?.id,victimName,pending:true,strikes:Math.max(0,(b.strikes??0)-1)});
          }}>Csapás {signed(s.attack)} · 5 láb · {b.strikes} maradt</button>
          {b.pending&&<><strong>{b.victimName}</strong>
          <button type="button" disabled={busy} onClick={()=>{patch({pending:false});setCritical(false);setMarked(false);setRush(false);}}>Nem talált</button>
          {b.form==="land"&&<label><input type="checkbox" checked={rush} onChange={e=>setRush(e.target.checked)}/>Roham · legalább 20 láb egyenesen a célpont felé</label>}
          {n>=7&&<label><input type="checkbox" checked={force} onChange={e=>setForce(e.target.checked)}/>Erősebzés</label>}
          {autoMark===true&&<small>Vadász jele · +{markDie(c)} erő</small>}
          {autoMark===undefined&&quarry&&<label><input type="checkbox" checked={marked} onChange={e=>setMarked(e.target.checked)}/>{quarry} · +{markDie(c)} erő</label>}
          <label><input type="checkbox" checked={critical} onChange={e=>setCritical(e.target.checked)}/>Kritikus</label>
          <button type="button" disabled={busy} onClick={async()=>{
            if(await dice(dmg+(useMark?"+"+markDie(c):""),label+" · "+(force&&n>=7?"erő":b.damage)+(useMark?" + Vadász jele":""),"damage",critical)){
              setOutcome(label+(b.form==="sea"?" · Megragadva, szabadulás NF "+s.dc:b.form==="land"&&rush?" · Nagy vagy kisebb célpont földre kerül":" · Találat"));
              finish();
            }
          }}>Talált · Sebzés {dmg}{useMark?"+"+markDie(c):""}</button></>}
        </>}
      </>:b.revive?<small>Feléledés · {b.revive} kör múlva</small>:<>
        <small>0 HP · Felélesztéshez érintés és Mágia akció szükséges.</small>
        {d.spellSlots.map(slot=><button type="button" key={slot.id} disabled={busy||revive(c,slot)===c} onClick={()=>{
          if(window.confirm("A társ egy órán belül halt meg, és megérinted?"))change(prev=>revive(prev,slot));
        }}>Felélesztés · {slot.level}. szintű hely</button>)}
      </>}
    </div>{selection}
  </details>;
}
