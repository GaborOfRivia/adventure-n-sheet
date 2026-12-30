import {it,expect} from "vitest";
import {damageSelection,empowerDamage} from "./mageReroll";
import type {RollResult} from "./roller";

const hit: RollResult = {kind:"damage",mode:"normal",label:"Próba",formula:"2d6+1d8+3",
  total:18,modifier:3,critical:true,time:0,dice:[{qty:2,sides:6,values:[6,1]},{qty:1,sides:8,values:[8]}]};
it("rejects repeated, out-of-range and excess choices",()=>{
  for(const s of ["1,1","0","4","1.5","1,2,3"]) expect(damageSelection(s,3,2)).toBeNull();
  expect(damageSelection("2",3,-2)).toEqual([1]);
});
it("keeps the modifier, unselected die and mandatory lower rolls",async()=>{
  const result=await empowerDamage(hit,2,()=>"1, 3",async f=>f==="1d6"?[2]:[4]);
  expect(result.total).toBe(10);
  expect(result.dice.map(d=>d.values)).toEqual([[2,1],[4]]);
  expect(hit.dice[0].values).toEqual([6,1]);
});
it("cancellation returns the same roll without drawing",async()=>{
  expect(await empowerDamage(hit,1,()=>null,async()=>{throw Error()})).toBe(hit);
});
