import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import type {DerivedSpellSlot} from "@/lib/engine";
import {archLevel,archSpells,restoreWard,stepAllowed,stepsLeft,type StepMode} from "@/lib/archfey";

type Props={c:Character;change:Dispatch<SetStateAction<Character>>;cha:number;dc:number;slot?:DerivedSpellSlot;
 rows:{id:string;name:string}[];paid:boolean;busy:boolean;cast:(mode:StepMode)=>void;
 pending:"woven"|"step"|null;close:()=>void;roll:(formula:string,label:string)=>Promise<{total:number}|null>};
export function ArchfeyPanel({c,change,cha,dc,slot,rows,paid,busy,cast,pending,close,roll}:Props){
 const n=archLevel(c),left=stepsLeft(c,cha);
 const [note,report]=useState("");
 const resolve=(msg:string)=>{report(msg);close()};
 async function effect(kind:"self"|"ally"|"from"|"to"){
  const refresh=kind==="self"||kind==="ally";
  const result=await roll(refresh?"1d10":"2d10",refresh?"Frissítő lépés · Ideiglenes ÉP":"Rémítő lépés · pszichikai");
  if(!result)return;
  if(kind==="self")change(prev=>({...prev,hp:{...prev.hp,temp:Math.max(prev.hp.temp,result.total)}}));
  resolve(refresh?(kind==="self"?"Saját karakter":"Egy 10 lábon belüli látható lény")+" · "+result.total+" ideiglenes ÉP":
    (kind==="from"?"Indulási":"Érkezési")+" hely 5 lábán belül BÖL mentő NF "+dc+" · Kudarcra "+result.total+" pszichikai sebzés.");
 }
 function step(mode:StepMode,title:string){
  return <button type="button" disabled={busy||!stepAllowed(c,cha,mode)||mode==="paidEscape"&&!paid} onClick={()=>{
   if((mode==="escape"||mode==="paidEscape")&&!window.confirm("Most szenvedtél el sebzést?"))return;
   report("");cast(mode);
  }}>{title}</button>;
 }
 return <section className="ddb-feature-controls">
 <strong>Főtündér · Tündérléptek {left}/{Math.max(1,cha)}</strong>
 {pending==="woven"&&<fieldset><legend>Elbűvölő mágia</legend>
 {step("woven","Ködlépés az akció részeként")}<button type="button" onClick={close}>Kihagyás</button></fieldset>}
 {pending==="step"&&<fieldset disabled={busy}><legend>Ködlépés · Egy hatást választhatsz</legend>
 <small>Teleportálj egy látható, üres helyre 30 lábon belül.</small>
 <button type="button" onClick={()=>effect("self")}>Frissítő · Saját 1d10 ideiglenes ÉP</button>
 <button type="button" onClick={()=>effect("ally")}>Frissítő · Másik lény 10 lábon belül</button>
 <button type="button" onClick={()=>resolve("Az indulási hely 5 lábán belül BÖL mentő NF "+dc+". Kudarcra mások ellen hátrány a támadásokra a következő köröd kezdetéig.")}>Ingerlő lépés</button>
 {n>=6&&<>
 <button type="button" onClick={()=>{change(prev=>({...prev,archVeil:true}));resolve("Láthatatlan vagy a következő köröd kezdetéig, támadásig, sebzésokozásig vagy varázslásig.")}}>Eltűnő lépés</button>
 <button type="button" onClick={()=>effect("from")}>Rémítő · Indulás</button>
 <button type="button" onClick={()=>effect("to")}>Rémítő · Érkezés</button></>}
 <button type="button" onClick={()=>resolve("")}>Hatás nélkül</button></fieldset>}
 {note&&<small role="status">{note}</small>}
 {c.archVeil&&<button type="button" onClick={()=>change(prev=>({...prev,archVeil:false}))}>Láthatatlanság megszüntetése</button>}
 <details className="book-management"><summary>Ködlépés és patrónusvarázslatok</summary>
 {step("free","Ködlépés · Bónuszakció, hely nélkül")}
 {n>=6&&<>{step("escape","Ködös menekülés · Reakció, hely nélkül")}{step("paidEscape","Ködös menekülés · Reakció, varázshelyből")}</>}
 {n>=10&&<><p>Bűvölés elleni immunitás · Tündéri védelem az ÉP ablakban</p>
 {c.archWardSpent&&<button type="button" disabled={busy||restoreWard(c,slot)===c} onClick={()=>change(prev=>restoreWard(prev,slot))}>Védelem visszatöltése · 1 paktumhely</button>}</>}
 <p>{archSpells(c).map(id=>rows.find(s=>s.id===id)?.name).join(" · ")}</p>
 </details></section>;
}