import React,{useState} from "react";
import {createRoot} from "react-dom/client";
import {Armiger} from "@/components/Armiger";
import {Forgeknight} from "@/components/Forgeknight";
import {Blades} from "@/components/Blades";
import {Calibaron} from "@/components/Calibaron";
import {Thunderlord} from "@/components/Thunderlord";
import {Trapper} from "@/components/Trapper";
import {MechPanel} from "@/components/Mech";
import {Workshop} from "@/components/Workshop";
import {MasteryActions} from "@/components/MasteryActions";
import {defaultCharacter,normalizeCharacter,type Character} from "@/lib/character";
import {BUILTIN_CONTENT} from "@/lib/content";
import {attackBudget,spendAttack} from "@/lib/attackBudget";
function Fixture(){
 const [id,pick]=useState("armiger");
 return <><select aria-label="Céh" value={id} onChange={e=>pick(e.target.value)}>
 {["armiger","forgeknight","bladeworker","calibaron","mechanaut","thunderlord","trapper","arcane-maester"].map(k=><option key={k}>{k}</option>)}
 </select><Sheet id={id} key={id}/></>
}
function Sheet({id}:{id:string}){
 const [c,change]=useState<Character>(()=>normalizeCharacter({...defaultCharacter(),classId:"craftsman",classLevels:[{classId:"craftsman",level:17}],level:17,subclasses:{craftsman:id},fighterChampionTurnStarted:true,combatActive:id!=="arcane-maester",hp:{current:10,temp:0,max:10},craftWeapons:["dagger"],
 attacks:[{id:"d",name:"Tőr",damage:"1d4",damageType:"szúró",weaponId:"dagger",weaponProperties:["light","finesse"],masterwork:true,explosive:true,extraMasteries:["parry","puncture"],ability:"dex",proficient:true,bonus:0,attackType:"melee"}],
 equipment:[{id:"m",name:"Vért",slot:"armor",masterwork:true,armorType:"heavy",armorClass:16,weight:1,quantity:1,equipped:true}]},[BUILTIN_CONTENT])!);
 const common={c,change,int:3,str:2,dex:3,pb:6,prof:6,busy:false};
 const result=async()=>({total:8,natural:12});
 const value=async()=>8;
 return <>
 <button onClick={()=>change(spendAttack)}>Próbatámadás</button>
 <output id="remaining">{attackBudget(c).remaining}</output>
 {id==="armiger"&&<Armiger {...common} ac={18} roll={value}/>}
 {id==="forgeknight"&&<Forgeknight {...common} mod={()=>3} roll={value}/>}
 {id==="bladeworker"&&<Blades {...common}/>}
 {id==="calibaron"&&<Calibaron {...common}/>}
 {id==="mechanaut"&&<MechPanel {...common} damage={p=>p} roll={result}/>}
 {id==="thunderlord"&&<Thunderlord {...common} roll={value}/>}
 {id==="trapper"&&<Trapper {...common} speed={30} inactive={false} roll={result}/>}
 {id==="arcane-maester"&&<Workshop {...common} intMod={3} strikeSpells={[]} strike={()=>{}} hide={result} cast={()=>{}}/>}
 <MasteryActions {...common} a={c.attacks[0]} mod={()=>3} roll={result}/>
 <output id="state">{JSON.stringify([c.craftUsed,c.etched,c.supplied,c.mech?.mode,c.storm?.spent,c.trapKit?.items.length,c.guildChoices,c.craftStart,c.equipment?.filter(x=>x.itemId==='shortsword').length])}</output>
 </>
}
createRoot(document.getElementById("root")!).render(<Fixture/>);
