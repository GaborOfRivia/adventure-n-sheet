import * as THREE from "three";

/** Repeatable original surface detail. No external images or network requests. */
export function roomRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

type Surface = "wood" | "stone" | "obsidian" | "cloth";
function surfaceTexture(kind: Surface, tint: number) {
  const size = 256, data = new Uint8Array(size * size * 4);
  const rand = roomRandom(321 + tint), rgb = new THREE.Color(tint);
  // Convert the linear color back to sRGB before storing a color texture.
  rgb.convertLinearToSRGB();
  const base = [rgb.r * 255, rgb.g * 255, rgb.b * 255];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const noise = rand() - .5;
      const wave = Math.sin(y * .19 + Math.sin(x * .023) * 1.25);
      let value = 1;
      if (kind === "wood") {
        const grain = Math.sin(y * 1.1 + Math.sin(x * .018 + y * .011) * 1.7);
        const fine = Math.sin(y * 2.9 + Math.cos(x * .031) * .85);
        value += wave * .055 + grain * .033 + fine * .016 + noise * .11;
      } else if (kind === "stone") {
        value += Math.sin(x * .053 + Math.cos(y * .08) * 2) * .10 + wave * .07 + noise * .25;
      } else if (kind === "obsidian") {
        const vein = Math.pow(Math.max(0, Math.sin(x * .08 + y * .047 + wave * 1.4)), 24);
        value += vein * .34 + noise * .14;
      } else {
        value += (Math.sin(x * Math.PI / 2) + Math.sin(y * Math.PI / 2)) * .055 + noise * .09;
      }
      for (let c = 0; c < 3; c++) data[i + c] = Math.min(255, Math.max(0, (base[c] ?? 0) * value));
      data[i + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function roomSurface(kind: Surface, tint: number, repeatX = 1, repeatY = 1) {
  const map = surfaceTexture(kind, tint);
  map.repeat.set(repeatX, repeatY);
  return new THREE.MeshStandardMaterial({
    map, color: 0xffffff,
    roughness: kind === "obsidian" ? .32 : kind === "wood" ? .73 : .91,
    metalness: kind === "obsidian" ? .18 : 0,
    bumpMap: map, bumpScale: kind === "stone" ? .035 : .009,
  });
}
