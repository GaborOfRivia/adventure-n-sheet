import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {hasIncapacitatingCondition} from "@/lib/engine";
import {clockIds,clockLevel,clockMove,spendWard,type ClockMove} from "@/lib/clockwork";

const signs=["Szellemfogaskerekek a hátad mögött","Óramutatók a szemedben","Rézfényű bőr","Lebegő képletek és mértani alakzatok","Apró óraszerkezetté változó fókusz","Ketyegés vagy óraütés"];
type Props={c:Character;change:Dispatch<SetStateAction<Character>>;cha:number;busy:boolean;
  draw:(formula:string,label:string)=>Promise<number|undefined>};
export function ClockPanel({c,change,cha,busy,draw}:Props){
  const n=clockLevel(c), ward=c.orderWard;
  const [target,setTarget]=useState(""), [count,setCount]=useState(1);
  const [note,report]=useState("");
  const [pool,setPool]=useState<number|null>(null);
  const [amount,setAmount]=useState(1);
  const blocked=busy||hasIncapacitatingCondition(c.conditions??[]);
  function button(move:ClockMove,label:string,message=""){
    return <button type="button" disabled={blocked||clockMove(c,move,cha,count,target)===c}
      onClick={()=>{change(prev=>clockMove(prev,move,cha,count,target));report(message);if(move==="cavalcade")setPool(100)}}>{label}</button>;
  }
  async function reduce(k:number){
    if(!ward||busy)return;
    const total=await draw(k+"d8","A törvény bástyája · "+ward.target);
    if(total===undefined)return;
    change(prev=>spendWard(prev,k));
    report(ward.target+" · A sebzés "+total+" ponttal csökken (legalább 0 marad).");
  }
  return <section className="ddb-card">
    <strong>Óraműmágia · {clockIds(c).length} állandó varázslat</strong>
    <details className="book-management"><summary>A rend jele · {signs[(c.orderSign??0)-1]??"Válassz"}</summary>
      <select aria-label="A rend jele" value={c.orderSign??0} onChange={e=>{
        const orderSign=Number(e.target.value);change(prev=>({...prev,orderSign}));
      }}><option value={0}>Nincs kiválasztva</option>{signs.map((s,i)=><option value={i+1} key={s}>{s}</option>)}</select>
      <button type="button" disabled={busy} onClick={async()=>{
        const orderSign=await draw("1d6","A rend jele");
        if(orderSign)change(prev=>({...prev,orderSign}));
      }}>1d6</button>
    </details>
    <details className="book-management"><summary>Egyensúly · {Math.max(0,Math.max(1,cha)-(c.balanceSpent??0))} használat</summary>
      <p>Saját előnyös vagy hátrányos dobás előtt külön dönthetsz. Másik látható lény 60 lábon belül a saját lapján normál módban dobjon.</p>
      {button("balance","Másik lény · reakció","Jelezd a célpontnak, hogy előny és hátrány nélkül dobjon.")}
    </details>
    {n>=6&&<details className="book-management"><summary>A törvény bástyája · {ward?ward.target+" · "+ward.dice+"d8":"nincs védelem"}</summary>
      {ward&&<div>Sebzés csökkentése {Array.from({length:ward.dice},(_,i)=>
        <button key={i} type="button" disabled={busy} onClick={()=>void reduce(i+1)}>{i+1}d8</button>)}</div>}
      <input aria-label="Védett lény" placeholder="Önmagam vagy célpont 30 lábon belül" maxLength={80} value={target} onChange={e=>setTarget(e.target.value)}/>
      <select aria-label="Védőkockák" value={count} onChange={e=>setCount(Number(e.target.value))}>{[1,2,3,4,5].map(k=><option key={k} value={k}>{k}d8 · {k} pont</option>)}</select>
      {button("ward",ward?"Védelem lecserélése · akció":"Védelem · akció")}
    </details>}
    {n>=14&&<div>{c.tranceSpent?button("restoreTrance","Transz visszatöltése · 5 pont"):button("trance","A rend transza · bónuszakció")}
      {!!c.orderRounds&&<p>{c.orderRounds} kör · Az ellened dobott támadások nem kaphatnak előnyt.</p>}</div>}
    {n>=18&&<details className="book-management"><summary>Óraműmenet</summary>
      <p>30 láb élű kocka · 100 ÉP elosztása, tárgyjavítás, legfeljebb 6. szintű varázslatok megszüntetése.</p>
      {c.cavalcadeSpent?button("restoreCavalcade","Visszatöltés · 7 pont"):button("cavalcade","Óraműmenet · akció","Oszd el a gyógyítást, majd vezesd át a javításokat és a megszűnt hatásokat az érintett lapokon.")}
      {pool!==null&&<div>
        <p>Maradék gyógyítás · {pool} / 100 ÉP</p>
        <input type="number" aria-label="Kiosztandó ÉP" min={1} max={pool} value={amount}
          onChange={e=>setAmount(Number(e.target.value))}/>
        <button type="button" disabled={!Number.isInteger(amount)||amount<1||amount>pool}
          onClick={()=>{setPool(pool-amount);report(amount+" ÉP kiosztva. Vezesd át a célpont lapjára.")}}>Kiosztás</button>
        <button type="button" onClick={()=>setPool(null)}>Elosztás lezárása</button>
      </div>}
    </details>}
    {note&&<p role="status">{note}</p>}
  </section>;
}
