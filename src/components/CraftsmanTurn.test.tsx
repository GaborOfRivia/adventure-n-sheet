// @vitest-environment jsdom
import React,{useState} from "react";
import {it,expect,vi,afterEach} from "vitest";
import {cleanup,render,fireEvent,screen,waitFor} from "@testing-library/react";
import {Armiger} from "./Armiger";
import {Forgeknight} from "./Forgeknight";
import {defaultCharacter,normalizeCharacter,type Character,type Attack} from "@/lib/character";
import {BUILTIN_CONTENT as rules} from "@/lib/content";
import {attackBudget,canReplaceAttack,spendAttack} from "@/lib/attackBudget";
import {usePlate} from "@/lib/armiger";
import {useHeat} from "@/lib/forgeknight";
import {strikeItem} from "@/lib/guild";
import {install,machine} from "@/lib/mech";
import {craftCritical,bonus,slots} from "@/lib/craftsman";
import {recordMonkAttack} from "@/lib/monkStrikes";
afterEach(()=>{cleanup();vi.restoreAllMocks()});
const sword:Attack={id:"one",name:"Tőr",weaponId:"dagger",attackType:"melee",masterwork:true,explosive:true,ability:"str",proficient:true,bonus:0,damage:"1d4",damageType:"szúró",extraMasteries:["puncture"]};
function hero(id:string,n=6){
 return normalizeCharacter({...defaultCharacter(),classId:"craftsman",level:n,classLevels:[{classId:"craftsman",level:n}],subclasses:{craftsman:id},hp:{current:10,max:10,temp:0},combatActive:true,fighterChampionTurnStarted:true,
 attacks:[sword],craftWeapons:["dagger"],equipment:[{id:"mail",name:"Vért",slot:"armor",magic:true,armorClass:16,armorType:"heavy",weight:1,quantity:1,equipped:true}]},[rules])!;
}
function first(c:Character){
 return normalizeCharacter({...recordMonkAttack(c,true,false),turnActionUsage:{action:true,bonusAction:false,reaction:false}},[rules])!;
}
it("checks progression at every level",()=>{
 for(let n=1;n<=20;n++){
  expect(bonus(n)).toBe(n<5?1:n<11?2:n<17?3:4);
  expect(slots(n)).toBe(n<4?2:n<10?3:4);
  expect(attackBudget(hero("armiger",n)).remaining).toBe(n<5?1:2);
 }
});
it("reserves the second attack only after a weapon attack, not a different action",()=>{
 for(const id of ["armiger","forgeknight","arcane-maester"]){
  const c=hero(id);
  const replace=(p:Character)=>id==="armiger"?usePlate(p):id==="forgeknight"?useHeat(p,"blast","one"):strikeItem(p,"mail",0);
  const other={...c,turnActionUsage:{action:true,bonusAction:false,reaction:false}};
  expect(replace(other)).toBe(other);
  const normal=first(c);
  expect(attackBudget(normal).remaining).toBe(1);
  expect(attackBudget(replace(normal)).remaining).toBe(0);
  const special=replace(c);
  expect(replace(special)).toBe(special);
  expect(canReplaceAttack(special)).toBe(true);
  expect(attackBudget(spendAttack(special)).remaining).toBe(0);
 }
});
it("blocks duplicated own weapons, including old saves, but permits two ordinary ones",()=>{
 const a=install(hero("mechanaut"),"left","own:one");
 expect(install(a,"right","own:one")).toBe(a);
 expect(machine({...a,mech:{...machine(a),right:"own:one"}}).right).toBe("");
 expect(machine(install(install(a,"left","dagger"),"right","dagger")).right).toBe("dagger");
});
it("uses the 18 threshold only for active and eligible Puncture",()=>{
 const c=hero("armiger",11);
 expect(craftCritical(c,sword)).toBe(18);
 expect(craftCritical(hero("armiger",10),sword)).toBe(20);
 expect(craftCritical(c,{...sword,damageType:"vágó"})).toBe(20);
 expect(craftCritical({...c,craftWeapons:[]},sword)).toBe(20);
 const third={...sword,extraMasteries:["slow","puncture"]};
 expect(craftCritical(c,third)).toBe(20);
 expect(craftCritical(hero("armiger",17),third)).toBe(18);
});
function Panel({id}:{id:string}){
 const [c,change]=useState(()=>first(hero(id)));
 const props={c,change,prof:3,busy:false,roll:async()=>8};
 return <>{id==="armiger"?<Armiger {...props} ac={17} str={3} dex={1}/>:<Forgeknight {...props} mod={()=>2}/>}<span data-testid="remaining">{attackBudget(c).remaining}</span></>;
}
it.each([["armiger","Sikertelen mentő"],["forgeknight","Robbanás · Tőr"]])("uses second attack via %s panel",async(id,label)=>{
 vi.spyOn(window,"confirm").mockReturnValue(true);
 render(<Panel id={id}/>);
 const button=screen.getByText(label);
 fireEvent.click(button.closest("details")!.querySelector("summary")!);
 expect(button.matches(":disabled")).toBe(false);
 fireEvent.click(button);
 await waitFor(()=>expect(screen.getByTestId("remaining").textContent).toBe("0"));
 expect(button.matches(":disabled")).toBe(true);
});
