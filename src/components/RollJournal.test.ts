import { expect, it } from "vitest";
import type { RollResult } from "@/lib/roller";
import { highlight, matchesRoll } from "./RollJournal";
const roll: RollResult = { kind:"attack", label:"Íj", playerName:"Gábor", characterName:"Thal’asso", formula:"1d20+3", dice:[], modifier:3, total:21, natural:18, time:1, critical:false, mode:"normal" };
it("distinguishes champion attacks from ordinary rolls",()=>{
  expect(highlight(roll)).toBe("");
  expect(highlight({...roll,criticalThreshold:18})).toBe("Kritikus találat");
  expect(highlight({...roll,criticalThreshold:19,natural:19})).toBe("Kritikus találat");
  expect(highlight({...roll,criticalThreshold:18,kind:"save"})).toBe("");
});
it("marks natural twenties without declaring success or highlighting damage dice",()=>{
  expect(highlight({...roll,kind:"skill",natural:20})).toBe("Természetes 20");
  expect(highlight({...roll,kind:"damage",natural:20})).toBe("");
});
it("combines accent insensitive owner and label search with filters",()=>{
  for(const term of ["gabor","THAL","ij","1d20"]) expect(matchesRoll(roll,term,"attack")).toBe(true);
  expect(matchesRoll(roll,"ij","save")).toBe(false);
  expect(matchesRoll(roll,"","special")).toBe(false);
});
