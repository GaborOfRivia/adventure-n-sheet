import type {Attack,Character} from "./character";
import type {SubclassRule} from "@/types/rules";
import {level} from "./craftsman";

export const thunderlord:SubclassRule={
 id:"thunderlord",classId:"craftsman",name:"Mennydörgés urainak céhe",selectionLevel:3,source:"Valda 2024",
 features:[
 [3,"power-cell","Energiacella","Amíg nálad van, ellenállsz a villámsebzésnek, és fegyvereid normál sebzése helyett villámsebzést választhatsz. A töltéspontjaid száma a Mesterember-szinteddel egyezik. Hosszú pihenőkor mind visszatér. Sérült vagy elveszett cellát hosszú pihenő alatt legalább 100 aranynyi anyagból pótolhatsz."],
 [3,"shock","Sokk","Saját körödben egyszer, amikor villámsebzést okozol, legfeljebb a jártassági bónuszoddal egyező számú töltéspontot költhetsz. Pontonként 1d6 további villámsebzést okozol, amihez egyszer hozzáadod az Intelligencia-módosítódat."],
 [6,"electric-armory","Elektromos fegyvertár","Mestermunka fegyver készítésekor vagy módosításakor sebzéstípustól függetlenül hozzáadhatod az Áramütést. Találatkor a célpont a következő köre kezdetéig nem végezhet alkalmi támadást."],
 [6,"arc","Ívkisülés","Áramütéskor körönként egyszer 1 töltéspontért egy másik, látható lényre is átvezetheted a hatást a célpont 5 lábas körzetében. Ügyesség mentővel az eredetileg okozott sebzés felét, kudarccal az egészet szenvedi el villámsebzésként."],
 [10,"static","Statikus töltés","Bónuszakcióval a következő köröd végéig feltöltheted viselt mestermunka páncélodat. Az első közelharci találatkor a támadó 3d6 villámsebzést kap, a töltés megszűnik."],
 [14,"ball-lightning","Gömbvillám","Bónuszakció és 3 töltéspont árán egy 1 láb átmérőjű gömböt hozol létre 5 lábon belül egy üres helyen. Egy percig tart, saját köröd elején legfeljebb 15 lábat mozgathatod. Újabb használat vagy akció nélküli elbocsátás megszünteti."]
 ].map(([n,id,name,description])=>({level:Number(n),id:String(id),name:String(name),description:String(description),activation:"passive" as const,effects:[]}))
};
export type Storm={cell:"carried"|"away"|"broken";repair:boolean;spent:number;shock:boolean;arc:boolean;armor:string;duration:number;ball:number;charged:boolean;last?:number};
export const rank=(c:Character)=>c.subclasses?.craftsman===thunderlord.id?level(c):0;
export function cleanStorm(x:Partial<Storm>|undefined,n:number):Storm{
 const count=(v:unknown,max:number)=>Number.isSafeInteger(v)?Math.max(0,Math.min(max,Number(v))):0;
 const ball=n>=14?count(x?.ball,10):0,duration=n>=10?count(x?.duration,2):0;
 return {cell:x?.cell==="broken"||x?.cell==="away"?x.cell:"carried",repair:x?.cell==="broken"&&x.repair===true,
 spent:count(x?.spent,n),shock:x?.shock===true,arc:x?.arc===true,ball,charged:ball>0&&x?.charged===true,
 duration,armor:duration&&typeof x?.armor==="string"?x.armor.slice(0,100):"",last:n>=6&&x?.last!==undefined?count(x.last,99999):undefined};
}
export const storm=(c:Character)=>cleanStorm(c.storm,rank(c));
export const powered=(c:Character)=>rank(c)>=3&&storm(c).cell==="carried";
export const suit=(c:Character)=>c.equipment?.find(x=>x.equipped&&x.slot==="armor"&&x.masterwork);
export const jolts=(c:Character,a:Attack)=>rank(c)>=6&&((a.masterwork&&a.electric)||a.extraMasteries?.includes("jolt"));
export const modify=(c:Character,patch:Partial<Storm>):Character=>rank(c)<3?c:{...c,storm:cleanStorm({...storm(c),...patch},rank(c))};
export function stormRest(c:Character,long:boolean):Character{
 const s=storm(c);
 return modify(c,{duration:0,ball:0,arc:false,shock:false,last:undefined,...(long?{spent:0,cell:s.repair?"carried":s.cell,repair:false}:{})});
}
export function stormTurn(c:Character,start:boolean):Partial<Character>{
 if(rank(c)<3)return {};
 const s=storm(c);
 return {storm:modify(c,{arc:false,last:undefined,charged:false,...(start?{shock:false,ball:s.ball-1}:{duration:s.duration-1})}).storm};
}
export type Move="shock"|"arc"|"ball"|"static"|"release";
export function activate(c:Character,move:Move,points=1):Character{
 const s=storm(c),n=rank(c),u={action:false,bonusAction:false,reaction:false,...c.turnActionUsage};
 if(n<3)return c;
 if(move==="release")return s.duration&&s.armor===suit(c)?.id?modify(c,{duration:0}):c;
 if(move==="static"){
  const armor=suit(c);
  return n>=10&&armor&&!u.bonusAction&&c.hp.current>0?modify({...c,turnActionUsage:{...u,bonusAction:true}},{armor:armor.id,duration:2}):c;
 }
 const cost=move==="ball"?3:move==="arc"?1:points;
 if(!powered(c)||!Number.isInteger(cost)||cost<1||s.spent+cost>n)return c;
 const spent=s.spent+cost;
 if(move==="shock")return s.shock||cost>2+Math.floor((c.level-1)/4)||(c.combatActive&&!c.fighterChampionTurnStarted)?c:modify(c,{spent,shock:true});
 if(move==="arc")return n<6||s.arc||s.last===undefined?c:modify(c,{spent,arc:true,last:undefined});
 return n<14||u.bonusAction||c.hp.current<=0?c:modify({...c,turnActionUsage:{...u,bonusAction:true}},{spent,ball:10,charged:false});
}
