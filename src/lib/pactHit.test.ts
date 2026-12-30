import {it,expect} from "vitest";
import {defaultCharacter,type Character} from "./character";
import {forms,summonedId,command} from "./bonds";
import {familiarStat} from "./familiarStats";
import {planHit} from "./pactHit";
const c:Character={...defaultCharacter(),prayers:["blade","smite","life","chain"],bond:{weapon:"club",cha:true,damage:""},hp:{current:4,max:10,temp:0}};
const hit={id:summonedId,critical:true};
const d={spellSlots:[{id:"pact-slot",casterType:"pact" as const,level:5,current:2,max:2,recharge:"short" as const}],hitDice:[{classId:"warlock",current:3,max:5,die:8}]};
it("uses only pact slots, once per turn and independently of life",()=>{
 expect(planHit(c,{...d,spellSlots:[]},hit,"smite")).toBeUndefined();
 expect(planHit(c,d,{...hit,id:"other"},"life")).toBeUndefined();
 const plan=planHit(c,d,hit,"smite")!;
 expect(plan.formula).toBe("6d8");
 expect(plan.critical).toBe(true);
 const next=plan.apply(c,0,10);
 expect(next.resources?.spellSlots?.["pact-slot"]).toBe(1);
 expect(planHit(next,d,hit,"smite")).toBeUndefined();
 expect(planHit(next,d,hit,"life")!.apply(next,0,10).hp.current).toBe(4);
});
it("spends a hit die only when chosen and bounds healing",()=>{
 const plan=planHit(c,d,hit,"life","warlock")!;
 expect(plan.apply(c,-2,10).hp.current).toBe(5);
 expect(plan.apply(c,11,10).hp.current).toBe(10);
 expect(plan.apply(c,1,10).resources?.hitDice?.warlock).toBe(2);
 expect(planHit(c,d,hit,"life","missing")).toBeUndefined();
});
it("covers every familiar and enables an attack after delegation",()=>{
 for(const form of forms)expect(familiarStat(form)?.scores).toHaveLength(6);
 expect(familiarStat("Csikóhal")?.attacks).toHaveLength(0);
 expect(familiarStat(forms[0])?.attacks[0].extra).toBe("2d6");
 expect(command({...c,fighterChampionTurnStarted:true,familiar:{form:forms[0],movement:"fly",reaction:false}},"attack",true).familiar?.ready).toBe(true);
});