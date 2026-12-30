import {spellSchema} from "@/types/rules";

const base={source:"PHB2024",castingTime:"1 akció",school:"Konjuráció",features:[],concentration:true,duration:"1 perc"};
const components=(materialDescription="")=>({verbal:true,somatic:true,material:!!materialDescription,materialDescription});
export const aberrantExtras=[
 {...base,id:"arms-of-hadar",name:"Hadar karjai",englishName:"Arms of Hadar",level:1,classes:["warlock"],components:components(),range:"Önmagad",concentration:false,duration:"Azonnali",
  saveOrAttack:{type:"save",ability:"str"},saveSuccess:"half",damageFormula:"2d6",damageType:"nekrotikus",upcast:{formulaPerLevel:"1d6",startsAtLevel:2},
  description:"A belőled kitörő indák 10 lábon belül minden lényt Erő-mentőre kényszerítenek. Kudarc esetén 2d6 nekrotikus sebzés és a célpont a következő köre kezdetéig nem használhat reakciót. Siker esetén csak fél sebzést kap. Magasabb szintenként +1d6."},
 {...base,id:"hunger-of-hadar",name:"Hadar éhsége",englishName:"Hunger of Hadar",level:3,classes:["warlock"],components:components("tartósított csáp"),range:"150 láb",
  description:"20 láb sugarú sötét gömb, nehéz terep. A 30 lábon belül hallható suttogás forrását fény nem világítja meg. A teljesen bent lévők vakok. A körét bent kezdő lény 2d6 hidegsebzést kap. Aki bent fejezi be a körét, sikertelen Ügyesség-mentőre 2d6 savsebzést szenved. Magasabb szintenként a két sebzés egyikét növeld 1d6-tal.",
  rollOptions:[{id:"start",label:"Kör eleje",formula:"2d6",damageType:"hideg"},{id:"end",label:"Kör vége · elbukott Ügyesség-mentő",formula:"2d6",damageType:"sav"}]},
 {...base,id:"evards-black-tentacles",name:"Evard fekete csápjai",englishName:"Evard's Black Tentacles",level:4,classes:["wizard"],components:components("egy csáp"),range:"90 láb",
  saveOrAttack:{type:"save",ability:"str"},saveSuccess:"none",damageFormula:"3d6",damageType:"zúzó",
  description:"Egy látható, 20 láb oldalú négyzetben a talaj nehéz tereppé válik. A területen lévő, oda belépő vagy ott kört befejező lény Erő-mentőt tesz, körönként egyszer. Kudarcra 3d6 zúzó sebzést kap és lefogottá válik. Akcióval, sikeres Erő (Atlétika) próbával szabadulhat a varázslat mentőjének NF-je ellen."},
 {...base,id:"summon-aberration",name:"Aberráció megidézése",englishName:"Summon Aberration",level:4,classes:["wizard","warlock"],components:components("tartósított csáp és szemgolyó legalább 400 arany értékű, platinaberakásos fiolában"),range:"90 láb",duration:"1 óra",
  description:"Látható üres helyre idézel egy szövetséges szellemet. Válassz szemlélőrokon, elmenyúzó vagy slaad alakot. Közvetlenül utánad cselekszik, szóbeli parancsodat akció nélkül követi, utasítás nélkül kitér és kerüli a veszélyt. VÉ 11 + varázshelyszint, ÉP 40 + 10 minden 4. feletti szintért. Támadásszáma a varázshely szintjének fele lefelé kerekítve. Nulla ÉP-nél vagy a varázslat végén eltűnik."}
].map(s=>spellSchema.parse(s));
