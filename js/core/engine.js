/* Copyright Nafiuw Ebna Nebir */
/* Shared Three.js engine wrapper: WebGLRenderer, OrbitControls, InstancedMesh starfield, and performance modes. */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { loadState } from "./storage.js";

/**
 * Creates an InstancedMesh starfield for high-FPS rendering on laptops and mobile devices.
 */
export function createInstancedStarfield(count = 1200, radius = 90) {
  const geo = new THREE.SphereGeometry(0.11, 6, 6);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const mesh = new THREE.InstancedMesh(geo, mat, count);

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const palette = [0xffffff, 0xbae6fd, 0xfef08a, 0xfdba74, 0xc4b5fd];

  for (let i = 0; i < count; i += 1) {
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const r = radius * (0.55 + Math.random() * 0.45);

    dummy.position.set(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.sin(phi) * Math.sin(theta),
      r * Math.cos(phi)
    );
    const s = 0.5 + Math.random() * 1.4;
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);

    color.setHex(palette[i % palette.length]);
    mesh.setColorAt(i, color);
  }

  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.name = "InstancedStarfield";
  return mesh;
}

/**
 * Initializes a responsive, accessible Three.js stage inside a container element.
 */
export function createStage(container, options = {}) {
  const state = loadState();
  const lowPerf = state.settings.lowPerformance;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(options.background || 0x04070f);

  const width = container.clientWidth || 800;
  const height = container.clientHeight || 480;

  const camera = new THREE.PerspectiveCamera(options.fov || 50, width / height, 0.1, 400);
  const camPos = options.cameraPosition || [0, 2.2, 8.5];
  camera.position.set(camPos[0], camPos[1], camPos[2]);

  const renderer = new THREE.WebGLRenderer({
    antialias: !lowPerf,
    powerPreference: lowPerf ? "low-power" : "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPerf ? 1.0 : 1.75));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.xr.enabled = Boolean(options.enableXR);

  container.innerHTML = "";
  container.appendChild(renderer.domElement);
  renderer.domElement.setAttribute("tabindex", "0");
  renderer.domElement.setAttribute("role", "img");
  renderer.domElement.setAttribute(
    "aria-label",
    options.ariaLabel || "Interactive 3D astronomy simulation. Drag to orbit or use arrow keys to rotate."
  );

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = options.minDistance || 2.2;
  controls.maxDistance = options.maxDistance || 45;

  // Keyboard orbit controls for accessibility
  renderer.domElement.addEventListener("keydown", (event) => {
    const step = 0.14;
    if (event.key === "ArrowLeft") {
      camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), step);
      controls.update();
      event.preventDefault();
    } else if (event.key === "ArrowRight") {
      camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), -step);
      controls.update();
      event.preventDefault();
    } else if (event.key === "ArrowUp") {
      camera.position.y += 0.35;
      controls.update();
      event.preventDefault();
    } else if (event.key === "ArrowDown") {
      camera.position.y -= 0.35;
      controls.update();
      event.preventDefault();
    } else if (event.key === "+" || event.key === "=") {
      camera.position.multiplyScalar(0.92);
      controls.update();
      event.preventDefault();
    } else if (event.key === "-") {
      camera.position.multiplyScalar(1.08);
      controls.update();
      event.preventDefault();
    }
  });

  // Lighting
  const ambient = new THREE.AmbientLight(0xdbeafe, 0.55);
  scene.add(ambient);
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
  keyLight.position.set(8, 10, 8);
  scene.add(keyLight);

  // Starfield using InstancedMesh
  const starCount = lowPerf ? 400 : (options.starCount || 1200);
  const starfield = createInstancedStarfield(starCount, 95);
  scene.add(starfield);

  const onResize = () => {
    if (!container) return;
    const w = container.clientWidth || 800;
    const h = container.clientHeight || 480;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener("resize", onResize);

  const clock = new THREE.Clock();
  let frameCallback = null;

  function start(callback) {
    frameCallback = callback;
    renderer.setAnimationLoop(() => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const currentSettings = loadState().settings;
      const motionScale = currentSettings.reducedMotion ? 0.08 : 1.0;

      if (!renderer.xr.isPresenting) {
        controls.update();
      }
      if (frameCallback) {
        frameCallback(dt * motionScale, clock.elapsedTime, currentSettings);
      }
      renderer.render(scene, camera);
    });
  }

  return {
    scene,
    camera,
    renderer,
    controls,
    starfield,
    start,
    isLowPerf: lowPerf
  };
}
