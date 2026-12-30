import type {Character} from "./character";
import type {DerivedSheet} from "./engine";

const level=(c:Character)=>c.classLevels.find(row=>row.classId==="ranger")?.level??0;

export function reconcileRanger(c:Character):Character{
  const n=level(c);
  const sub=n>=3?c.subclasses?.ranger:undefined;
  const next={...c};
  if(!sub&&c.subclasses?.ranger){
    next.subclasses={...c.subclasses};
    delete next.subclasses.ranger;
  }
  if(sub!=="hunter")Object.assign(next,{
    hunterPrey:undefined,hunterPreySwap:false,hunterUsed:false,hunterTargets:[],hunterOpening:undefined,hunterLore:undefined
  });
  if(sub!=="hunter"||n<7){next.hunterTactic=undefined;next.hunterTacticSwap=false;}
  if(sub!=="hunter"||n<11)next.hunterSpread=false;
  if(sub!=="hunter"||n<15)next.hunterWard=undefined;
  if(sub!=="gloom-stalker")Object.assign(next,{
    gloomStarted:false,gloomOpening:false,gloomLeap:false,gloomUsed:false,gloomSkipWis:false
  });
  if(sub!=="gloom-stalker"||n<7)next.gloomSave=undefined;
  if(sub!=="gloom-stalker"||n<11){next.gloomFear=[];next.gloomOrigin=undefined;next.gloomExtra=undefined;}
  if(sub!=="fey-wanderer"){next.feyGift=undefined;next.feyHits=[];next.feySkill=undefined;}
  if(sub!=="fey-wanderer"||n<7)next.feyEffects=[];
  if(sub!=="beast-master"){next.companion=undefined;next.beastSwap=false;}
  if(!next.companion||n<15){
    if(next.companion?.shared)next.companion={...next.companion,shared:undefined};
    if(c.activeSpellEffects?.some(e=>e.sharedWithBeast))
      next.activeSpellEffects=c.activeSpellEffects.map(e=>e.sharedWithBeast?{...e,sharedWithBeast:false}:e);
  }
  if(n<11&&next.companion&&((next.companion.strikes??0)>1||next.companion.marked))
    next.companion={...next.companion,strikes:Math.min(1,next.companion.strikes??0),marked:false};
  if(n<14)next.rangerVeil=0;
  if(n<9&&next.rangerExpertise)next.rangerExpertise=next.rangerExpertise.slice(0,n>=2?1:0);
  if(n<2){next.rangerStyle=undefined;next.rangerCantrips=[];next.rangerLanguages=[];next.rangerCantripLevel=undefined;}
  if(!n){next.rangerWeapons=[];next.rangerLocks=[];next.rangerPrepared=[];next.rangerSwap=false;next.rangerTraining=undefined;}
  return next;
}

// Award only newly unlocked capacity, never restore spent uses by lowering a level.
export function rangerCapacity(before:Character,after:Character,old:DerivedSheet,now:DerivedSheet):Character{
  const mage=(c:Character)=>c.classLevels.find(row=>row.classId==="sorcerer")?.level??0;
  const rangerChanged=!!level(after)&&level(after)!==level(before);
  if(!rangerChanged&&(!mage(after)||mage(after)===mage(before)))return after;
  const uses={...after.resources.featureUses},slots={...after.resources.spellSlots};
  const update=(values:Record<string,number>,id:string,max:number,prior?:{current:number;max:number})=>{
    if(values[id]===undefined)return;
    values[id]=prior?Math.min(max,prior.current+Math.max(0,max-prior.max)):Math.min(max,values[id]);
  };
  for(const entry of now.resources){
    if(rangerChanged&&/^(ranger|fey-wanderer|gloom-stalker)\./.test(entry.id))
      update(uses,entry.id,entry.max,old.resources.find(r=>r.id===entry.id));
  }
  for(const slot of now.spellSlots){
    if(slot.id.startsWith("spell-slot-"))update(slots,slot.id,slot.max,old.spellSlots.find(s=>s.id===slot.id));
  }
  return {...after,resources:{...after.resources,featureUses:uses,spellSlots:slots}};
}
