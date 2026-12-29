import {it,expect} from "vitest";
import {SPELLS} from "./rules";
import {rangerList} from "./rangerBook";
import {spellDamageFormulaAtLevel,spellTargetCountAtLevel} from "./engine";

const spell=(id:string)=>SPELLS.find(s=>s.id===id)!;
const ids=["alarm","animal-friendship","cure-wounds","detect-magic","detect-poison-and-disease","ensnaring-strike","entangle","fog-cloud","goodberry","hail-of-thorns","hunters-mark","jump","longstrider","speak-with-animals"];
it("resolves all first-level Ranger entries after pack merging",()=>{
  expect(rangerList[0]).toEqual(ids);
  for(const id of ids){
    const s=spell(id);
    expect(s.level).toBe(1);
    expect(s.classes).toContain("ranger");
    expect(s.description?.length).toBeGreaterThan(100);
    expect(!!s.ritual).toBe(["alarm","detect-magic","detect-poison-and-disease","speak-with-animals"].includes(id));
    expect(!!s.concentration).toBe(["detect-magic","detect-poison-and-disease","ensnaring-strike","entangle","fog-cloud","hunters-mark"].includes(id));
  }
});
it("scales damage and healing at every ranger slot",()=>{
  for(let n=1;n<=5;n++){
    for(const [id,die] of [["ensnaring-strike","1d6"],["hail-of-thorns","1d10"],["cure-wounds","2d8"]]){
      expect(spellDamageFormulaAtLevel(spell(id),n)).toBe([die+(id==="cure-wounds"?"+@spell.mod":""),...Array(n-1).fill(die)].join("+"));
    }
    for(const id of ["jump","longstrider","animal-friendship"])expect(spellTargetCountAtLevel(spell(id),n,1)).toBe(n);
  }
  expect(spell("cure-wounds").description).not.toContain("nem hat élőhalottakra");
});
it("uses the PHB saves and half damage for thorns",()=>{
  expect(spell("hail-of-thorns").saveSuccess).toBe("half");
  for(const [id,ability] of [["animal-friendship","wis"],["entangle","str"],["ensnaring-strike","str"],["hail-of-thorns","dex"]])
    expect(spell(id).saveOrAttack).toMatchObject({type:"save",ability});
});
