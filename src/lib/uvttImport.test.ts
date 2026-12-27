import { describe, expect, it } from "vitest";
import { parseUvtt } from "./uvttParser";
import { uvttLayers } from "./uvttImport";

const a = {x: 2, y: 3}, b = {x: 3, y: 3}, c = {x: 3, y: 4};
const fixture = {
  resolution: {map_origin: a, map_size: {x: 8, y: 6}, pixels_per_grid: 64},
  image: "YWJj",
};
const parse = (extra = {}) => parseUvtt(JSON.stringify({...fixture, ...extra}));

describe("Universal VTT", () => {
  it("allows maps without optional layers", () => {
    expect(uvttLayers(parse())).toMatchObject({grid:{size:64}, terrain:[], lights:[]});
  });
  it("projects cropped polylines, doors and lights into native pixels", () => {
    const layers = uvttLayers(parse({
      line_of_sight: [[a,b,c]],
      portals: [{position:b,bounds:[a,b],closed:false}],
      lights: [{position:c,range:3,intensity:0.6,color:"ff112233"}],
    }));
    expect(layers.terrain).toMatchObject([
      {kind:"wall", x:32,y:0,length:64},
      {kind:"wall", x:64,y:32,rotation:90},
      {kind:"door", open:true},
    ]);
    expect(layers.lights[0]).toMatchObject({x:64,y:64,radius:192,color:"#112233",intensity:0.6});
  });
  it("rejects malformed geometry and image data", () => {
    for (const bad of [{image:"!"},{line_of_sight:[[a]]},{portals:[{bounds:[a]}]},
      {resolution:{...fixture.resolution,pixels_per_grid:0}}]) expect(() => parse(bad)).toThrow();
  });
  it("rejects oversized layers before storage", () => {
    expect(() => uvttLayers(parse({line_of_sight:Array(201).fill([a,b])}))).toThrow(/200/);
  });
});
