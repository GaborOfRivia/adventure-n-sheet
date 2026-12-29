import {isOneActionCastingTime} from "@/lib/eldritch-knight-war-magic";
import {useState,type Dispatch,type SetStateAction} from "react";
import {devoted,type Attack,paladinStyleActive,type Character,type ConditionId} from "@/lib/character";
import {CONDITION_LABELS,hasIncapacitatingCondition,type DerivedSpellSlot} from "@/lib/engine";
import {adjustHitPoints} from "@/lib/adjust-hit-points";

const pool="paladin.lay-on-hands";
const extended:ConditionId[]=["blinded","deafened","charmed","frightened","paralyzed","stunned"];
const level=(c:Character)=>c.classLevels.find(x=>x.classId==="paladin")?.level??(c.classId==="paladin"?c.level:0);
export function useHands(c:Character,max:number,hp:number,remove:ConditionId[],self:boolean){
  const n=level(c),limit=n*5;
  const left=Math.min(limit,c.resources?.featureUses?.[pool]??limit);
  const cost=hp+5*remove.length;
  if(!n||c.hp.current<=0||c.turnActionUsage?.bonusAction||hasIncapacitatingCondition(c.conditions)||!Number.isSafeInteger(hp)||hp<0||cost<=0||cost>left||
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
  if(level(c)<2 || c.hp.current<=0 || c.turnActionUsage?.bonusAction || hasIncapacitatingCondition(c.conditions) || c.barbarianRageActive) return null;
  const uses=c.resources?.featureUses??{};
  const slots=c.resources?.spellSlots??{};
  const left=slot?Math.min(slot.current,slots[slot.id]??slot.current):(uses[smitePool]??1);
  if(left<1 || (slot && (!Number.isInteger(slot.level)||slot.level<1||slot.level>9)))return null;
  const next:Character={...c,inspiringReady:glory(c,3),devotionCover:devoted(c,15),turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true},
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

export const channelPool="paladin.channel-divinity";
type Power="natures-wrath"|"divine-sense"|"abjure-foes"|"faithful-steed";
export function paladinPower(c:Character, power:Power, count=0, charisma=0):Character{
  const n=level(c);
  const sense=power==="divine-sense", steed=power==="faithful-steed";
  const turn=c.turnActionUsage??{action:false,bonusAction:false,reaction:false};
  const wrath=power==="natures-wrath";
  if(wrath && c.subclasses?.paladin!=="oath-of-the-ancients")return c;
  if(n<(sense||wrath?3:steed?5:9)||c.hp.current<=0||hasIncapacitatingCondition(c.conditions))return c;
  if(sense ? turn.bonusAction || (c.paladinSenseRounds??0)>0 : turn.action)return c;
  if(!sense&&!steed&&(!Number.isInteger(count)||count<1||(!wrath&&count>Math.max(1,charisma))))return c;
  if(steed && c.barbarianRageActive)return c;
  const id=steed?"paladin.faithful-steed":channelPool;
  const max=steed?1:n>=11?3:2;
  const uses=c.resources?.featureUses??{};
  const left=Math.min(max,uses[id]??max);
  if(left<1)return c;
  return {...c,...(sense?{paladinSenseRounds:100}:{}),
    turnActionUsage:{...turn,action:turn.action||!sense,bonusAction:turn.bonusAction||sense},
    resources:{...c.resources,featureUses:{...uses,[id]:left-1}}};
}

type Nearby={id:string;name:string;distance:number};
export function nearby(rows:Nearby[],radius:number){
  return rows.filter(row=>Number.isFinite(row.distance)&&row.distance>=0&&row.distance<=radius);
}

export function PaladinPower({c,power,change,rows,cha,dc,left,busy}:{
  c:Character;power:Power;change:Dispatch<SetStateAction<Character>>;rows:Nearby[];
  cha:number;dc:number;left:number;busy:boolean;
}){
  const [picked,pick]=useState<string[]>([]);
  const [manual,setManual]=useState("");
  const [notice,say]=useState("");
  const abjure=power==="abjure-foes", sense=power==="divine-sense";
  const wrath=power==="natures-wrath";
  const options=nearby(rows,wrath?15:60);
  const selected=options.filter(row=>picked.includes(row.id));
  const names=[...selected.map(row=>row.name),...manual.split(",").map(x=>x.trim()).filter(Boolean)];
  const limit=Math.max(1,cha);
  const valid=paladinPower(c,power,names.length,cha)!==c;
  return <div className="ddb-inline-edit">
    {(abjure||wrath)&&<>
      <small>Látható célpontok {wrath?15:60} lábon belül · {names.length}{!wrath&&"/"+limit} · {wrath?"Erő":"Bölcsesség"} DC {dc}</small>
      {options.map(row=><label key={row.id}><input type="checkbox" checked={picked.includes(row.id)}
        disabled={!wrath&&!picked.includes(row.id)&&names.length>=limit}
        onChange={()=>pick(old=>old.includes(row.id)?old.filter(id=>id!==row.id):[...old,row.id])}/>
        {row.name} · {Math.round(row.distance)} láb</label>)}
      <input aria-label="Kézi célpontok" maxLength={240} placeholder="További nevek vesszővel" value={manual} onChange={e=>setManual(e.target.value)}/>
    </>}
    {sense && !!c.paladinSenseRounds ?
      <><strong>Aktív · {c.paladinSenseRounds} kör · 60 láb</strong>
      <button type="button" onClick={()=>change(prev=>({...prev,paladinSenseRounds:0}))}>Lezárás</button></> :
      <button type="button" disabled={busy||!valid||left<1} onClick={()=>{
        change(prev=>paladinPower(prev,power,names.length,cha));
        say(wrath?names.join(", ")+" · Erő mentő DC "+dc+" · Kudarc esetén jelöld a célpont lapján a lekötözést 10 körre. Saját köre végén újramenthet, sikerrel kiszabadul.":
          abjure?names.join(", ")+" · Bölcsesség mentő DC "+dc+" · Kudarc esetén 10 körig vagy sebződésig Megrémült. A hatást a célpont lapján jelöld.":
          sense?"A mesélő jelzi az érzékelt lényeket és helyeket.":"Az ingyenes idézést elszámoltuk. A hátast kézzel helyezd el 30 lábon belül.");
        pick([]);setManual("");
      }}>{wrath?"Indák idézése · akció":sense?"Érzékelés · bónuszakció":abjure?"Elrettentés · akció":"Hátas idézése · akció"} · {left} {power==="faithful-steed"?"ingyenes":"közvetítés"}</button>}
    {notice&&<small role="status">{notice}</small>}
  </div>;
}

export function guardReaction(c:Character,target:Nearby,visible:boolean,weaponHeld=false):Character{
  const shield=c.usingShield||c.equipment?.some(e=>e.equipped&&e.slot==="shield");
  const weapon=weaponHeld||c.equipment?.some(e=>e.equipped&&e.kind==="weapon");
  const protect=paladinStyleActive(c,"protection");
  if(!visible || !target.name.trim() || (target.id && target.id===c.linkedMiniId) || !nearby([target],5).length ||
    c.turnActionUsage?.reaction || c.hp.current<=0 || hasIncapacitatingCondition(c.conditions) ||
    (protect ? !shield : !paladinStyleActive(c,"interception") || (!shield&&!weapon)))return c;
  return {...c,turnActionUsage:{action:false,bonusAction:false,...c.turnActionUsage,reaction:true},
    paladinGuard:protect?{id:target.id,name:target.name}:undefined};
}

export function PaladinGuard({c,rows,change,reduce,ready,pb}:{
  c:Character;rows:Nearby[];change:Dispatch<SetStateAction<Character>>;
  reduce:(target:string)=>Promise<number|null>;ready:boolean;pb:number;
}){
  const [id,select]=useState(""),[name,type]=useState(""),[damage,amount]=useState("");
  const [visible,confirm]=useState(false),[held,hold]=useState(false),[notice,say]=useState("");
  const protect=paladinStyleActive(c,"protection");
  const target=id?rows.find(row=>row.id===id):{id:"",name:name.trim(),distance:5};
  const valid=target&&guardReaction(c,target,visible,held)!==c;
  const incoming=Number(damage);
  return <div className="ddb-inline-edit">
    <strong>{protect?"Oltalmazás · pajzs":"Közbelépés · 1d10 + "+pb} · reakció</strong>
    {c.paladinGuard?<><small>{c.paladinGuard.name} ellen hátránnyal támadnak a következő köröd kezdetéig, amíg 5 lábon belül maradsz.</small>
      <button type="button" onClick={()=>change(prev=>({...prev,paladinGuard:undefined}))}>Kilépett a hatótávból</button></>:
    c.turnActionUsage?.reaction?<small>A reakciót már felhasználtad.</small>:<>
      <select aria-label="Védett lény" value={id} onChange={e=>{select(e.target.value);confirm(false);}}>
        <option value="">Kézi célpont</option>
        {nearby(rows,5).map(row=><option key={row.id} value={row.id}>{row.name} · {row.distance} láb</option>)}
      </select>
      {!id&&<input aria-label="Másik lény neve" placeholder="Másik lény neve" maxLength={70} value={name} onChange={e=>{type(e.target.value);confirm(false);}}/>}
      {!protect&&<>
        <label>Beérkező sebzés <input type="number" min="0" value={damage} onChange={e=>amount(e.target.value)}/></label>
        <label><input type="checkbox" checked={held} onChange={e=>hold(e.target.checked)}/> Egyszerű vagy hadi fegyvert tartok</label>
      </>}
      <label><input type="checkbox" checked={visible} onChange={e=>confirm(e.target.checked)}/> Látom a támadót, a másik lény 5 lábon belül van{protect?".":" és találat érte."}</label>
      <button type="button" disabled={!valid||!ready||(!protect&&(!damage||!Number.isSafeInteger(incoming)||incoming<0))}
        onClick={async()=>{
          if(!valid||!target)return;
          if(!protect){
            const result=await reduce(target.name);
            if(result===null)return;
            say(target.name+" · "+incoming+" − "+result+" = "+Math.max(0,incoming-result)+" sebzés. A célpont lapján rögzítsd.");
          }else say("A kiváltó támadásra is hátrány jár.");
          change(prev=>guardReaction(prev,target,visible,held));
          confirm(false);amount("");
        }}>{protect?"Pajzs közbeemelése":"Sebzés csökkentése"}</button>
    </>}
    {notice&&<small role="status">{notice}</small>}
  </div>;
}

export function sanctify(c:Character,a:Attack):Character{
  if(!devoted(c,3)||!a.weaponId||a.attackType!=="melee"||c.hp.current<=0||hasIncapacitatingCondition(c.conditions))return c;
  const uses=c.resources?.featureUses??{};
  const max=level(c)>=11?3:2;
  const left=Math.min(max,uses[channelPool]??max);
  if(left<1)return c;
  return {...c,sacredWeapon:{id:a.id,weapon:a.weaponId,rounds:100},
    resources:{...c.resources,featureUses:{...uses,[channelPool]:left-1}}};
}

export function tickDevotion(c:Character):Partial<Character>{
  const w=c.sacredWeapon;
  return {devotionCover:false,nimbusRounds:Math.max(0,(c.nimbusRounds??0)-1),
    sacredWeapon:w&&w.rounds>1&&c.attacks.some(a=>a.id===w.id&&a.weaponId===w.weapon)?{...w,rounds:w.rounds-1}:undefined};
}

export function holyNimbus(c:Character,slot?:DerivedSpellSlot):Character{
  if(!devoted(c,20))return c;
  if(slot){
    const slots=c.resources?.spellSlots??{};
    const left=Math.min(slot.current,slots[slot.id]??slot.current);
    if(slot.level!==5||left<1||!c.nimbusSpent)return c;
    return {...c,nimbusSpent:false,resources:{...c.resources,spellSlots:{...slots,[slot.id]:left-1}}};
  }
  if(c.nimbusSpent||c.turnActionUsage?.bonusAction||c.nimbusRounds||c.hp.current<=0||hasIncapacitatingCondition(c.conditions))return c;
  return {...c,nimbusSpent:true,nimbusRounds:100,turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true}};
}

export function ancientOath(c:Character,min:number){
  return c.subclasses?.paladin==="oath-of-the-ancients" && level(c)>=min;
}

export function elderChampion(c:Character,slot?:DerivedSpellSlot):Character{
  if(!ancientOath(c,20))return c;
  if(slot){
    const slots=c.resources.spellSlots??{};
    const left=Math.min(slot.current,slots[slot.id]??slot.current);
    if(slot.level!==5||left<1||!c.elderSpent)return c;
    return {...c,elderSpent:false,resources:{...c.resources,spellSlots:{...slots,[slot.id]:left-1}}};
  }
  if(c.elderSpent||c.elderRounds||c.turnActionUsage?.bonusAction||c.hp.current<=0||hasIncapacitatingCondition(c.conditions))return c;
  return {...c,elderSpent:true,elderRounds:10,turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true}};
}

export function tickElder(c:Character,maxHp:number):Partial<Character>{
  if(!ancientOath(c,20)||!c.elderRounds)return {};
  const saves=c.resources.deathSaves;
  if(saves?.instantDeath||(saves?.failures??0)>=3)return {elderRounds:0};
  const healed=adjustHitPoints(c,maxHp,"healing",10);
  return {elderRounds:c.elderRounds-1,hp:healed.hp,resources:healed.resources};
}

export function SentinelControl({c,change}:{c:Character;change:Dispatch<SetStateAction<Character>>}){
  if(!ancientOath(c,15))return null;
  if(c.sentinelSpent)return <small>Halhatatlan őrszem · Hosszú pihenő után használható</small>;
  return <label><input type="checkbox" checked={!!c.sentinelArmed}
    onChange={event=>{const armed=event.currentTarget.checked;change(prev=>({...prev,sentinelArmed:armed}));}}/>
    Halhatatlan őrszem · A következő nem halálos 0 HP-nál maradjon 1 HP, majd +{3*level(c)} HP</label>;
}

export function glory(c:Character,min:number){
  return c.subclasses?.paladin==="oath-of-glory" && level(c)>=min;
}
export function tickGlory(c:Character):Partial<Character>{
  return {athleteRounds:Math.max(0,(c.athleteRounds??0)-1),legendRounds:Math.max(0,(c.legendRounds??0)-1),legendHit:false,inspiringReady:false};
}
export function gloryPower(c:Character,power:"athlete"|"inspire"|"defense"|"legend"|"save"|"hit",cha=0):Character{
  if(!glory(c,power==="athlete"||power==="inspire"?3:power==="defense"?15:20)||
      c.hp.current<=0||hasIncapacitatingCondition(c.conditions))return c;
  const turn=c.turnActionUsage??{action:false,bonusAction:false,reaction:false};
  if(power==="hit")return !c.legendRounds||c.legendHit?c:{...c,legendHit:true};
  if(power==="save"||power==="defense"){
    if(turn.reaction)return c;
    const used=c.gloryDefenseUsed??0;
    if(power==="save"?!c.legendRounds:used>=Math.max(1,cha))return c;
    return {...c,turnActionUsage:{...turn,reaction:true},...(power==="defense"?{gloryDefenseUsed:used+1}:{})};
  }
  if(power==="legend"){
    if(turn.bonusAction||c.legendSpent||c.legendRounds)return c;
    return {...c,legendSpent:true,legendRounds:100,turnActionUsage:{...turn,bonusAction:true}};
  }
  const uses=c.resources.featureUses??{};
  const max=level(c)>=11?3:2;
  const left=Math.min(max,uses[channelPool]??max);
  if(left<1||(power==="athlete"?turn.bonusAction||c.athleteRounds:!c.inspiringReady))return c;
  return {...c,inspiringReady:false,resources:{...c.resources,featureUses:{...uses,[channelPool]:left-1}},
    ...(power==="athlete"?{athleteRounds:600,turnActionUsage:{...turn,bonusAction:true}}:{})};
}
export function chargeLegend(c:Character,slot:DerivedSpellSlot):Character{
  const slots=c.resources.spellSlots??{};
  const left=Math.min(slot.current,slots[slot.id]??slot.current);
  if(!glory(c,20)||!c.legendSpent||slot.level!==5||left<1)return c;
  return {...c,legendSpent:false,resources:{...c.resources,spellSlots:{...slots,[slot.id]:left-1}}};
}

export function GloryControls({c,change,cha,slot,busy,rollPool}:{
  c:Character;change:Dispatch<SetStateAction<Character>>;cha:number;slot?:DerivedSpellSlot;busy:boolean;rollPool:()=>Promise<number|null>;
}){
  const [pool,setPool]=useState(0);
  const [self,setSelf]=useState("0");
  const [note,setNote]=useState("");
  const bonus=Math.max(1,cha);
  const amount=Number(self);
  return <div className="ddb-feature-controls">
    {c.athleteRounds?<small>Páratlan atléta · {c.athleteRounds} kör · Ugrás +10 láb</small>:
      <button type="button" disabled={busy||gloryPower(c,"athlete")===c} onClick={()=>change(prev=>gloryPower(prev,"athlete"))}>Páratlan atléta · Bónuszakció · 1 közvetítés</button>}
    {c.inspiringReady&&<button type="button" disabled={busy||!!pool||gloryPower(c,"inspire")===c} onClick={async()=>{
      const total=await rollPool();
      if(total===null)return;
      change(prev=>gloryPower(prev,"inspire"));setPool(total);setSelf("0");
    }}>Ösztönző sújtás · 1 közvetítés</button>}
    {pool>0&&<div><label>{pool} ideiglenes HP · Magamnak
      <input type="number" min={0} max={pool} value={self} onChange={e=>setSelf(e.target.value)}/></label>
      <button type="button" disabled={!Number.isInteger(amount)||amount<0||amount>pool} onClick={()=>{
        change(prev=>({...prev,hp:{...prev.hp,temp:Math.max(prev.hp.temp,amount)}}));
        setNote("A többi célpontnak 30 lábon belül összesen "+(pool-amount)+" ideiglenes HP-t ossz ki a lapjaikon.");setPool(0);
      }}>Kiosztás</button></div>}
    {glory(c,15)&&<button type="button" disabled={busy||gloryPower(c,"defense",cha)===c} onClick={()=>{
      if(!window.confirm("Téged vagy egy 10 lábon belüli látható lényt találtak el?"))return;
      change(prev=>gloryPower(prev,"defense",cha));setNote("Erre a támadásra +"+bonus+" VF. Ha így elvétették, a reakció részeként egyszer támadhatsz fegyverrel, ha eléred a támadót.");
    }}>Dicsőséges védelem · +{bonus} VF · Reakció · {Math.max(0,bonus-(c.gloryDefenseUsed??0))}/{bonus}</button>}
    {glory(c,20)&&<>
      {c.legendRounds?<small>Élő legenda · {c.legendRounds} kör · Karizma-próbák előnnyel</small>:
        <button type="button" disabled={busy||gloryPower(c,"legend")===c} onClick={()=>change(prev=>gloryPower(prev,"legend"))}>Élő legenda · Bónuszakció</button>}
      {slot&&c.legendSpent&&<button type="button" disabled={busy||chargeLegend(c,slot)===c} onClick={()=>change(prev=>chargeLegend(prev,slot))}>Élő legenda feltöltése · 5. szintű varázslathely</button>}
    </>}
    {note&&<small role="status">{note}</small>}
  </div>;
}

export function vengeance(c:Character,min:number){
  return c.subclasses?.paladin==="oath-of-vengeance" && level(c)>=min;
}
export function tickVengeance(c:Character):Partial<Character>{
  return {enmity:c.enmity&&c.enmity.rounds>1?{...c.enmity,rounds:c.enmity.rounds-1}:undefined,
    angelRounds:Math.max(0,(c.angelRounds??0)-1)};
}
export function vow(c:Character,target:Nearby,transfer=false):Character{
  if(!vengeance(c,3)||!target.id||!target.name.trim()||!nearby([target],30).length||
      c.hp.current<=0||hasIncapacitatingCondition(c.conditions))return c;
  const mark={id:target.id,name:target.name.trim().slice(0,100)};
  if(transfer){
    if(!c.enmity||c.enmity.id===target.id)return c;
    return {...c,enmity:{...mark,rounds:c.enmity.rounds}};
  }
  const uses=c.resources.featureUses??{};
  const max=level(c)>=11?3:2;
  const left=Math.min(max,uses[channelPool]??max);
  if(left<1)return c;
  return {...c,enmity:{...mark,rounds:10},resources:{...c.resources,featureUses:{...uses,[channelPool]:left-1}}};
}
export function avengingAngel(c:Character,slot?:DerivedSpellSlot):Character{
  if(!vengeance(c,20))return c;
  if(slot){
    const slots=c.resources.spellSlots??{};
    const left=Math.min(slot.current,slots[slot.id]??slot.current);
    if(slot.level!==5||left<1||!c.angelSpent)return c;
    return {...c,angelSpent:false,resources:{...c.resources,spellSlots:{...slots,[slot.id]:left-1}}};
  }
  if(c.angelSpent||c.angelRounds||c.turnActionUsage?.bonusAction||c.hp.current<=0||hasIncapacitatingCondition(c.conditions))return c;
  return {...c,angelSpent:true,angelRounds:100,turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true}};
}
export function AngelControls({c,change,dc,slot,active}:{
  c:Character;change:Dispatch<SetStateAction<Character>>;dc:number;slot?:DerivedSpellSlot;active:boolean;
}){
  if(!vengeance(c,20))return null;
  return <>
    {c.angelRounds?<><button type="button" onClick={()=>change(prev=>({...prev,angelRounds:0}))}>Bosszúálló angyal · {c.angelRounds} kör · Lezárás</button>
      <small>Repülés és lebegés · 60 láb{active&&" · Ellenség körének elején az aurában Bölcsesség-mentő NF "+dc+". Kudarc esetén 10 körig vagy sebződésig megrémült. Jelöld a célpont lapján."}</small></>:
      <button type="button" disabled={avengingAngel(c)===c} onClick={()=>change(prev=>avengingAngel(prev))}>Bosszúálló angyal · Bónuszakció</button>}
    {slot&&c.angelSpent&&<button type="button" disabled={avengingAngel(c,slot)===c} onClick={()=>change(prev=>avengingAngel(prev,slot))}>Angyal feltöltése · 5. szintű varázslathely</button>}
  </>;
}

export function prayerCost(c:Character,time:string,ritual:boolean,swift:boolean){
  if(c.hp.current<=0||hasIncapacitatingCondition(c.conditions))return "blocked";
  if(ritual)return null;
  if(swift||/bónusz\s*akció|bonus action/i.test(time))return "bonusAction";
  if(!c.combatActive&&!c.fighterChampionTurnStarted&&!c.elderRounds)return null;
  if(isOneActionCastingTime(time))return "action";
  if(/^(?:1\s+)?(?:reakció|reaction)/i.test(time.trim()))return "reaction";
  return null;
}

export function spendPrayer(c:Character,cost:"action"|"bonusAction"|"reaction"):Character{
  const turn=c.turnActionUsage??{action:false,bonusAction:false,reaction:false};
  if(turn[cost]||c.hp.current<=0||hasIncapacitatingCondition(c.conditions))return c;
  return {...c,turnActionUsage:{...turn,[cost]:true}};
}
