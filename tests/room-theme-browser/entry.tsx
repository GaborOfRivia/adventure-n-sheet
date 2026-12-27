import {createRoot} from "react-dom/client";
import { BattlemapWorkspace } from "../../src/components/BattlemapWorkspace";
import { SharedMap } from "../../src/components/SharedMap";
import { defaultRoomAppearance } from "../../src/components/roomAppearanceModel";

const player=new URLSearchParams(location.search).has("player");
createRoot(document.getElementById("root")!).render(player
  ? <SharedMap campaign={{id:"10000000-0000-4000-8000-000000000001",name:"Böngészőteszt"}} onBack={()=>{}}/>
  : <BattlemapWorkspace roomAppearance={defaultRoomAppearance} onBack={()=>{}}/>);
