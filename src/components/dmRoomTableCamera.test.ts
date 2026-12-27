import {describe,it,expect} from "vitest";
import {PerspectiveCamera} from "three";
import {configureTableCamera,tabletopPoint} from "./dmRoomTableCamera";
import {fitCameraView,projectMapPoint,zoomAt,type MapCamera} from "./battlemapMath";

describe("physical tabletop camera",()=>{
  it("matches the game projection at every corner across orbit, zoom and pan",()=>{
    for(const viewport of [{width:320,height:560},{width:1000,height:600}]){
      for(const size of [{width:8192,height:4096},{width:1000,height:8000}]){
        const cameras:MapCamera[]=[{mode:"top",yaw:0,tilt:48},...[-150,-45,0,85,170].map(yaw=>({mode:"tilted" as const,yaw,tilt:62}))];
        for(const camera of cameras){
          const fit=fitCameraView(viewport,size,camera);
          const view=zoomAt(fit,2,{x:viewport.width*.6,y:viewport.height*.4},{x:viewport.width*.35,y:viewport.height*.6},.00001);
          for(const kind of ["oak","stone","obsidian"] as const){
            const eye=new PerspectiveCamera(),unit=configureTableCamera(eye,{size,view,camera},viewport,kind);
            for(const point of [{x:0,y:0},{x:size.width,y:0},{x:0,y:size.height},{x:size.width,y:size.height},{x:size.width*.3,y:size.height*.6}]){
              const screen=tabletopPoint(point,size,unit).project(eye),projected=projectMapPoint(point,size,camera);
              expect((screen.x+1)*viewport.width/2).toBeCloseTo(view.x+projected.x*view.scale,5);
              expect((1-screen.y)*viewport.height/2).toBeCloseTo(view.y+projected.y*view.scale,5);
            }
          }
        }
      }
    }
  });
});
