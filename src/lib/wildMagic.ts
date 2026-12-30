import type {Character} from "./character";

export const surgeTable=[
 "Egy percig minden saját köröd elején dobj újra. Az újabb 01–04 eredményt hagyd figyelmen kívül.",
 "Barátságos lény jelenik meg 60 lábon belül véletlen üres helyen. A KM irányítja, egy perc múlva eltűnik.",
 "Egy percig minden saját köröd elején 5 ÉP-t gyógyulsz.",
 "Egy percen belül a következő mentőt igénylő varázslatod ellen a lények hátránnyal mentenek.",
 "Különös változás egy percre, ha az eredmény másként nem rendelkezik.",
 "Egy percig az egy akciós varázslataid bónuszakciót igényelnek.",
 "A következő köröd végéig az Asztrálsíkra kerülsz. Visszatéréskor az eredeti vagy a legközelebbi üres helyen jelensz meg.",
 "Egy percen belül a következő sebző varázslatod minden sebzéskockája a legnagyobb értéket adja.",
 "Egy percig minden sebzéssel szemben ellenálló vagy.",
 "A következő köröd elejéig cserepes növény vagy. Cselekvőképtelen vagy és minden sebzésre sebezhető. 0 ÉP-nél a cserép eltörik, visszaváltozol.",
 "Egy percig körönként bónuszakcióval legfeljebb 20 lábat teleportálhatsz.",
 "Te és legfeljebb három választott lény 30 lábon belül egy percre láthatatlanná váltok. Egyenként véget ér támadódobás, sebzés okozása vagy varázslás után.",
 "Egy percig +2 VÉ és immunitás a Varázslövedék ellen.",
 "Ebben a körben egy további akciót kapsz.",
 "Véletlen varázslat metamágia és koncentráció nélkül, teljes időtartamra.",
 "Egy percig az érintett gyúlékony, nem mágikus tárgyak meggyulladnak és 1d4 tűzsebzést kapnak, ha más nem viseli vagy hordozza őket.",
 "Ha egy órán belül meghalsz, azonnal visszatérsz az Újjászületés hatása szerint.",
 "A következő köröd végéig Rémült vagy. A félelem forrását a KM jelöli ki.",
 "Teleportálj egy látható, üres helyre legfeljebb 60 lábon belül.",
 "Egy véletlen lény 60 lábon belül Mérgezett lesz a kidobott számú órára.",
 "Egy percig 30 láb sugarú erős fényt árasztasz. Aki 5 lábon belül fejezi be a körét, a következő köre végéig Megvakul.",
 "Legfeljebb három választott, látható lény 30 lábon belül 1d10 nekrotikus sebzést kap. A ténylegesen okozott összsebzésnek megfelelő ÉP-t gyógyulsz.",
 "Legfeljebb három választott, látható lény 30 lábon belül 4d10 villámsebzést kap.",
 "Te és minden 30 lábon belüli lény egy percig sebezhető a szúró sebzéssel szemben.",
 "A kocka dönti el, milyen erő tér vissza."
] as const;
export const changes=["Halk, éteri zene, amelyet 5 lábon belül hallani.","Egy méretkategóriával nagyobb leszel.","Tollszakállad nő, amely tüsszentésig megmarad, majd szétrobban és eltűnik.","Csak kiabálva beszélhetsz.","10 lábon belül illúziópillangók röpködnek.","Homlokszemed előnyt ad a Bölcsesség (Észlelés) próbákra.","Beszédkor rózsaszín buborékokat fújsz.","Bőröd 24 órára vagy Átok eltávolításáig kékké válik."];
export const visitors=["Modron duodrón","Flumph","Modron monodrón","Egyszarvú"];
export const randomSpells=["Zavarodottság","Tűzgolyó","Ködfelhő","Repülés egy véletlen lényre 60 lábon belül","Zsír","Lebegtetés magadra","Varázslövedék az 5. szinten","Tükörkép","Átváltoztatás magadra, sikertelen mentőnél kecskévé válsz","Láthatatlanság látása"];
export const boons=["2d10 ÉP-t gyógyulsz.","Egy választott társad 300 lábon belül 2d10 ÉP-t gyógyul.","Legkisebb elköltött varázshelyed visszatér.","Egy választott társad 300 lábon belül visszanyeri legkisebb elköltött varázshelyét.","Minden elköltött varázslópontod visszatér.",changes.join(" ")];
export const wildLevel=(c:Character)=>c.subclasses?.sorcerer==="wild-magic-sorcery"?
  c.classLevels.find(row=>row.classId==="sorcerer"&&row.level>=3)?.level??0:0;
export const rowFor=(d:number)=>Number.isInteger(d)&&d>=1&&d<=100?Math.floor((d-1)/4):-1;
export const rangeFor=(i:number)=>String(i*4+1).padStart(2,"0")+"–"+String(i*4+4).padStart(2,"0");
export const canTame=(c:Character,row:number)=>wildLevel(c)>=18&&!c.tamedSpent&&Number.isInteger(row)&&row>=0&&row<24;
export function bend(c:Character):Character{
  const n=wildLevel(c);
  if(n<6||c.turnActionUsage?.reaction||(c.sorcerySpent??0)>=n||c.hp.current<=0)return c;
  return {...c,sorcerySpent:(c.sorcerySpent??0)+1,turnActionUsage:{action:false,bonusAction:false,...c.turnActionUsage,reaction:true}};
}
export function tickWild(c:Character,max:number):Partial<Character>{
  if(!wildLevel(c))return {};
  const next=(n=0)=>Math.max(0,n-1);
  return {wildChecked:false,wildExtra:false,wildRepeat:next(c.wildRepeat),wildHeal:next(c.wildHeal),
    wildShield:next(c.wildShield),wildResist:next(c.wildResist),wildQuick:next(c.wildQuick),
    ...(c.wildHeal&&c.hp.current<max?{hp:{...c.hp,current:Math.min(max,c.hp.current+5)}}:{})};
}
export function applySurge(c:Character,row:number,note:string,max:number,heal=0,boon=0,slots:{id:string;max:number;level:number}[]=[]):Character{
  if(!wildLevel(c)||!surgeTable[row])return c;
  const slot=row===24&&boon===3?[...slots].sort((a,b)=>a.level-b.level).find(s=>(c.resources?.spellSlots?.[s.id]??s.max)<s.max):undefined;
  return {...c,wildNote:note,
    ...(row===0?{wildRepeat:10}:{}),...(row===2?{wildHeal:10}:{}),...(row===5?{wildQuick:10}:{}),
    ...(row===8?{wildResist:10}:{}),...(row===12?{wildShield:10}:{}),...(row===13?{wildExtra:true}:{}),
    ...(heal>0&&c.hp.current<max?{hp:{...c.hp,current:Math.min(max,c.hp.current+heal)}}:{}),
    ...(row===24&&boon===5?{sorcerySpent:0}:{}),
    ...(slot?{resources:{...c.resources,spellSlots:{...c.resources?.spellSlots,[slot.id]:(c.resources?.spellSlots?.[slot.id]??0)+1}}}:{})};
}
