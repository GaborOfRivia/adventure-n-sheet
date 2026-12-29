import {useState,type Dispatch,type SetStateAction} from "react";
import type {Attack,Character} from "@/lib/character";
import {blade,soul,useSoul,type Power} from "@/lib/soulknife";
import {hasIncapacitatingCondition} from "@/lib/engine";

type Props={
 c:Character; change:Dispatch<SetStateAction<Character>>; pb:number; dex:number; busy:boolean;
 last?:{label:string;total:number;kind?:string;natural?:number};
 pending:Record<string,{strike?:Attack;rogueMiss?:boolean}>;
 rolls:Record<string,{total:number;natural:number}>;
 attack:(a:Attack)=>void; damage:(a:Attack)=>void;
 roll:(formula:string,label:string)=>Promise<number|undefined>;
 rend:boolean; clear:()=>void;
};
export function SoulPanel({c,change,pb,dex,busy,last,pending,rolls,attack,damage,roll,rend,clear}:Props){
 const {n,die,left,max}=soul(c);
 const [ranged,range]=useState(false),[strong,strength]=useState(false);
 const [names,setNames]=useState(""),[dc,setDC]=useState(""),[note,show]=useState("");
 const [attempts,mark]=useState<Record<string,unknown>>({});
 const people=names.split(",").map(x=>x.trim()).filter(Boolean);
 const unable=busy||c.hp.current<=0||hasIncapacitatingCondition(c.conditions);
 const disabled=(p:Power)=>unable||useSoul(c,p)===c;
 const check=last&&(last.kind==="skill"||last.kind==="check"&&last.natural!==undefined);
 const allowed=(total:number)=>Number.isInteger(Number(dc))&&Number(dc)>total&&dc.trim()!=="";
 async function spend(p:Power,label:string,base=0,id=""){
   if(disabled(p))return;
   const value=await roll("1d"+die,label);
   if(value===undefined)return;
   const success=base+value>=Number(dc);
   change(prev=>useSoul(prev,p,success,people.join(", ")+" · "+value+" óra"));
   if(p==="jump")show("Teleportálás · legfeljebb "+10*value+" láb. Mozgasd a figurát látható, üres helyre.");
   if(p==="home"||p==="knack"){
     if(id)mark(old=>({...old,[id]:rolls[id]}));
     show(label+" · "+base+" + "+value+" = "+(base+value)+(success?" · Siker, −1 kocka":" · Kudarc, a kocka megmarad"));
   }
 }
 return <details className="book-management"><summary>Lélekpenge · {left}/{max} d{die}</summary>
 <p role="status">{note}</p>
 <p>Szabad kéz szükséges · Vex · Sebzés után ugyanazt a lényt a következő köröd végéig a következő támadásoddal előnnyel támadhatod.</p>
 <label><input type="checkbox" checked={ranged} onChange={e=>range(e.target.checked)}/>Dobás 60/120 láb</label>
 <label><input type="checkbox" checked={strong} onChange={e=>strength(e.target.checked)}/>Erő használata Ügyesség helyett</label>
 <div className="ddb-feature-controls">
 {(["action","bonusAction","reaction"] as const).map(kind=>{
   const a=blade(kind,ranged,strong),x=pending[a.id],hit=rolls[a.id];
   return <div key={a.id}>
    <button type="button" disabled={unable||c.turnActionUsage?.[kind]||kind==="bonusAction"&&!c.soulSecond}
     onClick={()=>attack(a)}>{kind==="reaction"?"Alkalmi · közelharc":kind==="action"?"Támadás":"Másik szabad kéz · bónuszakció"} · {a.damage}</button>
    {x?.strike&&hit&&<>
     <button type="button" disabled={unable||x.rogueMiss} onClick={()=>damage(x.strike!)}>Találat · Sebzés ({hit.total})</button>
     {n>=9&&hit.natural>1&&hit.natural<20&&<button type="button" disabled={disabled("home")||attempts[a.id]===hit||!allowed(hit.total)}
       onClick={()=>void spend("home","Célkereső csapás",hit.total,a.id)}>Mellé · Célkereső csapás</button>}
    </>}
   </div>;
 })}
 </div>
 <label>Próba NF {n>=9?"vagy célpont VÉ":""}<input type="number" value={dc} onChange={e=>setDC(e.target.value)}/></label>
 {check&&last&&<button type="button" disabled={disabled("knack")||!allowed(last.total)} onClick={()=>void spend("knack","Pszi rásegítés",last.total)}>Jártassággal végzett próba javítása · {last.label} ({last.total})</button>}
 <details><summary>Pszichikus suttogás · {c.soulWhispered?"1 kocka":"ingyenes"}</summary>
 <label>Látható lények vesszővel elválasztva (1–{pb})<input maxLength={260} value={names} onChange={e=>setNames(e.target.value)}/></label>
 <button type="button" disabled={disabled("link")||!people.length||people.length>pb||new Set(people).size!==people.length}
 onClick={()=>void spend("link","Pszichikus suttogás")}>Kapcsolódás · Mágikus akció</button>
 {c.soulLink&&<p>{c.soulLink} · 1 mérföld <button type="button" onClick={()=>change(prev=>({...prev,soulLink:undefined}))}>Lezárás</button></p>}
 </details>
 {n>=9&&<button type="button" disabled={disabled("jump")} onClick={()=>void spend("jump","Pszichikus teleportálás")}>Teleportálás · Bónuszakció</button>}
 {n>=13&&<>
 {c.soulVeil&&<button type="button" onClick={()=>change(prev=>({...prev,soulVeil:false}))}>Fátyol lezárása · 1 óra</button>}
 {c.soulVeilUsed?<button type="button" disabled={disabled("restoreVeil")} onClick={()=>change(prev=>useSoul(prev,"restoreVeil"))}>Fátyol visszatöltése · 1 kocka</button>:
 <button type="button" disabled={disabled("veil")||c.soulVeil} onClick={()=>change(prev=>useSoul(prev,"veil"))}>Pszichikus fátyol · Mágikus akció</button>}
 </>}
 {n>=17&&(c.soulRendUsed?<button type="button" disabled={disabled("restoreRend")} onClick={()=>change(prev=>useSoul(prev,"restoreRend"))}>Elmeszaggatás visszatöltése · 3 kocka</button>:
 <button type="button" disabled={!rend||disabled("rend")} onClick={()=>{change(prev=>useSoul(prev,"rend"));clear();show("Bölcsesség-mentő NF "+(8+pb+dex)+" · Kudarc esetén 1 percig kábult, minden köre végén új mentő.")}}>Elmeszaggatás · NF {8+pb+dex}</button>)}
 </details>;
}
