import type {Attack,Character,EquipmentEntry} from "./character";
import {WEAPON_BY_ID} from "./weapons";

export const languages2024 = [
  "Közös","Közös jelnyelv","Sárkány","Törpe","Elf","Óriás","Gnóm","Goblin","Félszerzet","Ork",
  "Mélységi (Abyssal)","Égi","Mélységi beszéd (Deep Speech)","Druida","Pokoli","Ősi (Primordial)",
  "Tündér","Tolvajnyelv","Alvilági közös (Undercommon)"
];

export function takeRangerKit(c:Character,kit:"A"|"B"):Character {
  if(c.rangerKit || c.classLevels[0]?.classId!=="ranger" || c.classLevels[0].level<1)return c;
  const gp=(c.coins?.gp??0)+(kit==="A"?7:150);
  const updated={...c,rangerKit:kit,coins:{...c.coins,gp}};
  if(kit==="B")return updated;
  const equipment=[...(c.equipment??[])];
  if(equipment.length>192)return c;
  const attacks=[...c.attacks];
  function add(id:string,name:string,weight:number,extra:Partial<EquipmentEntry>={}){
    equipment.push({id:"ranger-kit-"+id,itemId:id,name,weight,quantity:1,slot:"other",kind:"gear",equipped:false,...extra});
  }
  add("studded-leather","Szegecselt bőrpáncél",13,{slot:"armor",armorType:"light",armorClass:12,
    equipped:!equipment.some(e=>e.equipped&&e.slot==="armor")});
  for(const id of ["scimitar","shortsword","longbow"]){
    const w=WEAPON_BY_ID[id];
    const attack:Attack={id:"ranger-kit-"+id,name:w.name,ability:"dex",proficient:true,bonus:0,
      damage:w.damage,damageType:w.damageType,attackType:w.attackType,weaponId:id,weaponType:id,
      weaponProperties:w.properties,mastery:w.mastery,weaponNormalRange:w.normalRange,
      weaponLongRange:w.longRange,ammunitionType:w.ammunitionType};
    attacks.push(attack);
    add(id,w.name,id==="scimitar"?3:2,{kind:"weapon",attackId:attack.id});
  }
  add("arrows","Nyílvessző",0.05,{quantity:20,kind:"consumable"});
  add("quiver","Tegez",1);
  add("mistletoe","Fagyöngyág (druida fókusz)",0);
  add("explorers-pack","Felfedezőcsomag",55);
  return {...updated,equipment,attacks};
}
