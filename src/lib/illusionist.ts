import type {Character} from "./character";
import type {DerivedSpellSlot} from "./engine";
import type {SpellRule} from "@/types/rules";

export const illusionistFeatures=[
 [3,"savant","Az illúzió tudósa","Két legfeljebb 2. szintű illúziót tanulsz ingyen. Minden új varázshelyszint további egyet ad."],
 [3,"improved","Tökéletesített illúziók","Illúzióid szóbeli összetevő nélkül működnek. Legalább 10 láb hatótáv esetén további 60 lábat kapsz. A Kisebb illúzió bónuszakcióval is elmondható, egyszerre képpel és hanggal."],
 [6,"phantasms","Káprázatlények","A bestia és a tündérlény idézése mindig előkészített. Illúzióként is elmondhatod őket. Mindkettőt hosszú pihenőnként egyszer varázshely nélkül, fele ÉP-vel idézheted meg."],
 [10,"self","Illuzórikus más","Találatkor reakcióval egy képmásra irányítod a támadást, amely így automatikusan célt téveszt. Pihenővel vagy legalább 2. szintű varázshellyel tölthető vissza."],
 [14,"reality","Illuzórikus valóság","Varázshellyel elmondott, még aktív illúziód egy élettelen, nem mágikus tárgyát a körödben bónuszakcióval egy percre valóságossá teheted. Nem okozhat sebzést vagy állapotot."]
].map(([level,id,name,description])=>({id:"illusionist."+id,level:Number(level),name:String(name),description:String(description),activation:id==="self"?"reaction" as const:id==="reality"?"bonus" as const:"passive" as const,effects:[]}));

export function illusionist(c:Character){
 return c.subclasses?.wizard==="illusionist"?c.classLevels.find(row=>row.classId==="wizard")?.level??0:0;
}
export const illusion=(s:SpellRule)=>/^(illusion|illúzió)$/i.test(s.school??"");
export const phantasms=["summon-beast","summon-fey"];
export function canSummon(c:Character,id:string){
 return illusionist(c)>=6&&phantasms.includes(id)&&!c.phantasmSpent?.includes(id);
}
export function improved(c:Character,s:SpellRule,spectral=false):SpellRule{
 const n=illusionist(c);
 if(n<3||!(illusion(s)||spectral&&n>=6&&phantasms.includes(s.id)))return s;
 const range=s.range.replace(/^(\d+)\s*(feet|ft\.?|láb)/i,(original,num)=>Number(num)>=10?(Number(num)+60)+" láb":original);
 return {...s,range,school:"Illúzió",components:{...s.components,verbal:false},
   ...(s.id==="minor-illusion"?{castingTime:"1 akció",description:"Egyszerre képet és hangot is létrehozhatsz. Bónuszakcióval is elmondható. "+s.description}:{})};
}
export function summonHP(id:string,level:number,air:boolean,free:boolean){
 const hp=id==="summon-beast"?(air?20:30)+5*(level-2):30+10*(level-3);
 return free?Math.floor(hp/2):hp;
}
export function duplicate(c:Character,slot?:DerivedSpellSlot):Character{
 if(illusionist(c)<10)return c;
 if(slot){
   const slots=c.resources?.spellSlots??{},left=slots[slot.id]??slot.current;
   if(!c.duplicateUsed||slot.level<2||left<1)return c;
   return {...c,duplicateUsed:false,resources:{...c.resources,spellSlots:{...slots,[slot.id]:left-1}}};
 }
 if(c.duplicateUsed||c.turnActionUsage?.reaction)return c;
 return {...c,duplicateUsed:true,turnActionUsage:{action:false,bonusAction:false,...c.turnActionUsage,reaction:true}};
}
export function tangible(c:Character){
 if(illusionist(c)<14)return [];
 return [...(c.concentrationSpell?[c.concentrationSpell]:[]),...(c.activeSpellEffects??[])].filter(s=>s.realityReady&&(s.remainingSeconds??1)>0);
}
export function realize(c:Character,id:string,name:string):Character{
 if(!name.trim()||c.turnActionUsage?.bonusAction||!c.fighterChampionTurnStarted||!tangible(c).some(s=>s.spellId===id))return c;
 return {...c,turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true},
   realObjects:[...(c.realObjects??[]),{name:name.trim().slice(0,80),rounds:10}],
   concentrationSpell:c.concentrationSpell?.spellId===id?{...c.concentrationSpell,realityReady:false}:c.concentrationSpell,
   activeSpellEffects:c.activeSpellEffects?.map(s=>s.spellId===id?{...s,realityReady:false}:s)};
}
export function tickReality(c:Character){
 return c.realObjects?.filter(o=>o.rounds>1).map(o=>({...o,rounds:o.rounds-1}));
}
