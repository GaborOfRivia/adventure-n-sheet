import type {Character} from "./character";
import type {DerivedSpellSlot} from "./engine";
import type {SpellRule} from "@/types/rules";
export const divinerFeatures=[
 [3,"savant","A jóslás tudósa","Két legfeljebb 2. szintű jóslást írhatsz ingyen a könyvedbe. Minden újabb varázshelyszint további egyet ad."],
 [3,"portent","Jóslat","Hosszú pihenő után két d20 eredményét jegyzed fel. Körönként egyszer, dobás előtt helyettesítheted a saját vagy egy látható lény d20-próbáját."],
 [6,"expert","Mesteri jóslás","Legalább 2. szintű varázshellyel elmondott jóslás után visszakapsz egy alacsonyabb, legfeljebb 5. szintű elhasznált varázshelyet."],
 [10,"eye","Harmadik szem","Bónuszakcióval válassz 120 láb sötétlátást, minden nyelv olvasását vagy a Láthatatlanság látása varázshely nélküli elmondását a következő pihenőig."],
 [14,"greater","Nagyobb jóslat","Hosszú pihenő után már három jóslatkockát dobsz."]
].map(([level,id,name,description])=>({id:"diviner."+id,level:Number(level),name:String(name),description:String(description),activation:id==="eye"?"bonus" as const:"passive" as const,effects:[]}));
export function diviner(c:Character){
 return c.subclasses?.wizard==="diviner"?c.classLevels.find(row=>row.classId==="wizard")?.level??0:0;
}
export const divination=(s:SpellRule)=>/^(jóslás|divination|divináció)$/i.test(s.school??"");
export const eyeSpell=(c:Character,id:string)=>diviner(c)>=10&&c.thirdEye==="invisible"&&id==="see-invisibility";
export function openEye(c:Character,choice:NonNullable<Character["thirdEye"]>):Character{
 if(diviner(c)<10||c.thirdEye||c.turnActionUsage?.bonusAction)return c;
 return {...c,thirdEye:choice,turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true}};
}
export function portentCount(c:Character){
 const n=diviner(c);
 return n>=14?3:n>=3?2:0;
}
export function portent(c:Character,index:number){
 const value=c.portents?.[index];
 if(c.portentUsed||index>=portentCount(c)||!value||!Number.isInteger(value)||value<1||value>20)return;
 return value;
}
export function usePortent(c:Character,index:number):Character{
 if(!portent(c,index))return c;
 return {...c,portentUsed:true,portentIndex:undefined,portents:c.portents?.filter((_,i)=>i!==index)};
}
export function regain(c:Character,spell:SpellRule,spent:number,slot:DerivedSpellSlot):Character{
 const slots=c.resources?.spellSlots??{},left=slots[slot.id]??slot.current;
 if(diviner(c)<6||!divination(spell)||spent<2||slot.level>=spent||slot.level>5||left>=slot.max)return c;
 return {...c,resources:{...c.resources,spellSlots:{...slots,[slot.id]:left+1}}};
}
