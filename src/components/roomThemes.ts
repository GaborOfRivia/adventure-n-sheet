export type RoomTheme = {
  id: string; name: string; description: string; preview: string | null;
  environment: { model: string | null; background: string | null };
  table: { model: string | null; material: string; frameColor: string };
  light: { main: { color: string; direction: [number, number, number]; intensity: number }; ambient: { color: string; intensity: number }; shadows: boolean };
  sound: { asset: string | null; volume: number };
  accent: string;
};
function theme(id:string,name:string,description:string,material:string,frameColor:string,color:string,intensity:number,ambient:string,ambientIntensity:number,accent:string,direction:[number,number,number]):RoomTheme {
  return {id,name,description,preview:null,environment:{model:null,background:null},table:{model:null,material,frameColor},light:{main:{color,direction,intensity},ambient:{color:ambient,intensity:ambientIntensity},shadows:true},sound:{asset:null,volume:.3},accent};
}
export const ROOM_THEMES = [
  theme("hearth","Kandallós szoba","Könyvtárszoba, meleg gyertyafény","Sötét tölgyfa","#B87333","#FFD19A",1.2,"#B98A65",.45,"#C9A227",[-1,2,1]),
  theme("dark-fantasy","Sötét fantasy","Gótikus kripta, holdfény és gyertya","Fekete kő","#C0C0C0","#AABCEB",.65,"#59647D",.25,"#A6A6A6",[1,2,-1]),
  theme("high-fantasy","Magas fantasy","Tündérpalota, tiszta nappali fény","Fehér márvány","#D4AF37","#FFF5DD",1.5,"#E7EDFF",.8,"#E6C978",[-1,3,1]),
  theme("druid-grove","Druida liget","Erdei tisztás, kőkör, lombszűrt fény","Élő fa és moha","#647A43","#DCE9A8",1.1,"#89A88A",.55,"#3E5C48",[1,3,1]),
  theme("cell","Sötét cella","Börtön, rácsok, láncok és fáklya","Durva deszka","#555555","#FF9C45",.9,"#694B39",.18,"#E88932",[-1,1,1]),
] as const;
export const DEFAULT_ROOM_THEME = ROOM_THEMES[0];
export function isRoomThemeId(value:unknown):value is string {
  return typeof value==="string" && ROOM_THEMES.some(t=>t.id===value);
}
export function roomTheme(value:unknown):RoomTheme {
  return ROOM_THEMES.find(t=>t.id===value) ?? DEFAULT_ROOM_THEME;
}
export function canChangeRoomTheme(role:unknown,id:unknown):boolean {
  return role==="dm" && isRoomThemeId(id);
}
