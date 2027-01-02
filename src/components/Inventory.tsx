import { useState, type Dispatch, type SetStateAction } from "react";
import { currencies, type Character, type EquipmentEntry } from "@/lib/character";

const names = { armor:"Páncél", shield:"Pajzs", head:"Fej", cloak:"Köpeny", hands:"Kéz", feet:"Láb", ring:"Gyűrű", neck:"Nyak", belt:"Öv", other:"Egyéb", weapon:"Fegyver", consumable:"Fogyóeszköz" };
const category = (item: EquipmentEntry) => item.kind && item.kind !== "gear" ? item.kind : item.slot;
const fold = (s:string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
export function equip(items: EquipmentEntry[], index:number, equipped:boolean) {
  const slot = items[index].slot;
  return items.map((item,i) => i === index ? {...item,equipped} :
    equipped && (slot === "armor" || slot === "shield") && item.slot === slot ? {...item,equipped:false} : item);
}
export function inventoryWeight(hero:Character) {
  return (hero.equipment ?? []).reduce((n,i)=>n+i.weight*i.quantity,0) +
    currencies.reduce((n,k)=>n+(hero.coins?.[k] ?? 0),0)/50;
}
export function activeAttacks(hero:Character) {
  return hero.attacks.filter(a => {
    const linked = hero.equipment?.filter(i=>i.kind === "weapon" && i.attackId === a.id);
    return !linked?.length || linked.some(i=>i.equipped);
  });
}

export function Inventory({character,setCharacter,strength,ac}:{character:Character;setCharacter:Dispatch<SetStateAction<Character>>;strength:number;ac:number}) {
  const [query,setQuery] = useState("");
  const [filter,setFilter] = useState("");
  const [kind,setKind] = useState<"gear"|"weapon"|"consumable">("gear");
  const items = character.equipment ?? [];
  const save = (equipment:EquipmentEntry[]) => setCharacter(current=>({...current,equipment}));
  const edit = (index:number,patch:Partial<EquipmentEntry>) => save(items.map((item,i)=>index===i?{...item,...patch}:item));
  const weight = Number(inventoryWeight(character).toFixed(4));
  const limit = strength * (character.carryFactor ?? 15);
  const slots=Math.max(0,(character.subclasses?.rogue==="thief"&&character.classLevels.some(x=>x.classId==="rogue"&&x.level>=13)?4:3)-(character.severedSlots??0));
  const used = items.filter(i=>i.attuned&&i.id!==character.opus?.id).length;
  const visible = items.map((item,index)=>({item,index})).filter(({item})=>
    (!filter || filter===category(item) || (filter==="magic" && item.magic) || (filter==="equipped" && item.equipped)) &&
    fold([item.name,item.description,names[category(item)]].join(" ")).includes(fold(query.trim())))
    .sort((a,b)=>Number(b.item.equipped)-Number(a.item.equipped)||a.item.name.localeCompare(b.item.name,"hu"));
  return <section className="pack">
    <div className="pack-stats">
      <div>Páncélosztály<b>{ac}{character.acOverride != null && " · kézi"}</b></div>
      <div>Ráhangolódás<b>{used} / {slots}</b></div>
      <div>Teher érmékkel<b>{weight.toLocaleString("hu-HU")} / {limit} font</b><progress aria-label="Terhelés" value={weight} max={limit || 1}/>{weight>limit && <strong role="alert">Túlterhelve</strong>}</div>
    </div>
    <details><summary>Pénztárca és teherbírás</summary>
      <div className="pack-grid">{currencies.map((k,i)=><label key={k}>{["Réz","Ezüst","Elektrum","Arany","Platina"][i]}
        <input type="number" min={0} value={character.coins?.[k] ?? 0} onFocus={e=>e.target.select()} onChange={e=>{
          const value=Number(e.target.value);
          if(Number.isSafeInteger(value)&&value>=0) setCharacter(c=>({...c,coins:{...c.coins,[k]:value}}));
        }}/></label>)}
        <label>Teherbírás mérete<select value={character.carryFactor ?? 15} onChange={e=>{ const carryFactor=Number(e.target.value); setCharacter(c=>({...c,carryFactor})); }}>
          {[7.5,15,30,60,120].map((n,i)=><option value={n} key={n}>{["Apró","Kicsi / közepes","Nagy","Hatalmas","Óriási"][i]} · ×{n}</option>)}
        </select></label></div>
    </details>
    <details><summary>＋ Új tárgy · {items.length}/200</summary>
  <form className="ddb-equipment-form" onSubmit={(event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    if (!name) return;
    const slot = String(data.get("slot") ?? "other") as EquipmentEntry["slot"];
    const armorClassValue = String(data.get("armorClass") ?? "");
    const dexterityCapValue = String(data.get("dexterityCap") ?? "");
    const shieldBonusValue = String(data.get("shieldBonus") ?? "");
    const armorTypeValue = String(data.get("armorType") ?? "");
    const entry: EquipmentEntry = {
      id: crypto.randomUUID(), name,
        kind, magic: data.has("magic"), description: String(data.get("description") ?? "").trim(),
        attackId: kind === "weapon" ? String(data.get("attackId") || "") : undefined,
      quantity: Math.max(1, Math.floor(Number(data.get("quantity")) || 1)),
      weight: Math.max(0, Number(data.get("weight")) || 0),
      equipped: data.get("equipped") === "on", slot,
      ...(armorClassValue !== "" && Number.isFinite(Number(armorClassValue)) ? { armorClass: Math.max(1, Number(armorClassValue)) } : {}),
      ...(slot === "armor" && ["light", "medium", "heavy"].includes(armorTypeValue) ? { armorType: armorTypeValue as NonNullable<EquipmentEntry["armorType"]> } : {}),
      ...(dexterityCapValue !== "" && Number.isFinite(Number(dexterityCapValue)) ? { dexterityCap: Math.max(0, Number(dexterityCapValue)) } : {}),
      ...(shieldBonusValue !== "" && Number.isFinite(Number(shieldBonusValue)) ? { shieldBonus: Math.max(0, Number(shieldBonusValue)) } : {}),
    };
    if (items.length >= 200) return;
    save(equip([...items, entry], items.length, entry.equipped));
    setQuery(""); setFilter(""); setKind("gear");
    event.currentTarget.reset();
  }}>
    <label>Tárgy neve<input name="name" required maxLength={120} placeholder="Pl. Hátizsák" /></label>
    <label>Darab<input name="quantity" type="number" min="1" max="999" defaultValue="1" /></label>
    <label>Egységsúly (font)<input name="weight" type="number" min="0" max="10000" step="0.01" defaultValue="0" /></label>
    <label>Kategória<select value={kind} onChange={e => setKind(e.target.value as typeof kind)}><option value="gear">Felszerelés</option><option value="weapon">Fegyver</option><option value="consumable">Fogyóeszköz</option></select></label>
    {kind === "weapon" && <label>Kapcsolt támadás<select name="attackId"><option value="">Nincs</option>{character.attacks.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label>}
    {kind === "gear" && <><label>Helye<select name="slot"><option value="other">Egyéb</option><option value="armor">Páncél</option><option value="shield">Pajzs</option><option value="head">Fej</option><option value="cloak">Köpeny</option><option value="hands">Kéz</option><option value="feet">Láb</option><option value="ring">Gyűrű</option><option value="neck">Nyak</option><option value="belt">Öv</option></select></label>
    <label>Páncél AC<input name="armorClass" type="number" min="1" max="30" placeholder="Pl. 14" /></label>
    <label>Páncéltípus<select name="armorType" defaultValue=""><option value="">Nem páncél</option><option value="light">Könnyű</option><option value="medium">Közepes</option><option value="heavy">Nehéz</option></select></label>
    <label>Ügyességkorlát<input name="dexterityCap" type="number" min="0" max="10" placeholder="Közepesnél általában 2" /></label>
    <label>Pajzs AC-bónusz<input name="shieldBonus" type="number" min="0" max="10" placeholder="Alapérték: 2" /></label>
    </>}
    <label>Leírás<textarea name="description" maxLength={2000} /></label>
    <label><input type="checkbox" name="magic"/> Mágikus</label>
    <label className="ddb-equipment-check"><input name="equipped" type="checkbox" /> Felszerelve</label>
    <button disabled={items.length >= 200} type="submit" className="ddb-secondary-button">Tárgy hozzáadása</button>
  </form>
    </details>
    <div className="pack-grid"><input type="search" aria-label="Tárgy keresése" placeholder="Név vagy leírás…" value={query} onChange={e=>setQuery(e.target.value)}/>
    <select aria-label="Tárgyak szűrése" value={filter} onChange={e=>setFilter(e.target.value)}>
      <option value="">Minden tárgy</option><option value="equipped">Felszerelve</option><option value="magic">Mágikus</option>
      {Object.entries(names).map(([id,name])=><option key={id} value={id}>{name}</option>)}
    </select></div>
    {!visible.length && <p>{items.length?"Nincs találat.":"A hátizsák még üres."}</p>}
    {visible.map(({item,index})=><details key={item.id} className={item.equipped?"worn":""}>
      <summary>{item.magic && "✦ "}{item.name} × {item.quantity}
      <small>{names[category(item)]} · {Number((item.weight*item.quantity).toFixed(2))} font{item.equipped && " · Felszerelve"}{item.attuned && " · Ráhangolva"}</small></summary>
      <p>{item.description}</p>
      <p>{item.armorClass && "Alap AC " + item.armorClass}{item.slot==="shield" && "Pajzs +" + (item.shieldBonus ?? 2)} {item.attackId && "Támadás · " + (character.attacks.find(a=>a.id===item.attackId)?.name ?? "hiányzik")}</p>
      <div className="pack-buttons">
      <button type="button" aria-pressed={item.equipped} onClick={()=>save(equip(items,index,!item.equipped))}>{item.equipped?"Levétel":"Felszerelés"}</button>
      {item.id===character.opus?.id?<small>Főmű · nem foglal ráhangolódási helyet</small>:<>
      {item.magic&&<details>
       <summary>Hajnali újratöltés {item.dawn&&item.dawn.left+"/"+item.dawn.max}</summary>
       {!item.dawn?<button type="button" onClick={()=>edit(index,{dawn:{max:1,left:1,gain:1,selected:false}})}>Töltetek követése</button>:<>
        <p>Egyszer használható tulajdonságnál a maximum 1. Változó visszatöltésnél írd be a dobás eredményét.</p>
        {(["max","left","gain"] as const).map(field=><label key={field}>
         {{max:"Maximum",left:"Maradt",gain:"Hajnalban visszatér"}[field]}
         <input type="number" min={field==="left"?0:1} max={field==="max"?999:item.dawn!.max} value={item.dawn![field]} onChange={event=>{
           const d={...item.dawn!};
           d[field]=Math.min(field==="max"?999:d.max,Math.max(field==="left"?0:1,Math.trunc(Number(event.target.value)||0)));
           d.left=Math.min(d.left,d.max);d.gain=Math.min(d.gain,d.max);
           edit(index,{dawn:d});
         }}/>
        </label>)}
        <button type="button" onClick={()=>edit(index,{dawn:undefined})}>Követés kikapcsolása</button>
       </>}
      </details>}
      {item.magic && <button type="button" disabled={!item.attuned && used>=slots} aria-pressed={!!item.attuned} onClick={()=>edit(index,{attuned:!item.attuned})}>{item.attuned?"Ráhangolás megszüntetése":"Ráhangolódás"}</button>}
      <button type="button" disabled={item.quantity===1 && item.kind!=="consumable"} onClick={()=>{
        if(item.quantity>1) edit(index,{quantity:item.quantity-1});
        else if(window.confirm("Felhasználod az utolsó darabot?")) save(items.filter((_,i)=>i!==index));
      }}>{item.kind==="consumable"?"Felhasználás":"−1"}</button>
      <button type="button" disabled={item.quantity>=999} onClick={()=>edit(index,{quantity:item.quantity+1})}>+1</button>
      <button type="button" onClick={()=>{if(window.confirm(item.name+" eltávolítása?"))save(items.filter((_,i)=>i!==index));}}>Eltávolítás</button>
      </>}
      </div>
    </details>)}
  </section>;
}
