import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const directory = resolve(process.cwd(), "public/assets/portal");
const assets = [
  ["portal.glb", 20 * 1024 * 1024, 2],
  ["forest.glb", 12 * 1024 * 1024, 6],
  ["wizard.glb", 4 * 1024 * 1024, 3],
] as const;

describe("Production portal assets", () => {
  for (const [file, budget, minTextures] of assets) {
    it(`${file} ships as a valid detailed GLB within its size budget`, () => {
      const bytes = readFileSync(resolve(directory, file));
      expect(bytes.toString("ascii", 0, 4)).toBe("glTF");
      expect(bytes.readUInt32LE(4)).toBe(2);
      expect(bytes.readUInt32LE(8)).toBe(bytes.length);
      expect(bytes.length).toBeLessThanOrEqual(budget);
      const jsonLength = bytes.readUInt32LE(12);
      expect(bytes.toString("ascii", 16, 20)).toBe("JSON");
      expect(jsonLength + 20).toBeLessThan(bytes.length);
      const document = JSON.parse(bytes.toString("utf8", 20, 20 + jsonLength));
      expect(document.asset.version).toBe("2.0");
      expect(document.meshes.length).toBeGreaterThan(50);
      expect(document.images.length).toBeGreaterThanOrEqual(minTextures);
      if(file==="wizard.glb") {
        expect(document.nodes.some((node: {name?: string}) => node.name==="SpellFocus")).toBe(true);
        expect(document.nodes.some((node: {name?: string}) => node.name==="SpeechAnchor")).toBe(true);
        const names = new Set(document.nodes.map((node: {name?: string}) => node.name));
        for (const name of ["Broad weathered patched witch hat", "Open layered indigo outer coat", "Faceted amethyst focus", "Orbital bronze crystal ring", "Continuous casting hand", "Continuous staff hand", "Hand-sewn left coat repair", "Hand-sewn right coat repair"]) expect(names.has(name)).toBe(true);
        for (const name of ["Hand-painted warm stylized skin", "Hand-painted silver beard"]) {
          expect(document.materials.some((material: {name?: string; pbrMetallicRoughness?: {baseColorTexture?: unknown}}) => material.name === name && Boolean(material.pbrMetallicRoughness?.baseColorTexture))).toBe(true);
        }
        // No photographic facial image is projected onto the character.
        expect(document.images.some((img: {name?: string}) => img.name === "wizard")).toBe(false);
        for (const name of ["Dimensional friendly eye", "Soft upturned smile", "Sculpted flowing silver curl"]) expect(names.has(name)).toBe(true);
        const durations=document.animations.flatMap((clip: {samplers: Array<{input:number}>})=>clip.samplers.map(sampler=>document.accessors[sampler.input].max?.[0]));
        expect(durations.length).toBeGreaterThanOrEqual(8);
        for (const duration of durations) expect(duration).toBeCloseTo(13.5,1);
        const animatedNodes=new Set(document.animations.flatMap((clip: {channels: Array<{target:{node:number;path:string}}>}) => clip.channels.filter(channel => channel.target.path==="rotation").map(channel => document.nodes[channel.target.node].name)));
        for(const name of ["TorsoPivot","HeadPivot","CastingShoulder","CastingElbow","CastingWrist","StaffShoulder","StaffElbow","StaffWrist"]) expect(animatedNodes.has(name)).toBe(true);
      }
    });
  }
});
