// @vitest-environment jsdom
import { afterEach,describe,expect,it,vi } from "vitest";
import { initialNature,stepNature,WATER_REACHES,WIND_TREES } from "@/lib/roomNature";
import { ROOM_WATER_OCCLUDERS } from "@/lib/roomLife";
import { createRoomNatureRenderer } from "./roomNatureRenderer";

afterEach(()=>vi.restoreAllMocks());
describe("nature compositing",()=>{
  it("cuts static rocks out of the water mask and never moves source-photo pixels in the water pass",()=>{
    const contexts: Array<{
      drawImage: ReturnType<typeof vi.fn>;
      stroke: ReturnType<typeof vi.fn>;
      fill: ReturnType<typeof vi.fn>;
      globalCompositeOperation: string;
    }>=[];
    vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockImplementation((function(){
      const context={
        drawImage:vi.fn(),stroke:vi.fn(),fill:vi.fn(),clearRect:vi.fn(),
        beginPath:vi.fn(),moveTo:vi.fn(),lineTo:vi.fn(),closePath:vi.fn(),clip:vi.fn(),quadraticCurveTo:vi.fn(),
        createLinearGradient:()=>({addColorStop:vi.fn()}),
        globalCompositeOperation:"source-over",
      };
      contexts.push(context);return context;
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext);
    const photo=new Image(),renderer=createRoomNatureRenderer(photo);
    renderer.render(stepNature(initialNature(),.2));
    // Full composition followed by a drawing canvas and mask per reach.
    for(let i=0;i<WATER_REACHES.length;i++){
      const patch=contexts[1+i*2]!,mask=contexts[2+i*2]!;
      expect(mask.globalCompositeOperation).toBe("destination-out");
      expect(mask.stroke).toHaveBeenCalledTimes(ROOM_WATER_OCCLUDERS.length);
      expect(patch.drawImage.mock.calls.every(([source])=>source!==photo)).toBe(true);
      expect(patch.stroke).toHaveBeenCalled();
    }
    // The existing wind animation still samples the original canopy image.
    for(let i=0;i<WIND_TREES.length;i++){
      expect(contexts[1+2*WATER_REACHES.length+i*2]!.drawImage.mock.calls.some(([source])=>source===photo)).toBe(true);
    }
  });
});
