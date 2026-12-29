import type {Attack,Character,EquipmentEntry} from "./character";
import {WEAPON_BY_ID} from "./weapons";

export function takeRogueKit(c:Character,kit:"A"|"B"):Character {
  if(c.rogueKit || c.classLevels[0]?.classId!=="rogue" || c.classLevels[0].level<1)return c;
  const gp=(c.coins?.gp??0)+(kit==="A"?8:100);
  const updated={...c,rogueKit:kit,coins:{...c.coins,gp}};
  if(kit==="B")return updated;
  const equipment=[...(c.equipment??[])];
  if(equipment.length>191)return c;
  const attacks=[...c.attacks];
  function add(id:string,name:string,weight:number,extra:Partial<EquipmentEntry>={}){
    equipment.push({id:"rogue-kit-"+id,itemId:id,name,weight,quantity:1,slot:"other",kind:"gear",equipped:false,...extra});
  }
  add("leather","Bőrpáncél",10,{slot:"armor",armorType:"light",armorClass:11,
    equipped:!equipment.some(e=>e.equipped&&e.slot==="armor")});
  for(const [i,id] of ["dagger","dagger","shortsword","shortbow"].entries()){
    const w=WEAPON_BY_ID[id];
    const attack:Attack={id:"rogue-kit-"+id+i,name:w.name,ability:"dex",proficient:true,bonus:0,
      damage:w.damage,damageType:w.damageType,attackType:w.attackType,weaponId:id,weaponType:id,
      weaponProperties:w.properties,mastery:w.mastery,weaponNormalRange:w.normalRange,
      weaponLongRange:w.longRange,ammunitionType:w.ammunitionType};
    attacks.push(attack);
    add(id,w.name,id==="dagger"?1:2,{id:attack.id,kind:"weapon",attackId:attack.id});
  }
  add("arrows","Nyílvessző",0.05,{quantity:20,kind:"consumable"});
  add("quiver","Tegez",1);
  add("thieves-tools","Tolvajszerszámok",1);
  add("burglars-pack","Betörőcsomag",42);
  return {...updated,equipment,attacks};
}
