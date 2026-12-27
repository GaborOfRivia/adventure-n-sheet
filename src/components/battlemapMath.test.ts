import { describe,expect,it } from "vitest";
import { mediaKind,zoomAt,fitView,normalizeGrid,DEFAULT_CAMERA,normalizeCamera,planeTransform,fitCameraView,projectMapPoint } from "./battlemapMath";
describe("battlemap media",()=>{
  it("supports GIF and WebM and falls back to extension if MIME is missing",()=>{
    expect(mediaKind({name:"forest.gif",type:"image/gif"})).toBe("image");
    expect(mediaKind({name:"water.webm",type:"video/webm"})).toBe("video");
    expect(mediaKind({name:"WATER.WEBM",type:""})).toBe("video");
    expect(mediaKind({name:"map.svg",type:"image/svg+xml"})).toBeNull();
    expect(mediaKind({name:"map.gif",type:"text/html"})).toBeNull();
  });
  it("keeps the map coordinate under the zoom anchor",()=>{
    const result=zoomAt({x:10,y:20,scale:1},2,{x:110,y:120});
    expect(result).toEqual({x:-90,y:-80,scale:2});
    expect(zoomAt({x:10,y:20,scale:1},2,{x:110,y:120},{x:120,y:130})).toEqual({x:-80,y:-70,scale:2});
  });
  it("fits and centers the media",()=>{
    expect(fitView({width:1000,height:500},{width:1000,height:1000})).toEqual({x:265,y:15,scale:.47});
  });
  it("sanitizes grid settings",()=>{
    expect(normalizeGrid({kind:"hex",size:500,opacity:-1,x:500,y:-500})).toEqual({kind:"hex",size:300,opacity:0,x:300,y:-300});
  });
});

describe("native map camera",()=>{
  const media={width:1600,height:1000},viewport={width:600,height:400};
  it("uses the original fit in 2D and clamps camera angles",()=>{
    expect(fitCameraView(viewport,media,DEFAULT_CAMERA)).toEqual(fitView(viewport,media));
    expect(planeTransform(DEFAULT_CAMERA,media)).toBe("none");
    expect(normalizeCamera({mode:"tilted",tilt:90,yaw:-200})).toEqual({mode:"tilted",tilt:70,yaw:-180});
  });
  it("centers the projected map within the viewport after rotation and tilt",()=>{
    for(const yaw of [-180,-75,0,45,90,180]){
      const camera={mode:"tilted" as const,tilt:60,yaw};
      const view=fitCameraView(viewport,media,camera);
      const points=[{x:0,y:0},{x:media.width,y:0},{x:0,y:media.height},{x:media.width,y:media.height}]
        .map(p=>projectMapPoint(p,media,camera)).map(p=>({x:p.x*view.scale+view.x,y:p.y*view.scale+view.y}));
      const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
      expect(Math.min(...xs)).toBeGreaterThan(0);expect(Math.max(...xs)).toBeLessThan(viewport.width);
      expect(Math.min(...ys)).toBeGreaterThan(0);expect(Math.max(...ys)).toBeLessThan(viewport.height);
      expect((Math.min(...xs)+Math.max(...xs))/2).toBeCloseTo(viewport.width/2);
      expect((Math.min(...ys)+Math.max(...ys))/2).toBeCloseTo(viewport.height/2);
    }
  });
});

 describe("camera fit on compact screens",()=>{
  it("keeps all projected corners inside portrait and landscape viewports",()=>{
    for(const viewport of [{width:360,height:640},{width:800,height:240}]){
      for(const media of [{width:3000,height:500},{width:500,height:3000}]){
        for(const tilt of [20,48,70]) for(const yaw of [-135,0,90,135]){
          const camera={mode:"tilted" as const,tilt,yaw};
          const view=fitCameraView(viewport,media,camera);
          for(const p of [{x:0,y:0},{x:media.width,y:0},{x:0,y:media.height},{x:media.width,y:media.height}]){
            const q=projectMapPoint(p,media,camera);
            expect(q.x*view.scale+view.x).toBeGreaterThanOrEqual(0);
            expect(q.x*view.scale+view.x).toBeLessThanOrEqual(viewport.width);
            expect(q.y*view.scale+view.y).toBeGreaterThanOrEqual(0);
            expect(q.y*view.scale+view.y).toBeLessThanOrEqual(viewport.height);
          }
        }
      }
    }
  });
});

it("preserves projected coordinates with a depth-free CSS matrix",()=>{
  const media={width:8000,height:6000};
  for(const yaw of [-135,0,45,90]) for(const tilt of [20,48,70]){
    const camera={mode:"tilted" as const,tilt,yaw};
    const m=planeTransform(camera,media).slice(9,-1).split(",").map(Number);
    for(const p of [{x:0,y:0},{x:8000,y:0},{x:0,y:6000},{x:8000,y:6000}]){
      const x=p.x-media.width/2,y=p.y-media.height/2;
      const w=m[3]*x+m[7]*y+m[15];
      const q=projectMapPoint(p,media,camera);
      expect((m[0]*x+m[4]*y)/w+media.width/2).toBeCloseTo(q.x);
      expect((m[1]*x+m[5]*y)/w+media.height/2).toBeCloseTo(q.y);
      expect(m[2]*x+m[6]*y).toBeCloseTo(0);
    }
  }
});

it("fits maps wider than the old absolute minimum zoom and bounds the fallback layer",async()=>{
  const {mapDisplaySize,orbitCamera}=await import("./battlemapMath");
  const huge={width:40000,height:12000},viewport={width:320,height:240};
  for(const camera of [DEFAULT_CAMERA,{mode:"tilted" as const,tilt:65,yaw:110}]){
    const view=fitCameraView(viewport,huge,camera);
    expect(view.scale).toBeLessThan(.02);
    for(const point of [{x:0,y:0},{x:huge.width,y:0},{x:0,y:huge.height},{x:huge.width,y:huge.height}]){
      const p=projectMapPoint(point,huge,camera);
      expect(view.x+p.x*view.scale).toBeGreaterThanOrEqual(0);
      expect(view.x+p.x*view.scale).toBeLessThanOrEqual(viewport.width);
      expect(view.y+p.y*view.scale).toBeGreaterThanOrEqual(0);
      expect(view.y+p.y*view.scale).toBeLessThanOrEqual(viewport.height);
    }
  }
  expect(mapDisplaySize(huge).width).toBe(2048);
  expect(orbitCamera({mode:"tilted",yaw:170,tilt:48},{x:40,y:40})).toEqual({mode:"tilted",yaw:-170,tilt:58});
});
