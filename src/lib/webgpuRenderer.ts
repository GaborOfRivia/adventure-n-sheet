import { WebGPURenderer } from "three/webgpu";

/** Separate renderer for node-material scenes. Legacy GLSL scenes stay on WebGLRenderer. */
export async function createWebGpuRenderer(canvas: HTMLCanvasElement, forceWebGL = false) {
  const renderer = new WebGPURenderer({ canvas, antialias: true, forceWebGL });
  try {
    await renderer.init();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    return renderer;
  } catch (error) {
    renderer.dispose();
    throw error;
  }
}
