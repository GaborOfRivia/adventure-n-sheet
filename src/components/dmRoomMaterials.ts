import * as THREE from "three";

/** Repeatable original surface detail and locally bundled material assets. */
export function roomRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

type Surface = "wood" | "stone" | "obsidian" | "cloth";
const surfaces = ["wood", "stone", "obsidian", "cloth", "books"] as const;
const textureAssets = new Map<Surface | "books", THREE.Texture>();
let pending: Promise<void> | undefined;

/** Shared source images are loaded once, while each material owns its own texture clone.
 * A failed asset never blocks the room: the procedural texture is always available. */
export function loadRoomSurfaceAssets(): Promise<void> {
  if (typeof document === "undefined") return Promise.resolve();
  if (!pending) {
    const loader = new THREE.TextureLoader();
    pending = Promise.all(surfaces.map(async kind => {
      try {
        const texture = await loader.loadAsync("/assets/dm-room/" + kind + ".webp");
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.anisotropy = 4;
        textureAssets.set(kind, texture);
      } catch { /* use procedural detail for this material */ }
    })).then(() => undefined);
  }
  return Promise.race([pending, new Promise<void>(resolve => setTimeout(resolve, 3500))]);
}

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

export function roomSurface(kind: Surface, tint: number, repeatX = 1, repeatY = 1, useAsset = true) {
  const source = useAsset ? textureAssets.get(kind) : undefined;
  const map = source ? source.clone() : surfaceTexture(kind, tint);
  map.repeat.set(repeatX, repeatY);
  map.needsUpdate = true;
  return new THREE.MeshStandardMaterial({
    map, color: source ? new THREE.Color(tint).lerp(new THREE.Color(0xffffff), .72) : 0xffffff,
    roughness: kind === "obsidian" ? .30 : kind === "wood" ? .76 : .89,
    metalness: kind === "obsidian" ? .18 : 0,
    bumpMap: map, bumpScale: kind === "stone" ? .065 : kind === "wood" ? .022 : .015,
  });
}

/** Individually textured 3D book spines from the original leather atlas. */
export function roomBookSpine(index: number) {
  const source = textureAssets.get("books");
  if (!source) return null;
  // Exact column edges of the top row of the square atlas; a small inset avoids
  // sampling adjacent books at the edge. Variation comes from real geometry.
  const edges = [0,93,166,245,315,366,467,538,624,689,770,845,914,1014,1064,1136,1197,1254];
  const book = Math.abs(index) % (edges.length - 1);
  const x = edges[book]! + 2, width = edges[book + 1]! - x - 2;
  const map = source.clone();
  map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
  map.repeat.set(width / 1254, .988);
  map.offset.set(x / 1254, .006);
  map.needsUpdate = true;
  return new THREE.MeshStandardMaterial({map, roughness: .88, bumpMap: map, bumpScale:.012});
}
