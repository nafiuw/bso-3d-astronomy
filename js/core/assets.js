/* Copyright Nafiuw Ebna Nebir */
/* Lazy asset loader with GLTFLoader, DRACOLoader, TextureLoader, and safe procedural fallbacks. */

import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";

const textureCache = new Map();
const modelCache = new Map();

let gltfLoaderInstance = null;

function getGltfLoader() {
  if (!gltfLoaderInstance) {
    gltfLoaderInstance = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("https://unpkg.com/three@0.169.0/examples/jsm/libs/draco/");
    gltfLoaderInstance.setDRACOLoader(dracoLoader);
  }
  return gltfLoaderInstance;
}

/**
 * Lazily loads a texture using a relative path and caches it.
 */
export function loadTextureLazy(relativePath) {
  if (textureCache.has(relativePath)) {
    return textureCache.get(relativePath);
  }
  const loader = new THREE.TextureLoader();
  const promise = new Promise((resolve) => {
    loader.load(
      relativePath,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        resolve(tex);
      },
      undefined,
      (err) => {
        console.warn("Texture fallback triggered for:", relativePath, err);
        resolve(null);
      }
    );
  });
  textureCache.set(relativePath, promise);
  return promise;
}

/**
 * Lazily loads an optimized glTF/GLB model with Draco support.
 * Returns a cloned scene group or null if unavailable so the caller can use a procedural fallback.
 */
export async function loadModelLazy(relativePath) {
  if (modelCache.has(relativePath)) {
    const cached = await modelCache.get(relativePath);
    return cached ? cached.clone(true) : null;
  }
  const loader = getGltfLoader();
  const promise = new Promise((resolve) => {
    loader.load(
      relativePath,
      (gltf) => resolve(gltf.scene),
      undefined,
      (err) => {
        console.warn("GLB model fallback triggered for:", relativePath, err);
        resolve(null);
      }
    );
  });
  modelCache.set(relativePath, promise);
  const root = await promise;
  return root ? root.clone(true) : null;
}

/**
 * Fetches JSON data using a relative path.
 */
export async function loadJson(relativePath) {
  const res = await fetch(relativePath);
  if (!res.ok) {
    throw new Error(`Failed to load ${relativePath}: HTTP ${res.status}`);
  }
  return res.json();
}
