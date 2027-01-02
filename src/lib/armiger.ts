import {canReplaceAttack,spendAttack} from "./attackBudget";
import type {Character} from "./character";
import type {SubclassRule} from "@/types/rules";
import {level,bonus} from "./craftsman";

export const armiger:SubclassRule={
 id:"armiger",name:"Páncélkovácsok céhe",classId:"craftsman",selectionLevel:3,source:"Valda 2024",
 features:[
  [3,"slam","Páncélroham","Körönként egyszer a Támadás akció egyik támadása helyett páncéloddal nekironthatsz egy 5 lábon belüli lénynek. Sikertelen Erő mentőnél a VÉ-ddel egyező zúzó sebzést szenved, siker esetén a felét. Két használatból rövid pihenővel egyet, hosszúval mindkettőt visszanyered."],
  [3,"tower","Toronypajzs","A kézben tartott pajzs alap VÉ-bónusza +2 helyett +3."],
  [6,"shine","Ragyogó acél","Kezdeményezéskor tetszőleges számú, téged látó lényt hívhatsz ki 30 lábon belül. Sikertelen Bölcsesség mentő esetén a következő saját körük végéig hátránnyal támadnak mindenki mást."],
  [10,"bulwark","Páncél megerősítése","Bónuszakcióval a következő köröd kezdetéig hozzáadod az Erő- vagy Ügyességmódosítódat (legalább +1) a VÉ-dhez, és minden sebzésnek ellenállsz. Hosszú pihenőnként a mestermunka-bónuszoddal egyező alkalommal használhatod."],
  [14,"colossal","Hatalmas roham","A Páncélroham további 2d10 erősebzést okoz. Sikertelen mentőnél a célpont földre kerül. Kezdeményezéskor egy használatot visszanyersz."]
 ].map(([n,id,name,description])=>({level:Number(n),id:String(id),name:String(name),description:String(description),activation:"passive" as const,effects:[]}))
};
export type Plate={spent:number;blocks:number;slam:boolean;guard:number;challenge:boolean};
export const tier=(c:Character)=>c.subclasses?.craftsman===armiger.id?level(c):0;
export function plate(p?:Plate):Plate{
 const count=(n:unknown,max:number)=>Number.isInteger(n)?Math.min(max,Math.max(0,Number(n))):0;
 return {spent:count(p?.spent,2),blocks:count(p?.blocks,4),slam:p?.slam===true,guard:count(p?.guard,10),challenge:p?.challenge===true};
}
export function ready(c:Character){
 return tier(c)>=3&&c.hp.current>0&&(c.wearingArmor||c.equipment?.some(x=>x.slot==="armor"&&x.equipped));
}
export function opening(c:Character):Character{
 const n=tier(c),p=plate(c.plate);
 return n<6?c:{...c,plate:{...p,challenge:true,spent:Math.max(0,p.spent-Number(n>=14))}};
}
export function restPlate(c:Character,rest:"short"|"long"):Character{
 if(!c.plate)return c;
 const p=plate(c.plate);
 return {...c,plate:rest==="long"?plate():{...plate(),blocks:p.blocks,spent:Math.max(0,p.spent-1)}};
}
export function usePlate(c:Character,mod?:number):Character{
 const p=plate(c.plate),n=tier(c),usage={action:false,bonusAction:false,reaction:false,...c.turnActionUsage};
 if(!ready(c))return c;
 if(mod!==undefined){
  if(n<10||!Number.isInteger(mod)||usage.bonusAction||p.blocks>=bonus(n))return c;
  return {...c,plate:{...p,blocks:p.blocks+1,guard:Math.max(1,mod)},turnActionUsage:{...usage,bonusAction:true}};
 }
 if(p.spent>=2||p.slam||!canReplaceAttack(c))return c;
 return {...spendAttack(c),plate:{...p,spent:p.spent+1,slam:true}};
}
export function slamDamage(ac:number,force:number,saved:boolean){
 return {blunt:saved?Math.floor(ac/2):ac,force,prone:!saved&&force>0};
}
