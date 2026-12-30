import {spellSchema} from "@/types/rules";
export const dragonSpell=spellSchema.parse({
  id:"summon-dragon",name:"Sárkány megidézése",englishName:"Summon Dragon",source:"PHB2024",
  level:5,classes:["wizard"],school:"Konjuráció",castingTime:"1 akció",range:"60 láb",
  duration:"1 óra",concentration:true,features:[],
  components:{verbal:true,somatic:true,material:true,materialDescription:"Legalább 500 arany értékű tárgy, amelybe sárkány képét vésték"},
  description:"Egy látható, üres helyen szövetséges sárkányszellem jelenik meg. Közvetlenül utánad cselekszik, akció nélkül adott szóbeli parancsaidat követi. Utasítás nélkül kitér és kerüli a veszélyt. VÉ 14 + varázshelyszint, ÉP 50 + 10 minden 5. feletti szintért. Mozgás és úszás 30 láb, repülés 60 láb. A varázslat végén vagy 0 ÉP-nél eltűnik."
});
