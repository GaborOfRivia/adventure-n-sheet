import {plannedWeapon} from "@/lib/craftsman";
import {packages,startCraft,canFold,steelTypes,type Package} from "@/lib/craftStart";
import {Artisan} from "./Artisan";
import type {SpellRule} from "@/types/rules";
import {Forge} from "./Forge";
import {useState,type Dispatch,type SetStateAction} from "react";
import type {Attack,Character} from "@/lib/character";
import {commission,guildCount,recipes,isMaester,level,bonus,slots,instantLeft,craft,selectWeapon,options} from "@/lib/craftsman";
import {hasIncapacitatingCondition} from "@/lib/engine";
import {WEAPON_CATALOG} from "@/lib/weapons";
import {canStrike,strikeItem,eligible,learn,sever} from "@/lib/guild";
import {SPELLS,spellDisplayName,FEATS} from "@/lib/rules";

export function Workshop({strikeSpells,strike,intMod,c,change,hide,busy,cast}:{strikeSpells:SpellRule[];strike:(s:SpellRule)=>void;intMod:number;cast:(s:SpellRule,name:string,detail:string,store:boolean)=>void;hide:()=>Promise<unknown>;busy:boolean;c:Character;change:Dispatch<SetStateAction<Character>>}){
 const n=level(c),b=bonus(n),list=c.craftWeapons??[];
 const [name,rename]=useState(""),[cost,price]=useState(""),[key,pick]=useState("");
 const weapons=c.attacks.filter(a=>a.weaponId&&a.attackType);
 const current=weapons.find(a=>a.id===key)??weapons[0];
 const w=current&&plannedWeapon(current);
 function patch(data:Partial<Attack>){
  if(!w)return;
  change(p=>({...p,attacks:p.attacks.map(a=>a.id===w.id?{...a,...data}:a)}));
 }
 function add(instant:boolean){
  if(!window.confirm(instant?"Nem mágikus felszerelés, és nem fegyver, páncél, pajzs vagy főzet?":"Nem mágikus tárgy, rendelkezésre állnak a szerszámok és alapanyagok?"))return;
  const id=crypto.randomUUID();
  change(p=>craft(p,name,Number(cost),id,instant));rename("");price("");
 }
 const valid=name.trim()&&Number(cost)>0&&Number.isFinite(Number(cost));
 const confirmRest=()=>!c.combatActive&&window.confirm("Előkészíted a következő hosszú pihenőre? A szerszámokról és legalább 50 aranynyi anyagról te gondoskodsz. Az anyagköltséget kézzel vezesd.");
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm">
  <summary className="cursor-pointer font-semibold">Mesterember · mestermunka +{b} · azonnali készítés {instantLeft(c)}/2</summary>
  <div className="mt-2 grid gap-2 [&_select]:max-w-full [&_select]:bg-background [&_button]:rounded [&_button]:border [&_button]:p-2 [&_button:disabled]:opacity-50">
   {!c.craftStart&&<details><summary>Kezdőfelszerelés és szerszámok</summary>
    <p>A választás egyszeri. A csomag a meglévő felszerelésedhez és pénzedhez adódik. Az új tárgyakat a felszerelésnél veheted kézbe vagy öltheted magadra.</p>
    <fieldset disabled={busy||c.combatActive} className="grid gap-2">
     {(c.classLevels[0]?.classId==="craftsman"?["A","B","C","tools"]:["tools"]).map(code=>{
      const key=code as Package|"tools",label=key==="tools"?"Csak az univerzális szerszámkészlet":key+" · "+packages[key]+" és a szerszámkészlet";
      const full=startCraft(c,key,"preview")===c;
      return <button type="button" key={key} disabled={full} onClick={()=>{
       if(!window.confirm(label+" hozzáadása? Ha már felvetted a csomagot, válaszd a kézi rögzítést."))return;
       const prefix=crypto.randomUUID();
       change(p=>startCraft(p,key,prefix));
      }}>{label}{full?" · nincs elég hely":""}</button>
     })}
     <button type="button" onClick={()=>{if(window.confirm("Már minden tárgyat és pénzt felvettél?"))change(p=>({...p,craftStart:"manual"}))}}>Már kézzel rögzítettem</button>
    </fieldset>
   </details>}
   <details><summary>Kiképzés és fegyvermesterségek</summary>
    <p>Egyszerű és harci fegyverek, minden kézművesszerszám, könnyű és közepes páncél, pajzs. Kezdő kasztként nehéz páncél is. Univerzális szerszámkészlet · 75 arany.</p>
    <div className="grid gap-2">
    {Array.from({length:slots(n)},(_,i)=><select key={i} aria-label={"Fegyver "+(i+1)} disabled={!!c.combatActive||i>list.length||!!list[i]&&c.craftSwap} value={list[i]??""} onChange={e=>{
     const id=e.target.value;if(list[i]&&!window.confirm('Hosszú pihenő végén cserélsz fegyvertípust?'))return;change(p=>selectWeapon(p,i,id));
    }}><option value="">Fegyvertípus {i+1}</option>{WEAPON_CATALOG.map(a=><option key={a.id} value={a.id} disabled={list.includes(a.id)}>{a.name} · {a.mastery}</option>)}</select>)}
    <small>Hosszú pihenőnként egy csere.</small>
    {n>=2&&<select aria-label="Harci stílus" value={c.craftStyle??""} disabled={!!c.craftStyle&&n<=(c.craftStyleLevel??0)} onChange={e=>{
     const id=e.target.value;if(id)change(p=>({...p,craftStyle:id,craftStyleLevel:n}));
    }}><option value="">Harci stílus</option>{FEATS.filter(f=>f.category==="fighting-style").map(f=><option key={f.id} value={f.id} disabled={c.featIds?.includes(f.id)||c.fighterFightingStyleFeatIds?.includes(f.id)||[c.captainStyle,c.paladinStyle,c.rangerStyle].includes(f.id)}>{f.name}</option>)}</select>}
    </div>
   </details>
   {isMaester(c)&&<details><summary>Arkán tanoncság · Intelligencia</summary>
    <p>{SPELLS.filter(s=>s.id==="true-strike").map(s=>spellDisplayName(s)).join("")} · állandó</p>
    {[0,1].map(i=><select key={i} aria-label={"Varázslói trükk "+(i+1)} value={c.guildChoices?.[i]??""}
      disabled={i>(c.guildChoices?.length??0)||!!c.guildChoices?.[i]&&n<=(c.guildChoiceLevel??n)}
      onChange={e=>{
       const s=SPELLS.find(x=>x.id===e.target.value);
       if(s&&window.confirm(spellDisplayName(s)+" megtanulása? A választást szintlépéskor módosíthatod."))change(p=>learn(p,i,s));
      }}>
     <option value="" disabled>Válassz varázstrükköt</option>
     {SPELLS.filter(eligible).map(s=><option key={s.id} value={s.id} disabled={c.guildChoices?.[1-i]===s.id}>{spellDisplayName(s)}</option>)}
    </select>)}
   </details>}
   {isMaester(c)&&n>=6&&<details><summary>Arkán csapás · {c.guildStrike||"Támadás"}</summary>
    <p>A saját körödben egy támadást helyettesít. A másik támadást a fegyverednél dobd.</p>
    <fieldset disabled={busy||!canStrike(c)||hasIncapacitatingCondition(c.conditions??[])}>
     {strikeSpells.map(s=><button type="button" key={s.id} onClick={()=>strike(s)}>{spellDisplayName(s)}</button>)}
     {c.equipment?.filter(x=>x.magic).map(x=><button type="button" key={x.id} onClick={()=>{
      if(!window.confirm(x.name+" · Használhatod a tárgyat, és Mágia akciót igényel? A hatást kézzel alkalmazd."))return;
      const value=x.dawn?window.prompt("Elköltött töltetek (maradt "+x.dawn.left+")","1"):"0";
      if(value===null)return;
      const cost=Number(value);
      if(!value.trim()||!Number.isSafeInteger(cost)||cost<0||cost>(x.dawn?.left??0)){window.alert("Érvénytelen töltetszám.");return}
      change(p=>strikeItem(p,x.id,cost));
     }}>{x.name}</button>)}
    </fieldset>
   </details>}
   {isMaester(c)&&n>=14&&<details><summary>Varázstárgyak újratöltése · {c.guildRechargeUsed?"elhasználva":"rövid pihenő"}</summary>
     <p>A felszerelésben állítsd be a hajnali tölteteket. A következő rövid pihenő végén legfeljebb {Math.max(0,intMod)} kijelölt tárgy töltődik újra. Hosszú pihenőnként egyszer használható.</p>
     {c.equipment?.map((x,i)=>x.magic&&x.dawn&&x.dawn.left<x.dawn.max&&<label key={x.id} className="block">
      <input type="checkbox" checked={x.dawn.selected} disabled={c.guildRechargeUsed||!x.dawn.selected&&(c.equipment?.filter(y=>y.dawn?.selected).length??0)>=intMod}
       onChange={e=>{
        const selected=e.target.checked;
        change(p=>({...p,equipment:p.equipment?.map((y,j)=>j===i&&y.id===x.id&&y.dawn?{...y,dawn:{...y.dawn,selected}}:y)}));
       }}/> {x.name} · {x.dawn.left}/{x.dawn.max} (+{Math.min(x.dawn.gain,x.dawn.max-x.dawn.left)})
     </label>)}
   </details>}
   {isMaester(c)&&n>=10&&<details><summary>Kapcsolat megszakítása · reakció</summary>
    <p>Pihenőig zárolt helyek száma: {c.severedSlots??0}</p>
    {c.guildShield&&c.turnActionUsage?.reaction&&<strong>Aktív pajzs a következő köröd kezdetéig</strong>}
    {!c.equipment?.some(x=>x.magic&&x.attuned&&x.id!==c.opus?.id)&&<small>Nincs leválasztható tárgy.</small>}
    {c.equipment?.filter(x=>x.magic&&x.attuned&&x.id!==c.opus?.id).map(x=>
     <button type="button" key={x.id} disabled={busy||!!c.turnActionUsage?.reaction||c.hp.current<=0||hasIncapacitatingCondition(c.conditions??[])}
      onClick={()=>{if(window.confirm("Támadás talált el? Megszünteted a ráhangolást erre a tárgyra? "+x.name))change(p=>sever(p,x.id))}}>{x.name}</button>)}
   </details>}
   {isMaester(c)&&<details><summary>Varázstárgyak · {n*25} arany / éj</summary>
    <p>A közönséges és mágikus munkák ugyanazt az éjszakát használják. Az alapanyagokat kézzel vond le.</p>
    {recipes.filter(r=>n>=r.tier).map(r=>{
     const count=guildCount(c,r.tier);
     return <label key={r.tier} className="grid gap-1 my-2">
      {r.tier}. szint · {r.cost} arany · {count}/{r.max===Infinity?"∞":r.max}
      <select value="" disabled={count>=r.max||(c.projects?.length??0)>=100} onChange={e=>{
       const item=e.target.value;
       if(!item||!window.confirm(item+" · "+r.cost+" arany értékű alapanyag rendelkezésre áll?"))return;
       const id=crypto.randomUUID();
       change(p=>commission(p,item,id));
      }}>
       <option value="">Éjszakai munkához adás…</option>
       {r.names.map(name=><option key={name}>{name}</option>)}
      </select>
     </label>
    })}
   </details>}
   <details><summary>Műhely · {n*10} arany / hosszú pihenő</summary>
    <div className="grid gap-2">
     <input placeholder="Tárgy neve" maxLength={100} value={name} onChange={e=>rename(e.target.value)}/>
     <input type="number" min="0.01" step="0.01" placeholder="Érték aranyban" value={cost} onChange={e=>price(e.target.value)}/>
     <button type="button" disabled={!valid||!!c.combatActive&&!c.fighterChampionTurnStarted||Number(cost)>50||!instantLeft(c)||c.turnActionUsage?.action||c.hp.current<=0||hasIncapacitatingCondition(c.conditions)||(c.equipment?.length??0)>=200} onClick={()=>add(true)}>Azonnali készítés · akció · legfeljebb 50 arany</button>
     <button type="button" disabled={!valid||(c.projects?.length??0)>=100} onClick={()=>add(false)}>Éjszakai munkákhoz adás</button>
     <small>A kész tárgy a felszerelésbe kerül. Súlyát és az anyagköltséget kézzel vezesd. Az azonnali tárgyak hosszú pihenő végén eltűnnek.</small>
     {c.equipment?.filter(e=>e.temporaryCraft).map(e=><small key={e.id}>{e.name} · ideiglenes</small>)}
     {c.projects?.map(j=><button type="button" key={j.id} onClick={()=>change(p=>({...p,projects:p.projects?.map(x=>x.id===j.id?{...x,paused:!x.paused}:x)}))}>{j.name} · még {j.left/100} arany · {j.paused?"Folytatás":"Szüneteltetés"}</button>)}
    </div>
   </details>
   <details><summary>Mestermunkák · fegyver +{b}{n>=2&&" · páncél +"+Math.ceil(b/2)}</summary>
    <div className="grid gap-2">
    {!w?<small>Először adj hozzá egy fegyvert a támadásaidhoz.</small>:<>
     <select aria-label="Mestermunka fegyver" value={w.id} onChange={e=>pick(e.target.value)}>{weapons.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select>
     <small>A fejlesztés, a sebzéstípus és a mesterségek a következő hosszú pihenő végén lépnek életbe.</small>
     {(w.pendingMasterwork||w.plannedType||w.plannedMasteries)&&<button type="button" disabled={!!c.combatActive} onClick={()=>patch({pendingMasterwork:undefined,plannedType:undefined,plannedMasteries:undefined})}>Fegyverterv visszavonása</button>}
     {!w.masterwork?<button type="button" disabled={!!c.combatActive} onClick={()=>{if(confirmRest())patch({pendingMasterwork:true})}}>Fegyver fejlesztése · 50+ arany</button>:<>
      <label><input type="checkbox" disabled={w.pendingMasterwork} checked={w.pendingMasterwork||w.masterworkActive!==false} onChange={e=>patch({masterworkActive:e.target.checked})}/> +{b} támadásra és sebzésre az eredeti bónusz helyett</label>
      {n>=5&&<select aria-label="Hajtogatott acél" value={w.damageType} disabled={!!c.combatActive} onChange={e=>{
       const type=e.target.value;
       if(canFold(c,w,type))patch({plannedType:type===current.damageType?undefined:type});
      }}>
       {[...new Set([w.damageType,...steelTypes])].map(t=><option key={t} disabled={t!==w.damageType&&!canFold(c,w,t)}>{t}</option>)}
      </select>}
      {Array.from({length:n>=17?2:1},(_,i)=><select key={i} aria-label={"Mesterség "+(i+2)} value={w.extraMasteries?.[i]??""} disabled={!!c.combatActive||i===1&&!w.extraMasteries?.[0]} onChange={e=>{
       const id=e.target.value;if(!id||c.combatActive)return;
       const next=[...w.extraMasteries??[]];next[i]=id;patch({plannedMasteries:next});
      }}><option value="">Mesterség {i+2}</option>{options(w,n).map(([id,label])=><option key={id} value={id} disabled={w.extraMasteries?.includes(id)}>{label}</option>)}</select>)}
      <small>A mesterségek a támadásnál nyithatók meg. A sebzésképletbe írt mágikus bónuszt külön távolítsd el.</small>
     </>}
    </>}
    {n>=2&&<>
     {!c.equipment?.some(e=>e.slot==="armor")&&<small>A felszerelésben adj hozzá egy páncélt.</small>}
     {c.equipment?.filter(e=>e.slot==="armor").map(e=>e.masterwork?<label key={e.id}>{e.name} · AC-ben már szereplő mágikus bónusz <select value={e.armorEnchantBonus??0} onChange={ev=>{
      const value=Number(ev.target.value);change(p=>({...p,equipment:p.equipment?.map(x=>x.id===e.id?{...x,armorEnchantBonus:value}:x)}));
     }}>{[0,1,2,3].map(x=><option key={x}>{x}</option>)}</select></label>:<button key={e.id} type="button" disabled={!!c.combatActive||!e.armorClass} onClick={()=>{if(e.pendingMasterwork||confirmRest())change(p=>({...p,equipment:p.equipment?.map(x=>x.id===e.id?{...x,pendingMasterwork:!x.pendingMasterwork}:x)}))}}>{e.name} · {e.pendingMasterwork?"Fejlesztés visszavonása":"Fejlesztés hosszú pihenőkor · 50+ arany"}</button>)}
    </>}
    </div>
   </details>
   {n>=9&&<Artisan c={c} change={change} busy={busy} cast={cast}/>}
   {n>=6&&<Forge c={c} change={change} busy={busy} hide={hide}/>}
  </div>
 </details>;
}
