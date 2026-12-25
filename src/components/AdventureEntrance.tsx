import { useCallback, useRef, useState } from "react";
import { PortalLogin } from "./PortalLogin";
import { GameMasterRoom } from "./GameMasterRoom";
import "./AdventureEntrance.css";
export type AdventureDestination = "overview" | "combat" | "equipment" | "log";
export function AdventureEntrance({ initiallyEntered=false,onSelect }: { initiallyEntered?:boolean;onSelect:(destination:AdventureDestination)=>void }) {
  const [entered,setEntered]=useState(initiallyEntered);
  const [player,setPlayer]=useState(false);
  const heading=useRef<HTMLHeadingElement>(null);
  const enter=useCallback(()=>setEntered(true),[]);
  if(!entered)return <PortalLogin onEnter={enter}/>;
  return <main className="ans-home" data-phase="dm" data-static="true">
    <div className="ans-cinema">
      <nav style={{position:"relative",zIndex:2,display:"flex",gap:8,flexWrap:"wrap",padding:12}} aria-label="Játékos helye">
        <button type="button" onClick={()=>setPlayer(!player)}>Játékos széke</button>
        {player&&([["overview","Karakterlap"],["combat","Harc"],["equipment","Felszerelés"],["log","Dobásnapló"]] as const).map(([id,label])=><button type="button" key={id} onClick={()=>onSelect(id)}>{label}</button>)}
      </nav>
      <GameMasterRoom heading={heading} onBack={()=>setEntered(false)}/>
    </div>
  </main>;
}
