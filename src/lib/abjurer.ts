import type {Character} from "./character";
import type {DerivedSpellSlot} from "./engine";
import type {SpellRule} from "@/types/rules";

export const abjurerFeatures=[
 [3,"savant","A védelem tudósa","Két legfeljebb 2. szintű abjurációt írj ingyen a könyvedbe. Minden újabb varázshelyszint további egyet ad."],
 [3,"ward","Arkán védőburok","Varázshellyel elmondott abjurációval létrehozhatod vagy töltheted a burkot. Bónuszakcióval varázshelyet is áldozhatsz rá."],
 [6,"project","Kivetített védelem","Reakcióval egy látható, 30 lábon belüli lény sebzését nyelheted el a burkoddal."],
 [10,"breaker","Varázstörő","Az Ellenvarázslat és a Mágia eloszlatása mindig előkészített. Sikertelen megszakításkor a varázshely megmarad. Az utóbbit bónuszakcióval is használhatod, a próbához hozzáadhatod a jártassági bónuszodat."],
 [14,"resist","Varázsellenállás","Előnyöd van varázslatok elleni mentődobásokra, és ellenállsz a varázslatok sebzésének."]
].map(([level,id,name,description])=>({id:"abjurer."+id,level:Number(level),name:String(name),description:String(description),activation:"passive" as const,effects:[]}));

export function abjurer(c:Character){
 return c.subclasses?.wizard==="abjurer"?c.classLevels.find(row=>row.classId==="wizard")?.level??0:0;
}
export const abjuration=(s:SpellRule)=>/^(abjuráció|abjuration|védőmágia)$/i.test(s.school??"");
export const breakers=["counterspell","dispel-magic"];
export function wardMax(c:Character,int:number){return Math.max(0,2*abjurer(c)+int)}
export function wardCast(c:Character,rank:number,int:number):Character{
 if(abjurer(c)<3||!Number.isInteger(rank)||rank<1||rank>9)return c;
 const max=wardMax(c,int);
 return {...c,arcaneWard:c.arcaneWard===undefined?max:Math.min(max,c.arcaneWard+rank*2)};
}
export function fuelWard(c:Character,s:DerivedSpellSlot,int:number):Character{
 const slots=c.resources?.spellSlots??{},left=slots[s.id]??s.current;
 if(c.arcaneWard===undefined||c.arcaneWard>=wardMax(c,int)||left<=0||c.turnActionUsage?.bonusAction)return c;
 const next=wardCast(c,s.level,int);
 if(next===c)return c;
 return {...next,resources:{...c.resources,spellSlots:{...slots,[s.id]:left-1}},
   turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true}};
}
export function absorbWard(c:Character,damage:number,feet?:number){
 const project=feet!==undefined;
 if(!c.arcaneWard||abjurer(c)<(project?6:3)||!Number.isSafeInteger(damage)||damage<=0||
    (project&&(!Number.isFinite(feet)||feet<0||feet>30||c.turnActionUsage?.reaction)))return {next:c,remaining:damage};
 const absorbed=Math.min(c.arcaneWard,damage);
 return {remaining:damage-absorbed,next:{...c,arcaneWard:c.arcaneWard-absorbed,
   ...(project?{turnActionUsage:{action:false,bonusAction:false,...c.turnActionUsage,reaction:true}}:{})}};
}
export function resolveBreaker(c:Character,slots:DerivedSpellSlot[],failed:boolean):Character{
 if(!c.breakerSlot||abjurer(c)<10)return c;
 const s=slots.find(row=>row.id===c.breakerSlot),left=c.resources?.spellSlots;
 const cleared={...c,breakerSlot:undefined};
 if(!failed||!s)return cleared;
 return {...cleared,resources:{...c.resources,spellSlots:{...left,[s.id]:Math.min(s.max,(left?.[s.id]??s.current)+1)}}};
}
