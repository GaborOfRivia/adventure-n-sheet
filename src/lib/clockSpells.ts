import {spellSchema} from "@/types/rules";

const base = {source:"PHB2024", castingTime:"1 akció", classes:["wizard"], concentration:true, features:[]};
export const clockExtras = [
  {...base,id:"summon-construct",name:"Konstrukció megidézése",englishName:"Summon Construct",
    school:"Konjuráció",level:4,range:"90 láb",duration:"1 óra",
    components:{verbal:true,somatic:true,material:true,materialDescription:"Legalább 400 arany értékű zárható ládika"},
    description:"Látható üres helyen agyagból, fémből vagy kőből formált szövetségest idézel. Közvetlenül utánad cselekszik, szóbeli parancsodat akció nélkül követi, utasítás nélkül kitér és kerüli a veszélyt. VÉ 13 + varázshelyszint, ÉP 40 + 15 minden 4. feletti szintért, sebesség 30 láb. Támadásainak száma a varázshely szintjének fele lefelé kerekítve. Nulla ÉP-nél vagy a varázslat végén eltűnik."},
  {...base,id:"wall-of-force",name:"Erőfal",englishName:"Wall of Force",school:"Evokáció",
    level:5,range:"120 láb",duration:"10 perc",
    components:{verbal:true,somatic:true,material:true,materialDescription:"Egy üvegszilánk"},
    description:"Láthatatlan falat emelsz legfeljebb 10 láb sugarú gömbként vagy félgömbként, illetve tíz összefüggő, 10 × 10 lábas sík lapból. Az útjába eső lényeket a választott oldalra tolja. Fizikai áthaladás és éteri utazás ellen is véd. Sebzés és mágiaoszlatás nem bontja le, a Dezintegráció azonnal megsemmisíti."}
].map(s=>spellSchema.parse(s));
