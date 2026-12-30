import {it,expect} from "vitest";
import * as T from "three";
import {carvedSurface,lightRig} from "./carvedMini";
import {DEFAULT_ROOM_THEME} from "./roomThemes";

it("carves nested and multi-material meshes without editing their source",()=>{
  const root=new T.Group(),group=new T.Group(),geometry=new T.BoxGeometry();
  const texture=new T.Texture();
  const colors=new Float32Array(geometry.getAttribute("position").count*3);
  colors.forEach((_,i)=>{colors[i]=(i%7)/6;});
  geometry.setAttribute("color",new T.BufferAttribute(colors,3));
  const expanded=geometry.toNonIndexed();
  const metal=new T.MeshStandardMaterial({metalness:1,roughness:.1,map:texture,vertexColors:true});
  const first=new T.Mesh(geometry,metal),other=new T.Mesh(geometry,[metal,new T.MeshBasicMaterial()]);
  root.add(group,first);group.add(other);
  const surface=carvedSurface(root);
  surface.apply(true);
  for(const material of [first.material,...other.material]){
    expect(material).toMatchObject({flatShading:true,metalness:0,roughness:.94});
  }
  expect(first.geometry.index).toBeNull();
  expect(first.material.map).toBe(texture);
  // The face normals remain faceted, while the actual paint coordinates and
  // vertex colours remain identical to those from the original mesh.
  for(const name of ["uv","color"]){
    const attr=first.geometry.getAttribute(name);
    expect(Array.from(attr.array)).toEqual(Array.from(expanded.getAttribute(name).array));
  }
  expect(first.geometry).not.toBe(geometry);
  expect(first.material.vertexColors).toBe(true);
  surface.apply(false);
  expect(first.material).toBe(metal);
  expect(first.geometry).toBe(geometry);
  expect(metal.metalness).toBe(1);
  surface.dispose();
  expanded.dispose();
});
it("uses the room key and drops the rim light in low mode",()=>{
  const key=new T.DirectionalLight(),rim=new T.DirectionalLight(),light=DEFAULT_ROOM_THEME.light.main;
  for(const low of [true,false]){
    lightRig(key,rim,{low,light});
    expect(key.position.toArray()).toEqual(light.direction);
    expect(key.color.getHex()).toBe(new T.Color(light.color).getHex());
    expect(rim.visible).toBe(!low);
  }
  lightRig(key,rim);
  expect(key.intensity).toBe(2.4);
});