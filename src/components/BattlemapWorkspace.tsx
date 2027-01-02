import {rememberTargets} from "./monkTargets";
import {shelfDrag} from "./MiniShelf";
import {MiniPlacement,miniGroup} from "./MiniPlacement";
import {LandscapeLayer} from "./LandscapeLayer";
import {WallSketch} from "./WallSketch";
import {createLight} from "./battlemapLighting";
import {paintFloors,texture,type Material} from "./roomMaterials";
import { captureLayers, restoreLayers } from "./floorLayers";
import { readUvtt } from "@/lib/uvttImport";
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowLeft, ImagePlus, Maximize, Minus, Plus, Pause, Play, Grid2X2, Camera, Users, Sparkles, Trees, Lamp, Eye, Shield, Layers, X, Hand, Rotate3D, Menu, FolderOpen } from "lucide-react";
import { DEFAULT_GRID, DEFAULT_CAMERA, MAX_MAP_BYTES, fitCameraView, projectMapPoint, normalizeCamera, planeTransform, mapDisplaySize, orbitCamera, mediaKind, normalizeGrid, zoomAt, type Dimensions, type MapCamera, type Grid, type Point, type View } from "./battlemapMath";
import type {StoredMap} from "./battlemapStorage";
import {createMapWorkspaceSync,type MapSyncState} from "@/lib/mapWorkspaceSync";
import { TokenLayer, TokenPanel, useMapTokens } from "./BattlemapTokens";
import { BattlemapVfxLayer, VfxPanel, useBattlemapVfx } from "./BattlemapVfx";
import { unprojectMapPoint,type MapToken } from "./battlemapTokens";
import {DoorControls,TerrainLayer,TerrainPanel,useTerrain} from "./TerrainWorkspace";
import {LightingLayer,LocalLightPanel,useMapLighting} from "./LightingWorkspace";
import {useVision,VisionPanel,VisionLayer} from "./VisionWorkspace";
import {elevationPixels,tokenGrounded} from "./battlemapElevation";
import {barriersAtElevation,footprintRadius,moveWithCollision,overlapsBarrier,terrainBarriers} from "./battlemapCollision";
import {computeVision,inRegion,pactObserver} from "./battlemapVision";
import type {TerrainObject} from "./battlemapTerrain";
import {emptyBook,floorLabel,findPortal,mapIdentity,MAX_FLOORS,normalizeBook,normalizeDepth,nextLevel,portalCell,type Floor,type FloorBook,type DepthSettings} from "./battlemapFloors";
import {FloorBackdrop,FloorPanel,PortalLayer,transitionStyle,type PortalDraft} from "./FloorWorkspace";
import {normalizeLights,MAX_LIGHTS} from "./battlemapLighting";
import "./BattlemapWorkspace.css";
import { LiveMapControls } from "./SharedMap";
import { renderFogFrame } from "./fogRaster";
import {fogRevision,type FogPlan} from "./fogFollow";
import {fogMarkers,fogLighting} from "./fogScene";
import { MapRaster } from "./MapRaster";
import { DMRoomScenery } from "./DMRoomAppearance";
import { MediaLibraryPanel } from "./MediaLibraryPanel";
import { RoomThemePicker } from "./RoomThemePicker";
import { useRoomTheme, roomAccentStyle } from "@/lib/useRoomTheme";
import type { RoomAppearance } from "./roomAppearanceModel";

const GRID_KEY = "ans.vtt.grid";
const CAMERA_KEY = "ans.vtt.camera";
const ACCEPT = "image/png,image/jpeg,image/webp,image/gif,video/webm,video/mp4,.png,.jpg,.jpeg,.webp,.gif,.webm,.mp4,.uvtt,.dd2vtt,.df2vtt";

function PaintedSurface({floor,size}:{floor:TerrainObject;size:Dimensions}){
  const ref=useRef<HTMLCanvasElement>(null);
  const height=floor.depth!,width=floor.length;
  useEffect(()=>{
    const canvas=ref.current;
    if(!canvas)return;
    const scale=Math.min(1,1024/Math.max(width,height));
    canvas.width=Math.max(1,Math.ceil(width*scale));canvas.height=Math.max(1,Math.ceil(height*scale));
    const ctx=canvas.getContext("2d");if(!ctx)return;
    ctx.scale(canvas.width/width,canvas.height/height);
    ctx.translate(-floor.x,-floor.y);
    paintFloors(ctx,[floor]);
  },[floor,width,height]);
  return <canvas aria-hidden="true" ref={ref} data-room-floor={floor.material} style={{
    position:"absolute",pointerEvents:"none",left:floor.x/size.width*100+"%",top:floor.y/size.height*100+"%",
    width:width/size.width*100+"%",height:height/size.height*100+"%"
  }}/>;
}

function FloorSurface({x,y,width,height,unit,material,size,preview=false}:{
  x:number;y:number;width:number;height:number;unit:number;material:Material;size:Dimensions;preview?:boolean
}){
  const tile=texture(material);
  if(!tile)return null;
  return <div aria-hidden="true" data-room-floor={material} style={{
    position:"absolute",pointerEvents:"none",left:x/size.width*100+"%",top:y/size.height*100+"%",
    width:width/size.width*100+"%",height:height/size.height*100+"%",opacity:preview?.8:1,
    backgroundImage:"url("+tile.url+")",backgroundSize:unit*400/width+"% "+unit*400/height+"%"
  }}/>;
}

function MapGrid({ grid, size }: { grid: Grid; size: Dimensions }) {
  if (grid.kind === "none") return null;
  const cell = grid.size;
  const r = cell / Math.sqrt(3);
  const hex = (x: number,y: number) => [
    [x,y-r],[x+cell/2,y-r/2],[x+cell/2,y+r/2],[x,y+r],[x-cell/2,y+r/2],[x-cell/2,y-r/2],
  ].map(p => p.join(",")).join(" ");
  return <svg className="ans-map-grid" aria-hidden="true" width="100%" height="100%" viewBox={`0 0 ${size.width} ${size.height}`}>
    <defs>
      <pattern id="ans-map-grid-pattern" x={grid.x} y={grid.y} width={cell} height={grid.kind === "hex" ? r*3 : cell} patternUnits="userSpaceOnUse">
        {grid.kind === "square" ? <path d={`M ${cell} 0 H 0 V ${cell}`} fill="none" stroke="#f3e5c4" strokeWidth="1.5" />
          : <g fill="none" stroke="#f3e5c4" strokeWidth="1.2"><polygon points={hex(cell/2,r)} /><polygon points={hex(0,2.5*r)} /><polygon points={hex(cell,2.5*r)} /></g>}
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#ans-map-grid-pattern)" opacity={grid.opacity} />
  </svg>;
}

type WorkspaceProps = {onBack:()=>void;initialTool?:"effects";roomAppearance?:RoomAppearance;campaign?:{id:string;name:string}};
export function BattlemapWorkspace(props:WorkspaceProps){
  return <BattlemapSession key={props.campaign?.id ? "campaign:"+props.campaign.id : "local"} {...props}/>;
}
export function scopedFloorKey(campaignId:string|undefined,id:string):string {
  return campaignId ? "campaign:"+encodeURIComponent(campaignId)+":"+encodeURIComponent(id) : id;
}
function BattlemapSession({onBack,initialTool,roomAppearance,campaign}:WorkspaceProps) {
  const scope=campaign?.id;
  const room=useRoomTheme(scope,"dm");
  const floorKey=(id:string)=>scopedFloorKey(scope,id);
  const preference=(key:string)=>scope?key+".campaign:"+encodeURIComponent(scope):key;
  const [asset,setAsset] = useState<StoredMap | null>(null);
  const [book,setBook]=useState<FloorBook>(emptyBook);
  const bookRef=useRef(book);bookRef.current=book;
  const restoreFailed=useRef(false);
  const mapSync=useRef<ReturnType<typeof createMapWorkspaceSync>|null>(null);
  const [syncState,setSyncState]=useState<MapSyncState>({phase:"loading",ready:false,notice:"Felhős térkép ellenőrzése…"});
  const [libraryOpen,setLibraryOpen]=useState(false);
  const [floorOpen,setFloorOpen]=useState(false),[draft,setDraft]=useState<PortalDraft|null>(null);
  const [transition,setTransition]=useState<"up"|"down"|"none">("none");
  const [transferring,setTransferring]=useState(false),transferRef=useRef(false);
  const uploadDirection=useRef<1|-1>(1);
  const pendingLevel=useRef(0);
  const follow=useRef<{floor:string;token:string;preview:boolean}|null>(null);
  const [url,setUrl] = useState("");
  const [size,setSize] = useState<Dimensions | null>(null);
  const [view,setView] = useState<View>({x:0,y:0,scale:1});
  const [grid,setGrid] = useState<Grid>(DEFAULT_GRID);
  const [camera,setCamera] = useState<MapCamera>(()=> {
    try { return normalizeCamera(JSON.parse(localStorage.getItem(preference(CAMERA_KEY)) || "null")); }
    catch { return DEFAULT_CAMERA; }
  });
  const [tokenOpen,setTokenOpen] = useState(false);
  const copies=useRef(1);
  const dragged=useRef<MapToken|null>(null);
  const [placing,setPlacing]=useState<MapToken|null>(null);
  useEffect(()=>{setPlacing(null);},[asset?.id]);
  const tokenControl=useMapTokens(asset ? floorKey(mapIdentity(asset)) : null);
  const targetSource=tokenControl.binding?.sheet?.c.linkedMiniId;
  const [vfxOpen,setVfxOpen]=useState(initialTool==="effects");
  const vfx=useBattlemapVfx(asset ? floorKey(mapIdentity(asset)) : null,grid.size);
  const [terrainOpen,setTerrainOpen]=useState(false);
  const [layerRevision,refreshLayers]=useState(0);
  const terrain=useTerrain(asset ? floorKey(mapIdentity(asset)) : null,grid,layerRevision,saveLayers);
  const landscape=useMemo(()=>terrain.objects.filter(o=>o.kind==="landscape"),[terrain.objects]);
  const [collisionEnabled,setCollisionEnabled]=useState(true);
  const barriers=useMemo(()=>collisionEnabled?terrainBarriers(terrain.objects):[],[collisionEnabled,terrain.objects]);
  useEffect(()=>{
    rememberTargets(tokenControl.ready?tokenControl.tokens:[],grid.size,asset?floorKey(mapIdentity(asset)):undefined,tokenControl.selection,size?{size,barriers}:undefined);
  },[tokenControl.ready,tokenControl.tokens,grid.size,targetSource,tokenControl.selection,asset,scope,size,barriers]);
  const [carved,setCarved]=useState(()=>{try{return localStorage.getItem("ans.mini.carved")!=="0";}catch{return true;}});
  const [low,setLow]=useState(()=>{try{return localStorage.getItem("ans.mini.low")==="1";}catch{return false;}});
  useEffect(()=>{
    try{
      localStorage.setItem("ans.mini.carved",carved?"1":"0");
      localStorage.setItem("ans.mini.low",low?"1":"0");
    }catch{/* Private browsing may disable storage. */}
  },[carved,low]);
  const [cameraOpen,setCameraOpen] = useState(false);
  const [panMode,setPanMode]=useState(false),[toolsOpen,setToolsOpen]=useState(false);
  const [rasterReadyUrl,setRasterReadyUrl]=useState("");
  const [miniature,setMiniature] = useState(0);
  const [lightingOpen,setLightingOpen]=useState(false);
  const [lighting,setLighting]=useState<"day"|"dusk"|"night">("day");
  const [lightStrength,setLightStrength]=useState(65);
  const [shadowAngle,setShadowAngle]=useState(45);
  const [shadows,setShadows]=useState(true);
  const localLights=useMapLighting(asset ? floorKey(mapIdentity(asset)) : null,grid.size,layerRevision,saveLayers);
  const [visionOpen,setVisionOpen]=useState(false);
  const sceneLights=useMemo(()=>[...localLights.lights,...terrain.objects.filter(o=>o.kind==="lamp")
    .map(o=>createLight("lantern",o,o.unit,"lamp-"+o.id))].slice(0,MAX_LIGHTS),[localLights.lights,terrain.objects]);
  const vision=useVision({hero:tokenControl.binding?.sheet?.c,key:asset?floorKey(mapIdentity(asset)):null,tokens:tokenControl.tokens,terrain:terrain.objects,lights:sceneLights,size,grid:grid.size,mode:lighting});
  const activeFloor=book.floors.find(f=>f.id===asset?.id);
  useEffect(()=>{
    const next=follow.current;if(next&&next.floor===asset?.id&&tokenControl.ready){
      follow.current=null;tokenControl.select(next.token);if(next.preview)vision.setViewer(next.token);
    }
  },[asset?.id,tokenControl.ready]);
  const [gridOpen,setGridOpen] = useState(false);
  const [status,setStatus] = useState("A helyi térkép betöltése…");
  const [error,setError] = useState("");
  const [videoPlaying,setVideoPlaying] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const mapImage = useRef<HTMLImageElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const pending = useRef<StoredMap | null>(null);
  const currentAsset = useRef(asset); currentAsset.current = asset;
  const pointers = useRef(new Map<number,Point>());
  const rotatePointer = useRef<number|null>(null);
  const pinching = useRef(false);
  const cameraRef = useRef(camera); cameraRef.current=camera;

  useEffect(() => {
    try { setGrid(normalizeGrid(JSON.parse(localStorage.getItem(preference(GRID_KEY)) || "null"))); } catch { /* use defaults */ }
    const controller=createMapWorkspaceSync({
      scope,onState:setSyncState,canApply:()=>!pending.current&&!transferRef.current,
      onMap:saved=>{
        if(saved&&saved.blob instanceof Blob&&(saved.kind==="image"||saved.kind==="video")){
          const next=normalizeBook(saved.book,saved),floor=next.floors.find(f=>f.id===next.activeId);
          try {
            restoreLayers(localStorage,next.floors.map(f=>({key:floorKey(f.id),layers:f.layers})));
          } catch {
            restoreFailed.current=true;
            setError("A rétegek betöltése sikertelen. A felhőmentés szünetel. Szabadíts fel tárhelyet, majd töltsd újra az oldalt.");
            return;
          }
          restoreFailed.current=false;
          if(floor?.layers){readFloorSettings(floor.id);refreshLayers(n=>n+1);}
          bookRef.current=next;setBook(next);
          if(floor&&(currentAsset.current?.id!==floor.id||currentAsset.current?.blob!==floor.blob)){
            if(currentAsset.current){setTransition("none");setSize(null);setUrl("");setDraft(null);closeTools();}
            setAsset(floor);readFloorSettings(floor.id);setStatus("Térkép betöltése…");
          }
        }else setStatus("Válassz térképfájlt a kezdéshez.");
      }
    });
    mapSync.current=controller;void controller.start();
    return ()=>{controller.dispose();mapSync.current=null;};
  }, []);

  useEffect(() => {
    if (!asset) return;
    const next = URL.createObjectURL(asset.blob);
    setUrl(next); setSize(null);
    return () => URL.revokeObjectURL(next);
  }, [asset]);

  function readFloorSettings(id:string){
    try{setGrid(normalizeGrid(JSON.parse(localStorage.getItem("ans.vtt.grid."+floorKey(id))||localStorage.getItem(preference(GRID_KEY))||"null")));}catch{setGrid(DEFAULT_GRID);}
    try{const a=JSON.parse(localStorage.getItem("ans.vtt.ambient."+floorKey(id))||"null");setLighting(a?.mode==="night"||a?.mode==="dusk"?a.mode:"day");setLightStrength(typeof a?.strength==="number"?Math.min(100,Math.max(0,a.strength)):65);}catch{setLighting("day");setLightStrength(65);}
  }
  function saveLayers(key:string){
    const current=bookRef.current;
    if(current.floors.some(f=>floorKey(f.id)===key))commitBook(current,key);
  }
  function commitBook(next:FloorBook,changedKey?:string){
    next={...next,floors:next.floors.map(f=>{
      const key=floorKey(f.id);
      if(f.layers&&key!==changedKey)return f;
      try{return {...f,layers:captureLayers(localStorage,key,preference(GRID_KEY))};}
      catch{setError("Az egyik szint helyi rétegeit nem sikerült beolvasni.");return f;}
    })};
    bookRef.current=next;setBook(next);
    const active=next.floors.find(f=>f.id===next.activeId);if(!active)return;
    const saved={blob:active.blob,name:active.name,kind:active.kind,id:active.id,mediaId:active.mediaId,book:next};
    if(restoreFailed.current){setError("A felhőmentés szünetel. Szabadíts fel tárhelyet, majd töltsd újra az oldalt.");return;}
    void mapSync.current?.save(saved).catch(()=>{setError("Az emeletek helyi mentése nem sikerült. A változtatások csak ebben a munkamenetben maradhatnak meg.");});
  }
  function closeTools(){setLibraryOpen(false);setTokenOpen(false);setTerrainOpen(false);setVfxOpen(false);setLightingOpen(false);setVisionOpen(false);terrain.cancel();vfx.cancel();localLights.cancel();}
  function closePanels(){dragged.current=null;setPlacing(null);setToolsOpen(false);closeTools();setFloorOpen(false);setDraft(null);setGridOpen(false);setCameraOpen(false);}
  function togglePanel(setter:(value:boolean)=>void,open:boolean){closePanels();setter(!open);}
  function activateFloor(id:string,internal=false){
    if(transferRef.current&&!internal||pending.current)return;
    const prev=bookRef.current,old=prev.floors.find(f=>f.id===prev.activeId),next=prev.floors.find(f=>f.id===id);
    if(!next||old?.id===id)return;
    setTransition(next.level>(old?.level??0)?"up":"down");setError("");setSize(null);setUrl("");setAsset(next);readFloorSettings(id);closeTools();
    commitBook({...prev,activeId:id});setStatus(next.label+" betöltése…");
  }
  function startUpload(direction:1|-1){uploadDirection.current=direction;input.current?.click();}
  function patchFloor(patch:Partial<Floor>){
    const b=bookRef.current;commitBook({...b,floors:b.floors.map(f=>f.id===b.activeId?{...f,...patch}:f)});
  }
  function patchDepth(patch:Partial<DepthSettings>){const b=bookRef.current;commitBook({...b,depth:normalizeDepth({...b.depth,...patch})});}
  function updateAmbient(mode:"day"|"dusk"|"night",strength:number){
    setLighting(mode);setLightStrength(strength);
    try{if(asset)localStorage.setItem("ans.vtt.ambient."+floorKey(mapIdentity(asset)),JSON.stringify({mode,strength}));if(asset)saveLayers(floorKey(mapIdentity(asset)));}catch{/* session */}
  }
  function updateGrid(patch: Partial<Grid>) {
    const next = normalizeGrid({...grid,...patch});setGrid(next);
    try { localStorage.setItem(asset?"ans.vtt.grid."+floorKey(mapIdentity(asset)):preference(GRID_KEY),JSON.stringify(next));if(asset)saveLayers(floorKey(mapIdentity(asset))); } catch { /* current session still works */ }
  }

  function updateCamera(patch: Partial<MapCamera>, anchorView=true) {
    const before=cameraRef.current;
    const next = normalizeCamera({...before,...patch}); cameraRef.current=next; setCamera(next);
    const element = viewport.current;
    if (anchorView && size && element && element.clientWidth > 0 && element.clientHeight > 0) {
      const dimensions={width:element.clientWidth,height:element.clientHeight};
      setView(prev=>{
        const fitted=fitCameraView(dimensions,size,before);
        if(next.mode!==before.mode||Math.abs(prev.scale-fitted.scale)<1e-8&&Math.abs(prev.x-fitted.x)<1&&Math.abs(prev.y-fitted.y)<1)
          return fitCameraView(dimensions,size,next);
        const center={x:dimensions.width/2,y:dimensions.height/2};
        const ground=unprojectMapPoint({x:(center.x-prev.x)/prev.scale,y:(center.y-prev.y)/prev.scale},size,before);
        if(!ground)return prev;
        const q=projectMapPoint(ground,size,next);
        return {...prev,x:center.x-q.x*prev.scale,y:center.y-q.y*prev.scale};
      });
    }
    try { localStorage.setItem(preference(CAMERA_KEY),JSON.stringify(next)); } catch { /* current session still works */ }
  }

  const importing = useRef(false);
  async function loadFile(file?: File,mediaId?:string) {
    if (!file||!syncState.ready||importing.current) return;
    let layers: Awaited<ReturnType<typeof readUvtt>> | undefined;
    if (/\.(uvtt|dd2vtt|df2vtt)$/i.test(file.name)) {
      importing.current = true;
      const originalBook = bookRef.current;
      try {
        layers = await readUvtt(file);
        if (originalBook !== bookRef.current) {
          setError("Közben megváltozott a térkép. Próbáld újra az importálást.");
          return;
        }
        const {grid, terrain: items, lights} = layers;
        const doors = items.filter(item => item.kind === "door").length;
        if (!window.confirm(file.name + "\n" + grid.size + " px/mező · " + (items.length - doors) +
          " falszakasz · " + doors + " ajtó · " + lights.length + " fény\nImportálod új szintként?")) return;
        file = layers.file;
      } catch (err) {
        setError(err instanceof Error && /^(A |Az |Legfeljebb )/.test(err.message) ? err.message : "Hibás UVTT-fájl vagy beágyazott kép.");
        return;
      } finally {
        importing.current = false;
      }
    }
    const kind = mediaKind(file);
    if (!kind || file.size === 0 || file.size > MAX_MAP_BYTES) {
      setError(!kind ? "Nem támogatott fájl. PNG, JPG, WebP, GIF, WebM vagy MP4 választható." : file.size === 0 ? "A fájl üres." : "A fájl meghaladja a 100 MB-os helyi korlátot.");
      return;
    }
    if(pending.current||transferRef.current||draft)return;
    if(bookRef.current.floors.length>=MAX_FLOORS){setError("Legfeljebb 12 emelet használható.");return;}
    pendingLevel.current=nextLevel(bookRef.current.floors,uploadDirection.current);
    const previous=bookRef.current.floors.find(f=>f.id===bookRef.current.activeId);
    setTransition(previous?(pendingLevel.current>previous.level?"up":"down"):"none");
    const next = { blob:file, name:file.name, kind, id:crypto.randomUUID(),mediaId };
    if (layers) {
      const written: string[] = [];
      try {
        for (const layer of ["grid", "terrain", "lights"] as const) {
          const key = "ans.vtt." + layer + "." + floorKey(next.id);
          localStorage.setItem(key, JSON.stringify(layers[layer]));
          written.push(key);
        }
      } catch {
        written.forEach(key => localStorage.removeItem(key));
        setError("Az importáláshoz nincs elegendő helyi tárhely.");
        return;
      }
    }
    pending.current = next;closeTools();readFloorSettings(next.id);
    setError(""); setStatus("Térkép betöltése…"); setUrl(""); setSize(null); setAsset(next);
  }

  function fit(dimensions = size) {
    const element = viewport.current;
    if (!element || !dimensions) return;
    setView(fitCameraView({width:element.clientWidth,height:element.clientHeight},dimensions,cameraRef.current));
  }

  // Refit an already-fitted map on rotation of the device or a responsive toolbar
  // resize; keep the same world point at the center when the user has zoomed in.
  useEffect(()=>{
    const element=viewport.current;
    if(!size||!element||typeof ResizeObserver==="undefined")return;
    let previous={width:element.clientWidth,height:element.clientHeight};
    const observer=new ResizeObserver(()=>{
      const next={width:element.clientWidth,height:element.clientHeight};
      if(!next.width||!next.height||next.width===previous.width&&next.height===previous.height)return;
      const before=previous;previous=next;const c=cameraRef.current;
      setView(v=>{
        const oldFit=fitCameraView(before,size,c);
        if(Math.abs(v.scale-oldFit.scale)<1e-8&&Math.abs(v.x-oldFit.x)<1&&Math.abs(v.y-oldFit.y)<1)return fitCameraView(next,size,c);
        return {...v,x:v.x+(next.width-before.width)/2,y:v.y+(next.height-before.height)/2};
      });
    });
    observer.observe(element);return()=>observer.disconnect();
  },[size]);

  function mediaReady(loaded: StoredMap, width: number, height: number) {
    if (loaded !== currentAsset.current || !width || !height) return;
    const dimensions = {width,height};
    setSize(dimensions); fit(dimensions);
    setError(""); setStatus("Térkép betöltve.");
    const b=bookRef.current;
    if (pending.current === loaded) {
      pending.current=null;
      const floor:Floor={blob:loaded.blob,name:loaded.name,kind:loaded.kind,mediaId:loaded.mediaId,id:mapIdentity(loaded),level:pendingLevel.current,label:floorLabel(pendingLevel.current),width,height,offsetX:0,offsetY:0};
      commitBook({...b,activeId:floor.id,floors:[...b.floors,floor].sort((a,b)=>a.level-b.level)});
      setStatus(floor.label+" betöltve.");if(initialTool==="effects")setVfxOpen(true);
    } else {
      const current=b.floors.find(f=>f.id===mapIdentity(loaded));
      if(current&&(current.width!==width||current.height!==height))commitBook({...b,floors:b.floors.map(f=>f.id===current.id?{...f,width,height}:f)});
    }
  }

  function mediaError(loaded: StoredMap) {
    if (currentAsset.current !== loaded) return;
    if (pending.current === loaded){pending.current=null;const previous=bookRef.current.floors.find(f=>f.id===bookRef.current.activeId);if(previous){setAsset(previous);readFloorSettings(previous.id);}}
    setError("A böngésző nem tudja megjeleníteni ezt a fájlt vagy videókodeket. Válassz másik térképet.");
    setStatus("A betöltés nem sikerült.");setSize(null);
  }

  function zoom(factor: number) {
    const element = viewport.current;
    if (!element || !size) return;
    const center = {x:element.clientWidth/2,y:element.clientHeight/2};
    setView(prev => zoomAt(prev,factor,center,center,fitCameraView({width:element.clientWidth,height:element.clientHeight},size,cameraRef.current).scale/4));
  }

  useEffect(() => {
    const element = viewport.current;
    if (!element || !size) return;
    const handle = (event: WheelEvent) => {
      event.preventDefault();
      const bounds=element.getBoundingClientRect();
      const anchor={x:event.clientX-bounds.left,y:event.clientY-bounds.top};
      const factor=Math.exp(-Math.max(-120,Math.min(120,event.deltaY))*.003);
      setView(prev=>zoomAt(prev,factor,anchor,anchor,fitCameraView({width:element.clientWidth,height:element.clientHeight},size,cameraRef.current).scale/4));
    };
    element.addEventListener("wheel",handle,{passive:false});
    return () => element.removeEventListener("wheel",handle);
  }, [size]);

  function placePortal(p:Point){
    if(!draft||!size||!activeFloor)return;
    const cell=portalCell(p,grid,size);
    if(!draft.entry&&draft.from===activeFloor.id){setDraft({...draft,entry:cell});activateFloor(draft.to,true);return;}
    if(draft.entry&&draft.to===activeFloor.id){
      const b=bookRef.current;
      commitBook({...b,portals:[...b.portals,{id:crypto.randomUUID(),from:draft.from,to:draft.to,entry:draft.entry,exit:cell,name:draft.name,bidirectional:draft.bidirectional}]});setDraft(null);setStatus("Átjáró mentve.");
    }
  }
  async function portalMove(id:string,from:Point,to:Point){
    if(!activeFloor||draft||transferRef.current)return;
    const moving=tokenControl.tokens.find(t=>t.id===id);if(!moving||!tokenGrounded(moving))return;
    const hit=findPortal(bookRef.current.portals,activeFloor.id,from,to);if(!hit)return;
    const target=bookRef.current.floors.find(f=>f.id===hit.target);if(!target)return;
    transferRef.current=true;setTransferring(true);setStatus("Átlépés: "+target.label+"…");
    const preview=vision.viewer===id;
    let warn=false;
    try{
      await tokenControl.transfer(id,floorKey(target.id),hit.point);
      const attached=localLights.lights.filter(l=>l.tokenId===id);
      if(attached.length)try{
        const key="ans.vtt.lights."+floorKey(target.id),existing=normalizeLights(JSON.parse(localStorage.getItem(key)||"[]")).filter(l=>!attached.some(a=>a.id===l.id));
        if(existing.length+attached.length>MAX_LIGHTS)throw new Error("Fénylimit");
        localStorage.setItem(key,JSON.stringify([...existing,...attached.map(l=>({...l,...hit.point}))]));
        saveLayers(floorKey(target.id));
        localLights.change(prev=>prev.filter(l=>l.tokenId!==id));
      }catch{warn=true;}
      follow.current={floor:target.id,token:id,preview};activateFloor(target.id,true);
      if(warn)setError("A token átkerült, de a hozzá rögzített fények mentése nem sikerült.");
    }catch{setError("Az emeletváltás mentése nem sikerült; a token az eredeti emeleten maradt.");}
    finally{transferRef.current=false;setTransferring(false);}
  }
  function prepareFog(observerId:string):FogPlan|null{
    // Never use a previous floor's data or an empty, still-loading blocker list.
    if(!size||!asset||!tokenControl.ready||!terrain.ready||!localLights.ready||transferring)return null;
    const observer=tokenControl.tokens.find(t=>t.id===observerId),source=asset.kind==="image"?mapImage.current:video.current;
    if(!observer||!source)return null;
    if(asset.kind==="image"&&(!(source as HTMLImageElement).complete||!(source as HTMLImageElement).naturalWidth))return null;
    if(asset.kind==="video"&&(source as HTMLVideoElement).readyState<2)return null;
    const sight=computeVision(pactObserver(observer,tokenControl.binding?.sheet?.c),tokenControl.tokens,terrain.objects,sceneLights,size,grid.size,lighting);
    const regions=sight.regions,point={x:observer.x,y:observer.y};
    const presentation={lighting:fogLighting(tokenControl.tokens,terrain.objects,sceneLights,size,lighting,lightStrength),markers:fogMarkers(observer,tokenControl.tokens,sight,size,grid.size)};
    const floors=terrain.objects.filter(o=>o.kind==="floor"||o.kind==="landscape");
    return {revision:fogRevision(size,regions,point,presentation)+JSON.stringify(floors),capture:previous=>renderFogFrame(source,size,regions,point,previous,presentation,floors)};
  }
  function moveRemoteToken(id:string,x:number,y:number){
    if(!size||!activeFloor||!tokenControl.ready||draft||transferRef.current)return;
    const t=tokenControl.tokens.find(t=>t.id===id);if(!t||t.invisible||t.illusion)return;
    const next=moveWithCollision(t,{x:x*size.width,y:y*size.height},footprintRadius(grid.size,t.scale),barriers,size,elevationPixels(t,grid.size));
    if(tokenGrounded(t)&&findPortal(bookRef.current.portals,activeFloor.id,t,next.point)){setStatus("Játékosi emeletváltás: a játékmester kezeli.");return;}
    tokenControl.patch(id,next.point);
  }
  function beginPortal(value:PortalDraft){closeTools();setDraft(value);setFloorOpen(true);}
  function pointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest?.("button,input,select") || !size || transferRef.current || (event.button !== 0 && !(event.button===2&&camera.mode==='tilted')) || pointers.current.size>=2) return;
    if(event.button===2){
      const bounds=event.currentTarget.getBoundingClientRect();
      rotatePointer.current=event.pointerId; pointers.current.set(event.pointerId,{x:event.clientX-bounds.left,y:event.clientY-bounds.top}); event.currentTarget.setPointerCapture(event.pointerId); return;
    }
    if(draft||vfx.armed||terrain.armed||localLights.action){
      const bounds=event.currentTarget.getBoundingClientRect();
      const p=unprojectMapPoint({x:(event.clientX-bounds.left-view.x)/view.scale,y:(event.clientY-bounds.top-view.y)/view.scale},size,camera);
      if(p&&p.x>=0&&p.x<=size.width&&p.y>=0&&p.y<=size.height){if(draft)placePortal(p);else if(localLights.action)localLights.place(p);else if(terrain.armed)terrain.place(p,size);else vfx.place(p);}
      return;
    }
    const bounds=event.currentTarget.getBoundingClientRect();
    pointers.current.set(event.pointerId,{x:event.clientX-bounds.left,y:event.clientY-bounds.top});
    if(pointers.current.size===2)pinching.current=true;
    if(!placing)event.currentTarget.setPointerCapture(event.pointerId);
  }
  function pointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const previous=pointers.current.get(event.pointerId);
    if (!previous) return;
    const bounds=event.currentTarget.getBoundingClientRect();
    const next={x:event.clientX-bounds.left,y:event.clientY-bounds.top};
    const other=[...pointers.current].find(([id])=>id!==event.pointerId)?.[1];
    pointers.current.set(event.pointerId,next);
    if(pinching.current&&!other)return;
    if(rotatePointer.current===event.pointerId||(!other&&cameraRef.current.mode==="tilted"&&!panMode)){
      updateCamera(orbitCamera(cameraRef.current,{x:next.x-previous.x,y:next.y-previous.y}));return;
    }
    if (other) {
      const oldDist=Math.hypot(previous.x-other.x,previous.y-other.y);
      const newDist=Math.hypot(next.x-other.x,next.y-other.y);
      const oldCenter={x:(previous.x+other.x)/2,y:(previous.y+other.y)/2};
      const newCenter={x:(next.x+other.x)/2,y:(next.y+other.y)/2};
      if(oldDist>1&&newDist>1){
        const before=cameraRef.current;
        if(before.mode==="tilted"&&size){
          const delta=(Math.atan2(next.y-other.y,next.x-other.x)-Math.atan2(previous.y-other.y,previous.x-other.x))*180/Math.PI;
          const after=normalizeCamera({...before,yaw:((before.yaw+delta+900)%360)-180});
          updateCamera({yaw:after.yaw},false);
          setView(prev=>{
            const p=unprojectMapPoint({x:(oldCenter.x-prev.x)/prev.scale,y:(oldCenter.y-prev.y)/prev.scale},size,before);
            const z=zoomAt(prev,newDist/oldDist,oldCenter,newCenter,fitCameraView({width:bounds.width,height:bounds.height},size,after).scale/4);
            if(!p)return z;
            const q=projectMapPoint(p,size,after);
            return {...z,x:newCenter.x-q.x*z.scale,y:newCenter.y-q.y*z.scale};
          });
        }else if(size)setView(prev=>zoomAt(prev,newDist/oldDist,oldCenter,newCenter,fitCameraView({width:bounds.width,height:bounds.height},size,before).scale/4));
      }
    } else setView(prev=>({...prev,x:prev.x+next.x-previous.x,y:prev.y+next.y-previous.y}));
  }
  function pointerEnd(event: ReactPointerEvent<HTMLDivElement>) { pointers.current.delete(event.pointerId); if(!pointers.current.size)pinching.current=false; if(rotatePointer.current===event.pointerId)rotatePointer.current=null; }
  function toggleDoor(door:TerrainObject){
    const next={...door,open:!door.open};
    const leaf=terrainBarriers([next])[0];
    if(collisionEnabled&&leaf&&tokenControl.tokens.some(t=>barriersAtElevation([leaf],elevationPixels(t,grid.size)).some(b=>overlapsBarrier(t,footprintRadius(grid.size,t.scale),b)))){
      setStatus("Az ajtó útjában token áll. Mozgasd el, vagy kapcsold ki az ütközést.");return;
    }
    terrain.patch(door.id,{open:next.open});setStatus(next.open?"Ajtó kinyitva.":"Ajtó becsukva.");
  }
  function doorVisible(door:TerrainObject){
    if(!vision.vision)return true;
    const a=door.rotation*Math.PI/180,offset=door.unit*door.scale*.18;
    return [door,{x:door.x-Math.sin(a)*offset,y:door.y+Math.cos(a)*offset},{x:door.x+Math.sin(a)*offset,y:door.y-Math.cos(a)*offset}].some(p=>vision.vision?.regions.some(r=>inRegion(p,r)));
  }
  function toggleVideo() {
    const element=video.current;
    if (!element) return;
    if(!element.paused) element.pause();
    else void element.play().catch(()=>setError("A videó lejátszása nem indítható el."));
  }

  const roomMapView=useMemo(()=>size?{size,view,camera}:undefined,[size,view,camera]);
  const display=size?mapDisplaySize(size):null;
  const renderSize=display??{width:1,height:1,ratio:1};
  const mapStyle={width:renderSize.width,height:renderSize.height,transform:`translate(${view.x}px,${view.y}px) scale(${view.scale/renderSize.ratio})`};
  const projectionStyle={transform:planeTransform(camera,display),...transitionStyle(book.depth,transition)};
  const rasterEnabled=!!(size&&asset&&url&&(asset.kind==="video"||/\.(?:jpe?g|png)$/i.test(asset.name)));
  const rasterReady=rasterEnabled&&rasterReadyUrl===url;
  const drawerOpen=!!(libraryOpen||floorOpen&&activeFloor||gridOpen||camera.mode==="tilted"&&cameraOpen||lightingOpen||size&&(tokenOpen||vfxOpen||visionOpen||terrainOpen));
  function placeGroup(mini:MapToken){
    if(!size||!tokenControl.ready||transferring)return;
    const group=miniGroup(mini,copies.current,size,grid.size,tokenControl.tokens,barriers,grid);
    if(!group.length){setPlacing(mini);setStatus("Nincs hely. Koppints szabad területre.");return;}
    tokenControl.change(items=>[...items,...group]);tokenControl.select(mini.id);
    setPlacing(null);setStatus(copies.current===1?mini.name+" elhelyezve.":group.length+"/"+copies.current+" figura elhelyezve.");
  }
  return <section onDragEnd={()=>{dragged.current=null;}} onKeyDown={e=>{if(e.key==="Escape"&&(drawerOpen||toolsOpen)){e.stopPropagation();closePanels();}}} className="ans-battlemap" data-room-theme={room.theme.id} style={roomAccentStyle(room.theme.accent)} aria-label="Virtuális játékasztal">
    <header className="ans-map-top">
      <button type="button" className="ans-map-button" title="Vissza" onClick={onBack}><ArrowLeft size={18} aria-hidden="true" /> <span className="ans-map-sr">Vissza</span></button>
      <h1 title={campaign?.name}>{campaign?.name??"Virtuális játékasztal"}</h1>
      {campaign&&<LiveMapControls campaign={campaign.id} asset={size?asset:null} floor={asset?mapIdentity(asset):null} size={size} gridSize={grid.size} tokens={tokenControl.tokens} ready={tokenControl.ready} onRemoteMove={moveRemoteToken} previewObserver={vision.viewer} prepareFog={prepareFog}/>}
      <RoomThemePicker role="dm" value={room.theme.id} onChange={room.select} busy={room.busy||!room.ready} notice={room.notice}/>
      <button type="button" className="ans-map-button ans-map-upload" title={asset?"Új felső szint":"Térkép feltöltése"} disabled={!syncState.ready||transferring||!!draft} onClick={()=>startUpload(1)}><ImagePlus size={19} aria-hidden="true" /> <span className="ans-map-sr">{asset?"Új felső szint":"Térkép feltöltése"}</span></button>
      <button type="button" className="ans-map-button" aria-label="Médiatár" title="Saját médiatár" aria-expanded={libraryOpen} onClick={()=>togglePanel(setLibraryOpen,libraryOpen)}><FolderOpen size={19} aria-hidden="true"/></button>
      <input ref={input} aria-label="Térképfájl" type="file" accept={ACCEPT} hidden onChange={event=>{loadFile(event.currentTarget.files?.[0]);event.currentTarget.value="";}} />
    </header>
    <div className="ans-map-toolbar" aria-label="Térképeszközök">
      <div className="ans-map-primary">
      <button type="button" className="ans-map-button" disabled={!size} aria-label="Kicsinyítés" onClick={()=>zoom(1/1.2)}><Minus size={20} aria-hidden="true" /></button>
      <span className="ans-map-scale">{Math.round(view.scale*100)}%</span>
      <button type="button" className="ans-map-button" disabled={!size} aria-label="Nagyítás" onClick={()=>zoom(1.2)}><Plus size={20} aria-hidden="true" /></button>
      <button type="button" className="ans-map-button" disabled={!size} title="Illesztés" onClick={()=>fit()}><Maximize size={17} aria-hidden="true" /><span className="ans-map-sr">Illesztés</span></button>
      <button type="button" className="ans-map-button ans-map-view-toggle" aria-pressed={camera.mode==="tilted"} onClick={()=>{updateCamera({mode:camera.mode==="tilted"?"top":"tilted"});setCameraOpen(false);setPanMode(false);}}>2.5D</button>
      {camera.mode==="tilted"&&<>
        <button type="button" className="ans-map-button" aria-pressed={!panMode} aria-label="Kamera forgatása" title="Kamera forgatása" onClick={()=>setPanMode(false)}><Rotate3D size={19} aria-hidden="true"/></button>
        <button type="button" className="ans-map-button" aria-pressed={panMode} aria-label="Térkép mozgatása" title="Térkép mozgatása" onClick={()=>setPanMode(true)}><Hand size={19} aria-hidden="true"/></button>
        <button type="button" className="ans-map-button" aria-expanded={cameraOpen} title="Kamera" onClick={()=>togglePanel(setCameraOpen,cameraOpen)}><Camera size={19} aria-hidden="true"/><span className="ans-map-sr">Kamera</span></button>
      </>}
      <button type="button" className="ans-map-button ans-map-more" aria-label="További térképeszközök" aria-expanded={toolsOpen} onClick={()=>{closePanels();setToolsOpen(!toolsOpen);}}><Menu size={19} aria-hidden="true"/></button>
      </div>
      <div className="ans-map-secondary" data-open={toolsOpen}>
      <button type="button" className="ans-map-button" aria-expanded={gridOpen} title="Rács" onClick={()=>togglePanel(setGridOpen,gridOpen)}><Grid2X2 size={17} aria-hidden="true" /><span className="ans-map-sr">Rács</span></button>
      <button type="button" className="ans-map-button" disabled={!size} aria-expanded={tokenOpen} title="Tokenek" onClick={()=>togglePanel(setTokenOpen,tokenOpen)}><Users size={19} aria-hidden="true"/><span className="ans-map-sr">Tokenek</span></button>
      <button type="button" className="ans-map-button" disabled={!size} aria-expanded={vfxOpen} title="Effektek" onClick={()=>togglePanel(setVfxOpen,vfxOpen)}><Sparkles size={19} aria-hidden="true"/><span className="ans-map-sr">Effektek</span></button>
      <button type="button" className="ans-map-button" disabled={!size} aria-expanded={terrainOpen} title="Tereptárgyak" onClick={()=>togglePanel(setTerrainOpen,terrainOpen)}><Trees size={19} aria-hidden="true"/><span className="ans-map-sr">Tereptárgyak</span></button>
      <button type="button" className="ans-map-button" aria-expanded={lightingOpen} title="Világítás" onClick={()=>togglePanel(setLightingOpen,lightingOpen)}><Lamp size={19} aria-hidden="true"/><span className="ans-map-sr">Világítás</span></button>
      <button type="button" className="ans-map-button" disabled={!size} aria-expanded={visionOpen} title="Látótér" onClick={()=>togglePanel(setVisionOpen,visionOpen)}><Eye size={19} aria-hidden="true"/><span className="ans-map-sr">Látótér</span></button>
      <button type="button" className="ans-map-button" disabled={!size} aria-pressed={collisionEnabled} onClick={()=>{setCollisionEnabled(!collisionEnabled);setStatus(collisionEnabled?"Ütközés kikapcsolva (DM felülbírálás).":"Ütközés bekapcsolva.");}} title="Ütközés"><Shield size={19} aria-hidden="true"/><span className="ans-map-sr">Ütközés: {collisionEnabled?"be":"ki"}</span></button>
      {activeFloor&&<><button type="button" className="ans-map-button" aria-expanded={floorOpen} title="Emeletek" onClick={()=>togglePanel(setFloorOpen,floorOpen)}><Layers size={19} aria-hidden="true"/><span className="ans-map-sr">Emeletek</span></button>
      <button type="button" className="ans-map-button" aria-label="Lefelé egy emeletet" disabled={transferring||!!draft||!book.floors.some(f=>f.level<activeFloor.level)} onClick={()=>activateFloor([...book.floors].reverse().find(f=>f.level<activeFloor.level)!.id)}>↓</button>
      <span className="ans-floor-active">{activeFloor.label}</span>
      <button type="button" className="ans-map-button" aria-label="Felfelé egy emeletet" disabled={transferring||!!draft||!book.floors.some(f=>f.level>activeFloor.level)} onClick={()=>activateFloor(book.floors.find(f=>f.level>activeFloor.level)!.id)}>↑</button></>}
      {asset?.kind==="video"&&<button type="button" className="ans-map-button" disabled={!size} title={videoPlaying?"Szünet":"Lejátszás"} onClick={toggleVideo}>{videoPlaying?<Pause size={18} aria-hidden="true" />:<Play size={18} aria-hidden="true" />}<span className="ans-map-sr">{videoPlaying?"Szünet":"Lejátszás"}</span></button>}
      {asset&&<span className="ans-map-file" title={asset.name}>{asset.name}</span>}
      </div>
    </div>
    <div className="ans-map-stage">
    {drawerOpen&&<aside className="ans-map-tool-drawer" aria-label="Térképeszköz beállításai"><div className="ans-map-drawer-head"><button type="button" className="ans-map-button" aria-label="Eszközpanel bezárása" onClick={closePanels}><X size={19} aria-hidden="true"/></button></div>
    {libraryOpen&&<MediaLibraryPanel canUse={syncState.ready&&syncState.phase!=="local"&&!transferring&&!draft&&!pending.current&&book.floors.length<MAX_FLOORS} activeMap={size?asset:null} onMap={(file,id)=>{uploadDirection.current=1;loadFile(file,id);}}/>}
    {floorOpen&&activeFloor&&<FloorPanel book={book} active={activeFloor} load={startUpload} choose={activateFloor} patch={patchFloor} depth={patchDepth} begin={beginPortal} draft={draft} cancel={()=>setDraft(null)} remove={id=>{const b=bookRef.current;commitBook({...b,portals:b.portals.filter(p=>p.id!==id)});}} busy={transferring}/>}
    {gridOpen&&<div className="ans-map-grid-controls">
      <label>Rács típusa <select value={grid.kind} onChange={event=>updateGrid({kind:event.target.value as Grid["kind"]})}><option value="square">Négyzet</option><option value="hex">Hatszög</option><option value="none">Nincs</option></select></label>
      <label>Mezőméret (px) <input type="number" min={10} max={300} value={grid.size} onChange={event=>updateGrid({size:Number(event.target.value)})} /></label>
      <label>Átlátszóság <input type="range" min={0} max={1} step={.05} value={grid.opacity} onChange={event=>updateGrid({opacity:Number(event.target.value)})} /></label>
      <label>X eltolás <input type="number" min={-300} max={300} value={grid.x} onChange={event=>updateGrid({x:Number(event.target.value)})} /></label>
      <label>Y eltolás <input type="number" min={-300} max={300} value={grid.y} onChange={event=>updateGrid({y:Number(event.target.value)})} /></label>
    </div>}
    {camera.mode==="tilted"&&cameraOpen&&<div className="ans-map-grid-controls ans-map-camera-controls">
      <button type="button" className="ans-map-button" aria-pressed={carved} onClick={()=>setCarved(v=>!v)}>Faragott minik</button>
      <button type="button" className="ans-map-button" disabled={!carved} aria-pressed={carved&&low} onClick={()=>setLow(v=>!v)}>Takarékos mód</button>
      <label>Dőlésszög <input type="range" min={20} max={70} value={camera.tilt} onChange={event=>updateCamera({tilt:Number(event.target.value)})} /> <span>{camera.tilt}°</span></label>
      <label>Forgatás <input type="range" min={-180} max={180} value={camera.yaw} onChange={event=>updateCamera({yaw:Number(event.target.value)})} /> <span>{camera.yaw}°</span></label>
      <label>Maketthatás <input type="range" min={0} max={100} value={miniature} onChange={event=>setMiniature(Number(event.target.value))} /> <span>{miniature}%</span></label>
      <button type="button" className="ans-map-button" onClick={()=>{updateCamera({tilt:DEFAULT_CAMERA.tilt,yaw:DEFAULT_CAMERA.yaw});setMiniature(0);}}>Kamera alaphelyzet</button>
    </div>}
    {lightingOpen&&<div className="ans-map-grid-controls"><label>Napszak <select value={lighting} onChange={event=>updateAmbient(event.target.value as typeof lighting,lightStrength)}><option value="day">Nappal</option><option value="dusk">Alkonyat</option><option value="night">Éjszaka</option></select></label><label>Hatás erőssége <input type="range" min={0} max={100} value={lightStrength} onChange={event=>updateAmbient(lighting,Number(event.target.value))}/> <span>{lightStrength}%</span></label><label><input type="checkbox" checked={shadows} onChange={e=>setShadows(e.target.checked)}/> Vetett árnyékok</label><label>Árnyékirány <input type="range" min={0} max={360} value={shadowAngle} onChange={e=>setShadowAngle(Number(e.target.value))}/> {shadowAngle}°</label></div>}
    {lightingOpen&&size&&<LocalLightPanel control={localLights} tokens={tokenControl.tokens} gridSize={grid.size}/>}
    {tokenOpen&&size&&<TokenPanel campaign={campaign?.name} control={tokenControl} size={size} grid={grid} barriers={barriers} beginPlacement={(mini,count=1,drag=false)=>{
      if(currentAsset.current?.id!==asset?.id)return;
      copies.current=count;
      if(drag){dragged.current=mini;return;}
      closePanels();vision.setViewer("");setPlacing(mini);
    }}/>}
    {size&&vfxOpen&&<VfxPanel control={vfx}/>}
    {visionOpen&&size&&<VisionPanel control={vision} tokens={tokenControl.tokens} patch={tokenControl.patch}/>}
    {terrainOpen&&size&&<TerrainPanel control={terrain} toggleDoor={toggleDoor}/>}
    </aside>}
    <div ref={viewport} className="ans-map-viewport" data-portal-armed={!!draft} data-floor-moving={transferring} data-light-armed={!!localLights.action} data-terrain-armed={terrain.armed} data-terrain-editing={terrainOpen} data-vfx-armed={vfx.armed} data-mode={camera.mode} data-camera-drag={camera.mode==="tilted"&&!panMode?"orbit":"pan"} data-loaded={!!size} tabIndex={0} aria-label="Térkép nézet"
      onContextMenu={event=>{if(camera.mode==='tilted')event.preventDefault();}} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={pointerEnd}
      onDragOver={event=>event.preventDefault()} onDrop={event=>{
        event.preventDefault();
        const mini=dragged.current;
        if(mini&&size&&event.dataTransfer.types.includes(shelfDrag)){
          const rect=event.currentTarget.getBoundingClientRect();
          const p=unprojectMapPoint({x:(event.clientX-rect.left-view.x)/view.scale,y:(event.clientY-rect.top-view.y)/view.scale},size,camera);
          closePanels();vision.setViewer("");
          if(p)placeGroup({...mini,...p});else setPlacing(mini);
        }else if(event.dataTransfer.files[0])loadFile(event.dataTransfer.files[0]);
      }}
      onKeyDown={event=>{if(!size)return;const shifts:Record<string,Point>={ArrowLeft:{x:40,y:0},ArrowRight:{x:-40,y:0},ArrowUp:{x:0,y:40},ArrowDown:{x:0,y:-40}};if(shifts[event.key]){event.preventDefault();const p=shifts[event.key]!;if(camera.mode==="tilted"&&!panMode)updateCamera(orbitCamera(cameraRef.current,{x:-p.x,y:-p.y}));else setView(v=>({...v,x:v.x+p.x,y:v.y+p.y}));}else if(event.key==="+"||event.key==="="){event.preventDefault();zoom(1.2);}else if(event.key==="-"){event.preventDefault();zoom(1/1.2);}}}>
      {roomAppearance && <DMRoomScenery appearance={roomAppearance} theme={room.theme} mapView={roomMapView} />}
      {size&&roomAppearance&&<div className="ans-map-table-fallback" style={mapStyle}><div style={projectionStyle}><div style={{borderColor:room.theme.table.frameColor}}/></div></div>}
      {size&&activeFloor&&!vision.vision&&book.depth.showBelow&&<div className="ans-map-below" style={mapStyle}><div className="ans-map-below-plane" style={projectionStyle}><FloorBackdrop book={book} active={activeFloor} displayRatio={renderSize.ratio}/></div></div>}
      {size&&asset&&rasterEnabled&&<MapRaster key={url} source={asset.kind==="video"?video:mapImage} size={size} camera={camera} view={view} transition={transition==="none"?"instant":book.depth.mode} style={transitionStyle(book.depth,transition)} onReady={ready=>setRasterReadyUrl(ready?url:"")}/>}
      {asset&&url&&<div className="ans-map-layer" style={mapStyle}>
        <div className="ans-map-plane" data-raster-ready={rasterReady} data-mode={camera.mode} data-floor-transition={transition==="none"?"instant":book.depth.mode} data-floor-direction={transition} style={projectionStyle} key={asset.id??asset.name}>
        {asset.kind==="image"?<img ref={mapImage} key={url} src={url} alt="Feltöltött térkép" draggable={false} onLoad={event=>mediaReady(asset,event.currentTarget.naturalWidth,event.currentTarget.naturalHeight)} onError={()=>mediaError(asset)} />
        :<video key={url} ref={video} src={url} autoPlay loop muted playsInline disablePictureInPicture onLoadedMetadata={event=>mediaReady(asset,event.currentTarget.videoWidth,event.currentTarget.videoHeight)} onPlay={()=>setVideoPlaying(true)} onPause={()=>setVideoPlaying(false)} onError={()=>mediaError(asset)} />}
        {size&&terrain.objects.map(o=>o.kind==="floor"&&o.depth&&o.material?
          o.outline||o.paint?<PaintedSurface key={o.id} floor={o} size={size}/>:
          <FloorSurface key={o.id} x={o.x} y={o.y} width={o.length} height={o.depth} unit={o.unit} material={o.material} size={size}/>:null)}
        {size&&terrain.preview&&terrain.material&&<FloorSurface preview size={size} material={terrain.material}
          x={terrain.preview.corners[0].x} y={terrain.preview.corners[0].y} unit={grid.size}
          width={terrain.preview.columns*grid.size} height={terrain.preview.rows*grid.size}/>}
        {size&&landscape.length>0&&<LandscapeLayer items={landscape} size={size}/>}
        {size&&<MapGrid grid={grid} size={size}/>}
        </div>
      </div>}
      {size&&<TerrainLayer control={terrain} size={size} camera={camera} view={view} grid={grid} viewport={viewport} editing={terrainOpen} shadowAngle={shadowAngle} shadowLength={lighting==="dusk"?2:lighting==="day"?.65:0} shadowOpacity={shadows&&lighting!=="night"?.35*lightStrength/100:0}/>}
      {size&&<TokenLayer quick={!drawerOpen&&!placing&&!toolsOpen} finish={carved?{light:room.theme.light.main,low}:undefined} control={tokenControl} size={size} grid={grid} camera={camera} view={view} viewport={viewport} onSelect={()=>{if(!drawerOpen)setTokenOpen(true);}} barriers={barriers} locked={transferring||!!draft} onMoveEnd={portalMove} visible={vision.vision?t=>{const d=vision.vision?.detections.get(t.id);return !!d&&d!=="tremorsense";}:undefined}/>}
      {size&&<BattlemapVfxLayer control={vfx} size={size} camera={camera} view={view}/>}
      {size&&<LightingLayer control={{...localLights,lights:sceneLights}} tokens={tokenControl.tokens} terrain={terrain.objects} size={size} camera={camera} view={view} mode={lighting} strength={lightStrength} editing={lightingOpen} sight={vision.vision?.special}/> }
      {size&&vision.vision&&<VisionLayer vision={vision.vision} cells={vision.remember?vision.cells:[]} tokens={tokenControl.tokens} size={size} camera={camera} view={view}/> }
      {size&&!terrainOpen&&!vfxOpen&&!lightingOpen&&<DoorControls doors={terrain.objects.filter(o=>o.kind==="door"&&doorVisible(o))} size={size} camera={camera} view={view} toggle={toggleDoor}/>}
      {size&&activeFloor&&<PortalLayer book={book} active={activeFloor} size={size} camera={camera} view={view} canSee={vision.vision?p=>!!vision.vision?.regions.some(r=>inRegion(p,r)):undefined}/>}
      {size&&camera.mode==="tilted"&&miniature>0&&<div aria-hidden="true" className="ans-map-miniature" style={{opacity:miniature/100}}><div/><div/></div>}
      {size&&terrainOpen&&terrain.sketch&&<WallSketch grid={grid} size={size} camera={camera} view={view}
        snap={terrain.wallSnap} objects={terrain.objects} finish={path=>terrain.acceptSketch(path,size)}
        vertices={terrain.polygon?terrain.vertices:undefined} painting={!!terrain.brush||!!terrain.outdoor} landscape={!!terrain.outdoor}/>}
      {placing&&size&&tokenControl.ready&&<MiniPlacement grid={grid} mini={placing} size={size} unit={grid.size} tokens={tokenControl.tokens}
        walls={barriers} camera={camera} view={view} cancel={()=>setPlacing(null)}
        commit={placeGroup}/>}
      {!size&&<div className="ans-map-empty">
        <ImagePlus size={42} aria-hidden="true" />
        <h2>{asset&&!error?"A térkép betöltése…":"Nincs megnyitott térkép"}</h2>
        <p>PNG, JPG, WebP, animált GIF, WebM vagy MP4 · legfeljebb 100 MB</p>
        <button type="button" className="ans-map-button ans-map-upload" onClick={()=>input.current?.click()}>Térkép kiválasztása</button>
      </div>}
    </div>
    </div>
    <footer className="ans-map-footer"><span role="status">{status}</span>{error&&<span role="alert" className="ans-map-error">{error}</span>}<span className="ans-map-local" data-sync={syncState.phase} title={syncState.notice}>{syncState.phase==="local"?"Helyi mentés":syncState.notice}</span>
      {syncState.phase==="saved"&&book.floors.some(f=>!f.layers)&&<button type="button" className="ans-map-sync-button" onClick={()=>commitBook(bookRef.current)}>Helyi rétegek mentése</button>}
      {syncState.phase==="legacy"&&<button type="button" className="ans-map-sync-button" onClick={()=>void mapSync.current?.seed()}>Felhőbe mentés</button>}
      {syncState.phase==="offline"&&<button type="button" className="ans-map-sync-button" onClick={()=>mapSync.current?.retry()}>Újrapróbálás</button>}
      {syncState.phase==="conflict"&&<>
        <button type="button" className="ans-map-sync-button" onClick={()=>{if(window.confirm("A felhős térkép betöltése? A helyi példány külön biztonsági mentésként megmarad."))void mapSync.current?.chooseCloud();}}>Felhős példány</button>
        <button type="button" className="ans-map-sync-button" onClick={()=>{if(window.confirm("A jelenlegi helyi térképpel felül szeretnéd írni a másik eszközön mentett felhős térképet?"))void mapSync.current?.chooseLocal();}}>Helyi példány</button>
      </>}</footer>
  </section>;
}
