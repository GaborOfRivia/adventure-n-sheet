import type {Attack,Character} from "./character";
import {level,activeMasteries} from "./craftsman";
import {attackBudget,canReplaceAttack,spendAttack} from "./attackBudget";
export const rules:Record<string,string>={
 bludgeon:"Közelharcban könnyed fegyverként Erővel vagy Ügyességgel támadhatsz. Zúzó sebzés egy kézben 1d6, két kézben 1d8.",
 cleave:"Találat után üss meg egy másik elérhető lényt az első 5 lábas körzetében. A pozitív tulajdonságmódosító kimarad a sebzésből. Körönként egyszer.",
 graze:"Tévesztéskor a támadás tulajdonságmódosítójának megfelelő sebzés. Más bónusz nem növeli.",
 mounted:"Bónuszakcióval a kör végéig rögzíted a fegyvert. Nem mozgatható, távolsági sebzéskockái egy lépéssel nőnek, legfeljebb d12-re.",
 nick:"A könnyű fegyver egyszeri extra támadása a Támadás akció része, nem kell hozzá bónuszakció.",
 parry:"Találat után pajzs nélkül +2 VÉ a következő köröd kezdetéig. Nem halmozódik.",
 push:"Találatkor Nagy vagy kisebb célpontot legfeljebb 10 lábbal egyenesen ellökhetsz.",
 sap:"Találatkor a célpont következő támadására hátrány jár a következő köröd kezdetéig.",
 scatter:"5 lábon belüli ellenség nem okoz hátrányt. A hatótáv legfeljebb 20/60 láb.",
 shift:"Találatkor azonnal mozoghatsz 10 lábat alkalmi támadás nélkül.",
 sighted:"Nagy távolságra sincs hátrány. Ilyen találat sebzéskockáiból bármelyiket újradobhatod, az új érték kötelező.",
 slow:"Sebző találat után −10 láb sebesség a következő köröd kezdetéig. Nem halmozódik.",
 tension:"Erőt vagy Ügyességet választhatsz. A támadás és a sebzés ugyanazt használja.",
 topple:"Találat után sikertelen Állóképesség mentőre a lény földre kerül.",
 twinshot:"Találat után lőj másik célpontra az első 10 lábas körzetében, lőtávon belül. Pozitív tulajdonságmódosító nélkül sebzel. Körönként egyszer.",
 vex:"Sebző találat után előny jár a lény elleni következő támadásra a következő köröd végéig.",
 numb:"Sebző találat után a következő köröd kezdetéig a célpont nem rohanhat, nem válhat ki, nem térhet ki, és nem támadhat előnnyel.",
 explode:"Támadás helyett robbanás normál lőtávon belül, 5 láb sugarú gömbben. Ügyesség mentőre fél sebzés, pozitív tulajdonságmódosító nélkül.",
 flurry:"Egy támadás helyett kettő, mindig hátránnyal. Nem helyettesíthetők. Kétszeres lőszerfogyasztás.",
 "follow-through":"Közelharci találatkor feláldozhatsz egy későbbi Extra támadást +2d12 azonos típusú sebzésért. Körönként egyszer.",
 jolt:"Találatkor a célpont következő körének kezdetéig nem végezhet alkalmi támadást.",
 crush:"Találatkor −3 VÉ a következő köröd végéig. Nem halmozódik.",
 daze:"Találat után hátrány a következő mentőre a következő köröd kezdetéig.",
 finisher:"Legfeljebb fél ÉP-n álló lény sebzésekor +1d8 azonos típusú sebzés, körönként egyszer.",
 puncture:"Találatkor a természetes 18–20 kritikus.",
 rake:"Találat után ebben a körben az ugyanezen fegyverrel ugyanarra a célpontra tett következő támadás +1d6 sebzést okoz."
};
export const limited=["cleave","twinshot","parry","explode","follow-through","finisher"];
export const step=(f:string)=>f.replace(/d(4|6|8|10)\b/i,(_,x)=>"d"+(Number(x)+2));
export function masteries(c:Character,a:Attack){
 if(!level(c)||!a.weaponId||!c.craftWeapons?.includes(a.weaponId))return [];
 return [...(a.mastery?[a.mastery]:[]),...activeMasteries(c,a)];
}
export function useMastery(c:Character,a:Attack,id:string):Character{
 if(!masteries(c,a).includes(id)||!rules[id]||c.hp.current<=0)return c;
 const used=c.craftUsed??[];
 if(limited.includes(id)&&used.includes(id))return c;
 if(id==="parry"&&(c.usingShield||c.equipment?.some(x=>x.equipped&&x.slot==="shield")))return c;
 if(id==="mounted"){
  if(c.turnActionUsage?.bonusAction)return c;
  return {...c,craftMounted:a.id,turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true}};
 }
 const spend=["follow-through","explode","flurry","bludgeon"].includes(id);
 if(spend&&!canReplaceAttack(c))return c;
 if(id==="follow-through"&&attackBudget(c).used<1)return c;
 if(id==="explode"&&c.exploded)return c;
 return {...(spend?spendAttack(c):c),exploded:id==="explode"||c.exploded,craftUsed:limited.includes(id)?[...used,id]:used};
}

// Only the weapon dice qualify. Later terms can be riders from other features.
export function sightedRoll<T extends {dice:{sides:number;values:number[]}[];total:number;label:string}>(result:T,weaponDice:number,select:(value:number,sides:number)=>boolean,roll:(sides:number)=>number):T{
 let delta=0,count=0;
 const dice=result.dice.map((term,index)=>index?term:{...term,values:term.values.map((v,i)=>{
  if(i>=weaponDice||!select(v,term.sides))return v;
  const next=roll(term.sides);delta+=next-v;count++;return next;
 })});
 return count?{...result,dice,total:result.total+delta,label:result.label+" · Irányzék ×"+count}:result;
}
