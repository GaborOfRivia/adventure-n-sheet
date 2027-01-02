import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter} from "./character";
import {BUILTIN_CONTENT as rules} from "./content";
import {deriveSheet,applyRest} from "./engine";
import {make,kit,deploy,handle,dice,detonate} from "./trapper";
function hero(n:number){
 return normalizeCharacter({...defaultCharacter(),classId:"craftsman",level:n,classLevels:[{classId:"craftsman",level:n}],subclasses:{craftsman:"trapper"},hp:{current:10,max:10,temp:0}},[rules])!;
}
it("grants danger sense only while capable",()=>{
 const c=hero(3);
 expect(deriveSheet(c,rules).rollAdjustments.some(x=>x.on==="save.dex"&&x.source==="Veszélyérzék")).toBe(true);
 expect(deriveSheet({...c,conditions:["incapacitated"]},rules).rollAdjustments.some(x=>x.source==="Veszélyérzék")).toBe(false);
});
it("persists concealment, scales dice and never recovers wire",()=>{
 const c=handle(deploy(make(hero(6),"wire","w"),{w:"Kapualj"},"bonusAction"),"w","hide");
 const b=normalizeCharacter(c,[rules])!,w=kit(b).items[0];
 expect(w.place).toBe("Kapualj");
 expect([6,11,17].map(n=>dice(n,w))).toEqual(["4d4","6d4","8d4"]);
 expect(dice(17,{...w,kind:"spikes"})).toBe("");
 expect(handle(b,"w","recover")).toBe(b);
});
it("deploys three only at 14 and detonates an entire chain for one reaction",()=>{
 const stock=(n:number)=>make(make(make(hero(n),"bomb","a"),"bomb","b"),"hunt","c");
 const loc={a:"A",b:"B",c:"C"},low=stock(13);
 expect(deploy(low,loc,"action")).toBe(low);
 const a=deploy(stock(14),loc,"action");
 expect(a.turnActionUsage?.action).toBe(true);
 expect(detonate(a,["a","c"])).toBe(a);
 const b=detonate(a,["a","b"]);
 expect(b.turnActionUsage?.reaction).toBe(true);
 expect(kit(b).items.map(x=>x.id)).toEqual(["c"]);
});
it("recovers both deployment pools without removing deployed traps",()=>{
 const c=make(make(hero(10),"hunt","a"),"ballista","b");
 const b=deploy(deploy(c,{a:"A"},"bonusAction"),{b:"B"},"reaction");
 expect(kit(b)).toMatchObject({quick:1,escape:1});
 const d={...b,trapKit:{...kit(b),quick:3,escape:2}};
 const sheet=deriveSheet(d,rules);
 const short=applyRest(d,sheet,"short");
 expect(kit(short)).toMatchObject({quick:2,escape:1});
 expect(kit(applyRest(d,sheet,"long"))).toMatchObject({quick:0,escape:0});
 expect(kit(handle(short,"a","recover")).items[0].place).toBe("");
});
