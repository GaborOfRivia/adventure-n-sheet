import type {Character} from "./character";
export const cohorts=[
 ["Berserker",11,7],["Bajnok",18,6],["Kultista",14,6],["Vadász",15,6],["Mágus",15,5],
 ["Énekmondó",14,6],["Pap",15,6],["Csibész",15,6],["Templomos",16,6],
] as const;
export type Companion={kind:number;name:string;damage:number;temp?:number;used?:Record<string,number>};


const signed=(n:number)=>n>0?"+"+n:n<0?String(n):"";
export function cohortStats(n:number,kind:number,cha:number,pb:number){
 const bonus=n>=13?3:n>=9?2:n>=5?1:0;
 const arcane=[2,4,6].includes(kind);
 return {weapon:cha+pb+(arcane?0:bonus),damage:cha+(arcane?0:bonus),spell:cha+pb+(arcane?bonus:0),dc:8+cha+pb+(arcane?bonus:0)};
}
export type Move={name:string;note:string;level:number;limit:number;attack?:string;dice?:string;heal?:boolean;crit?:boolean};
export function cohortMoves(n:number,k:number,cha:number,pb:number){
 const rows:Move[]=[];
 if(n<2||!cohorts[k])return rows;
 const stats=cohortStats(n,k,cha,pb);
 function add(level:number,name:string,note:string,limit=0,dice?:string,crit=false,heal=false){
  if(n>=level)rows.push({level,name,note,limit,dice,crit,heal});
 }
 function weapon(name:string,note:string,die:number,spell=false){
  rows.push({level:2,name,note,limit:0,attack:"1d20"+signed(spell?stats.spell:stats.weapon),dice:"1d"+die+signed(spell?cha:stats.damage),crit:true});
 }
 function spells(level:number,limit:number,...names:string[]){
  for(const name of names)add(level,name,"Varázslat · a hatást kézzel alkalmazd.",limit);
 }
 switch(k){
 case 0:
  weapon("Pallósbárd","5 láb · vágó",12);
  weapon("Kézibárd","5 vagy 20/60 láb · vágó",6);
  add(2,"Vérszomj","Fél ÉP-n vagy alatta előny a támadásokra és mentőkre.");
  add(5,"Adrenalinlöket","Bónuszakció · "+Math.floor(n/2)+" ideiglenes ÉP.");
  add(9,"Dühödt csapás","Bónuszakció · találat után a fegyver típusával.",0,"1d10",true);
  add(13,"Véres elszántság","Fél ÉP-n vagy alatta ellenállás a zúzó-, szúró- és vágósebzésre.");
  add(17,"Megtorlás","Reakció · ha 5 lábon belülről megsebeznek, egy közelharci támadás.");
  break;
 case 1:
  weapon("Csatabárd","5 láb · vágó",8);
  weapon("Hajítódárda","30/120 láb · szúró",6);
  add(2,"Új lendület","Bónuszakció · "+n+" ÉP visszanyerése.",2);
  add(5,"Roham","Három tetszőleges támadás, mindenképp hátránnyal.",1);
  add(9,"Pontos csapás","Bónuszakció · fegyveres találat után azonos típusú sebzés.",0,"1d8",true);
  add(13,"Hajthatatlan","Elrontott mentő újradobása +"+n+" bónusszal.",2);
  add(17,"Többszörös támadás","Két támadás tetszőleges kombinációban.");
  break;
 case 2:
  add(2,"Tiltott átok","60 láb · Bölcsesség-mentő. Kudarcra válassz nekrotikus sebzést, rémületet, 10 lábra csökkentett sebességet vagy vérzést a következő köröd kezdetéig."+(n>=5?" A sebzést egy másik hatás mellett is választhatod.":""),0,(n>=9?"2":"1")+"d8"+signed(cha));
  add(2,"Vérzés","Minden sebződéskor további nekrotikus sebzés.",0,"1d4");
  add(13,"Pokoli megtorlás","Reakció · a varázslat kiváltó feltétele szerint. Ügyesség-mentő felez.",0,"2d10");
  add(17,"Sebezhetőség átka","60 láb · Állóképesség-mentő. Kudarcra egy választott sebzéstípusra sebezhető az első ilyen sebzésig vagy a következő köröd kezdetéig.",2);
  break;
 case 3:
  weapon("Szablya","5 láb · szúró",6);
  weapon("Hosszúíj","80/320 láb · szúró",8);
  add(2,"Íjász jele","Bónuszakció · távolsági fegyveres találat után a célpont ellen egy percig vagy új jelölésig előny a távolsági támadásokra.");
  add(5,"Trükkös lövés","Fegyvertávon belül Ügyesség-mentő. Kudarcra 10 láb lökés, elesés vagy hátrány a következő köröd kezdetéig végzett első támadásra.");
  add(9,"Telitalálat","Bónuszakció · távolsági fegyveres találat után azonos típusú sebzés.",0,"1d10",true);
  add(13,"Megfoghatatlan","A Vadász ellen hátránnyal támadnak távolról.");
  add(17,"Halálos lövés","Bónuszakció · távolsági fegyveres találatra. Ha a célpontnak utána legfeljebb 50 ÉP-je marad, meghal.",1,"4d10",true);
  break;
 case 4:
  weapon("Arkán löket","5 vagy 120 láb · erő",10,true);
  spells(2,0,"Máguspáncél (az AC már tartalmazza)","Bűvészkedés");
  spells(2,2,"Színgömb","Pajzs · reakció");
  spells(5,2,"Szétzúzás","Ködlépés · bónuszakció");
  spells(9,2,"Tűzgolyó","Ellenvarázslat · reakció");
  spells(13,1,"Sorvasztás","Dimenziókapu");
  spells(17,1,"Fagykúp","Erőfal");
  break;
 case 5:
  weapon("Tőr","5 vagy 20/60 láb · szúró",4);
  add(2,"Bátorító dallam","60 láb · aki lát vagy hall, előnyt kap a következő köröd kezdete előtti első támadására.");
  add(2,"Gúnyolódás","60 láb · aki hall, hátrányt kap a következő köröd kezdete előtti első támadására.");
  add(5,"Többszörös akció",(n>=13?"Három":"Két")+" dallam vagy gúnyolódás tetszőlegesen, egy helyett tőrtámadás is lehet.");
  add(9,"Pszichikus csapás","Bónuszakció · találat után pszichikai sebzés.",0,"1d8",true);
  add(13,"Színpadi belépő","Az első fordulóban előny minden d20-próbára, az ellene irányuló támadások hátránnyal mennek.");
  add(17,"Ihletadó dal","Bónuszakció · 30 lábon belül a választott lények hősi ihletet kapnak.",1);
  break;
 case 6:
  weapon("Buzogány","5 láb · zúzó",6);
  add(2,"Sugárzó villanás","60 láb · sugárzó, Ügyesség-mentő felez.",0,"1d8"+signed(cha));
  add(2,"Gyógyító kezek","Saját magad vagy egy megérintett lény gyógyítása.",2+[5,9,13,17].filter(x=>n>=x).length,"2d8"+signed(cha),false,true);
  spells(2,0,"Haldokló megmentése");
  spells(2,2,"Jelölőcsóva");
  spells(5,2,"Személy megfékezése","Kisebb helyreállítás");
  spells(9,2,"Újjáélesztés");
  add(9,"Isteni oltalom","Bónuszakció · 10 lábon belüli társak AC-jéhez és mentőihez Karizma módosító a következő köröd kezdetéig.",2);
  spells(13,1,"Száműzés","Halál elleni védelem");
  spells(17,1,"Lángcsapás","Tömeges sebek gyógyítása");
  break;
 case 7:
  weapon("Rövidkard","5 láb · szúró",6);
  weapon("Rövidíj","80/320 láb · szúró",6);
  add(17,"Orgyilkosság","Az első fordulóban egy találatot kritikussá változtathatsz.",1);
  add(2,"Ravasz akció","Bónuszakció · rohanás, visszavonulás vagy rejtőzés."+(n>=5?" Kitérés vagy segítség is választható.":""));
  add(9,"Mérgezett csapás","Bónuszakció · találat után méregsebzés.",0,"2d6",true);
  add(13,"Ösztönös kitérés","Reakció · támadás ismert találatának sebzését lefelé kerekítve felezd.");
  break;
 case 8:
  rows.push({level:2,name:"Kétkezes kard",note:"5 láb · vágó",limit:0,attack:"1d20"+signed(stats.weapon),dice:"2d6"+signed(stats.damage),crit:true});
  weapon("Hajítódárda","30/120 láb · szúró",6);
  add(2,"Sújtás","Bónuszakció · találat után további sugárzó sebzés.",2+[5,9,13,17].filter(x=>n>=x).length,n>=17?"4d8":n>=9?"3d8":"2d8",true);
  add(5,"Hárítás","Reakció · ha fegyvert tartasz és közelharci támadás talál el, az AC-d erre a támadásra "+pb+" ponttal nő. Így a támadás elvéthet.");
  add(13,"Buzgóság","Minden mentőhöz hozzáadja a Kapitány Karizma módosítóját.");
  add(17,"Áldott penge","Előny a támadódobásokra.");
 }
 return rows.sort((a,b)=>a.level-b.level);
}
export function normalizeUses(raw:unknown,n:number,k:number){
 if(!raw||typeof raw!=="object")return;
 const entries=cohortMoves(n,k,0,2).filter(m=>m.limit).flatMap(m=>{
  const v=(raw as Record<string,unknown>)[m.name];
  return typeof v==="number"&&Number.isSafeInteger(v)&&v>0?[[m.name,Math.min(v,m.limit)] as const]:[];
 });
 return entries.length?Object.fromEntries(entries):undefined;
}
export function useMove(c:Character,k:number,name:string):Character{
 const a=c.cohort,n=c.classLevels.find(x=>x.classId==="captain")?.level??0;
 if(!a||a.kind!==k||n<2||a.damage>=cohorts[k][2]*(n+1))return c;
 const move=cohortMoves(n,k,0,2).find(x=>x.name===name);
 if(!move)return c;
 if(k===0&&name==="Adrenalinlöket")return {...c,cohort:{...a,temp:Math.max(a.temp??0,Math.floor(n/2))}};
 const used=a.used?.[name]??0;
 if(!move.limit||used>=move.limit)return c;
 const heal=k===1&&name==="Új lendület";
 if(heal&&!a.damage)return c;
 return {...c,cohort:{...a,damage:heal?Math.max(0,a.damage-n):a.damage,used:{...a.used,[name]:used+1}}};
}
export function adjustCohort(a:Companion,n:number,amount:number){
 const max=cohorts[a.kind][2]*(n+1),temp=a.temp??0;
 if(!Number.isSafeInteger(amount)||!amount)return a;
 const absorbed=Math.min(Math.max(0,amount),temp);
 return {...a,temp:temp-absorbed,damage:Math.min(max,Math.max(0,a.damage+amount-absorbed))};
}
