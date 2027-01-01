import type {Character} from "./character";

export const discoveries=[
 ["alter","Átalakítás alkímiája","Két további ital fér el nálad. Négy külön reagenst kapsz kizárólag főzéshez. Új átalakító italokat tanulsz."],
 ["poison","Mérgek alkímiája","Két további ital, új méregreceptek és jártasság a méregkeverő készletben. Méregsebzésed figyelmen kívül hagyja az ellenállást."],
 ["restore","Gyógyítás alkímiája","Két további ital és új receptek. A gyógyital, erősebb és kiváló gyógyital két adagot tartalmaz."],
 ["arcane","Arkán tanulmányok","Válassz két varázstrükköt, egy 1. és egy 2. szintű varázslóvarázslatot. Intelligenciával varázsolsz. A két varázslat mindig előkészített, hosszú pihenőnként egyszer ingyenes, illetve varázshelyből is elmondható. Használat akcióval a szintjének megfelelő reagensért visszatölthető. Szintlépéskor egy választás azonos szintűre cserélhető."],
 ["combat","Harci tanulmányok","Hadi fegyverek, közepes páncél és pajzs. Bónuszakcióval támadhatsz nem nehéz, bombától eltérő fegyverrel. Közelharci fegyver találatakor egy reagensért +1d10 tűzsebzést okozhatsz."],
 ["basic","Az alkímia alapjai","Egy reagensből négy fiola készülhet egy ital helyén, tetszőleges arányban savból, alkimistatűzből, szenteltvízből vagy olajból. Hosszú pihenőig hatnak, az alkimista NF-et használják. Feltöltött bomba mellett bónuszakcióval dobhatsz fiolát vagy olajozhatsz területet. Olajhoz az Intelligencia módosítód, a többihez egy extra sebzéskocka jár."],
 ["guided","Irányított bombák","+1 a bombák támadására, a 11. szinttől +2, kétszeres hatótáv. Hibázáskor egy reagensért 1d8-at adhatsz a támadáshoz."],
 ["homunculus","Homunkulusz","3 reagens, 10 aranynyi anyag és egy óra munka, akár rövid pihenő alatt. Egyszerre egy társad lehet. Bombáid ellen automatikusan ment és nem sebződik. Közvetlenül előtted vagy utánad cselekszik. Saját körében nem támadhat. Bónuszakcióddal reakcióból támadhat. Mágia akcióval 2 reagensért egy órára elemi ellenállást és +2d8 azonos sebzést kap (sav, hideg, tűz, villám vagy mennydörgés)."],
 ["necro","Nekrobiológia","Bónuszakcióval két elköltött életerőkockánként egy reagenst nyerhetsz vissza. Mágia akcióval 5 lábon belül egy percen belül elhunyt lényt 1 életerővel és kétszeres alkimistaszintnyi ideiglenes életerővel éleszthetsz fel. Szív és létfontosságú szervek szükségesek, öregedés ellen nem hat. Hosszú pihenő vagy 5 reagens tölti vissza."],
 ["precision","Precíz robbantás","+1 az alkimista mentő NF-hez, a 11. szinttől +2. Az Intelligencia módosítódnak megfelelő számú, legalább egy lény automatikusan ment és nem sebződik a robbanástól."],
 ["unusual","Rendhagyó bombák","Feltöltéskor bónuszakcióval számszeríjjal lőhetsz a fegyver hatótávján, területi robbanás nélkül. Ehelyett bónuszakcióval 15 lábas kúpban is alkalmazhatod a hatást. A kúp reagensekkel növelhető. Mindkét módhoz használhatsz formulát."],
 ["toss","Rendhagyó bájitalok","Használat akcióval 30 lábon belüli szövetségesnek dobhatsz italt, amely azonnal hat. Ha egy látható lény megsebez, reakcióból ihatsz. Gyógyító italt akkor is, ha a sebzés 0 életerőre csökkent."],
] as const;
export const discoveryLimit=(n:number)=>[5,9,13,17].filter(x=>n>=x).length;
export function cleanDiscoveries(raw:unknown,n:number,sub?:string):string[]{
 if(!Array.isArray(raw))return [];
 return [...new Set(raw.filter((x):x is string=>discoveries.some(([id])=>id===x)&&!(x==="poison"&&sub==="venomsmith")))].slice(0,discoveryLimit(n));
}
export function activeDiscoveries(c:Character){
 const n=c.classLevels.find(x=>x.classId==="alchemist")?.level??0,sub=c.subclasses?.alchemist;
 const ids=cleanDiscoveries(c.discoveries,n,sub);
 if(n>=3&&sub==="venomsmith")ids.push("poison");
 return ids;
}
export function discover(c:Character,id:string,replace?:string):Character{
 const n=c.classLevels.find(x=>x.classId==="alchemist")?.level??0;
 const old=cleanDiscoveries(c.discoveries,n,c.subclasses?.alchemist);
 if(activeDiscoveries(c).includes(id)||replace&&(!old.includes(replace)||!c.discoverySwap))return c;
 const next=cleanDiscoveries([...old.filter(x=>x!==replace),id],n,c.subclasses?.alchemist);
 if(!next.includes(id))return c;
 return {...c,discoveries:next,discoverySwap:replace?false:c.discoverySwap};
}
