import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {FIREPLACE_ASSET} from "./fireplaceAsset";
describe("licensed fireplace asset",()=>{
  it("keeps the author, source, and CC BY attribution",()=>{
    expect(FIREPLACE_ASSET.author).toBe("korolevalidia");
    expect(FIREPLACE_ASSET.license).toBe("CC BY");
    expect(FIREPLACE_ASSET.source).toContain("c62cba4534ae49328d4a830c56d9c34c");
    expect(FIREPLACE_ASSET.path).toBe("/assets/dm-room/fireplace-korolevalidia.glb");
  });
  it("ships a compact textured glTF 2.0 binary, rather than a missing model reference",()=>{
    const bytes=readFileSync(new URL("../../public"+FIREPLACE_ASSET.path,import.meta.url));
    expect(bytes.byteLength).toBeLessThan(1_000_000);
    expect(bytes.toString("utf8",0,4)).toBe("glTF");
    expect(bytes.readUInt32LE(4)).toBe(2);
    expect(bytes.readUInt32LE(8)).toBe(bytes.byteLength);
    const jsonLength=bytes.readUInt32LE(12);
    expect(bytes.toString("ascii",16,20)).toBe("JSON");
    const manifest=JSON.parse(bytes.toString("utf8",20,20+jsonLength));
    expect(manifest.asset.version).toBe("2.0");
    expect(manifest.meshes).toHaveLength(1);
    expect(manifest.meshes[0].primitives[0].mode).toBe(4);
    expect(manifest.materials[0].pbrMetallicRoughness.baseColorTexture).toBeTruthy();
    expect(manifest.materials[0].pbrMetallicRoughness.metallicRoughnessTexture).toBeTruthy();
    expect(manifest.materials[0].normalTexture).toBeTruthy();
    expect(manifest.materials[0].occlusionTexture).toBeTruthy();
    expect(manifest.images.length).toBeGreaterThanOrEqual(3);
  });
});
