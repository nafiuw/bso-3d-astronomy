/* Copyright Nafiuw Ebna Nebir */
/* Lab 4: WebXR-Ready Earth as a Planet with Crust, Atmosphere/Ozone, Climate, Relativistic GPS Clocks, and Cosmic-Ray Muons. */

import * as THREE from "three";
import { createStage } from "../core/engine.js";
import { loadModelLazy, loadTextureLazy } from "../core/assets.js";
import { setupWebXR } from "../core/webxr.js";
import { markLabVisited } from "../core/storage.js";
import { initSiteChrome } from "../ui/chrome.js";
import { mountLabQuiz } from "../ui/quizWidget.js";

async function init() {
  markLabVisited("earth-vr");
  await initSiteChrome("../");
  mountLabQuiz("lab-quiz-host", "earth-vr", "../");

  const container = document.getElementById("scene-canvas");
  const stage = createStage(container, {
    cameraPosition: [0, 1.4, 5.4],
    enableXR: true,
    ariaLabel: "WebXR-ready 3D Earth with toggleable crust, atmosphere, climate thermal layer, GPS relativistic orbit, and cosmic-ray air showers."
  });
  const { scene, isLowPerf } = stage;

  const earthSystem = new THREE.Group();
  earthSystem.position.set(0, 0.2, 0);
  scene.add(earthSystem);

  // Lazy-load procedural compressed textures
  const [surfaceTex, climateTex, cloudTex] = await Promise.all([
    loadTextureLazy("../assets/textures/earth_surface.jpg"),
    loadTextureLazy("../assets/textures/earth_climate.jpg"),
    loadTextureLazy("../assets/textures/earth_clouds.png")
  ]);

  // 1. Crust / Surface Layer
  const earthMat = new THREE.MeshStandardMaterial({
    map: surfaceTex || null,
    color: surfaceTex ? 0xffffff : 0x1d4ed8,
    roughness: 0.72,
    metalness: 0.08
  });
  const earthMesh = new THREE.Mesh(new THREE.SphereGeometry(1.5, 40, 40), earthMat);
  earthMesh.name = "EarthCrust";
  earthSystem.add(earthMesh);

  // 2. Climate / Thermal Visualization Layer
  const climateMat = new THREE.MeshBasicMaterial({
    map: climateTex || null,
    color: climateTex ? 0xffffff : 0xf59e0b,
    transparent: true,
    opacity: 0.68
  });
  const climateMesh = new THREE.Mesh(new THREE.SphereGeometry(1.52, 36, 36), climateMat);
  climateMesh.visible = false;
  earthSystem.add(climateMesh);

  // 3. Atmosphere & Ozone Shield Layer (clouds + protective halo)
  const atmosphereGroup = new THREE.Group();
  const cloudMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.55, 36, 36),
    new THREE.MeshStandardMaterial({
      map: cloudTex || null,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    })
  );
  const ozoneHalo = new THREE.Mesh(
    new THREE.SphereGeometry(1.66, 32, 32),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.16,
      side: THREE.BackSide
    })
  );
  atmosphereGroup.add(cloudMesh, ozoneHalo);
  earthSystem.add(atmosphereGroup);

  // 4. Relativistic Orbit Layer (Unit 6: Clock A 200 km, GPS 20,200 km, Clock B 35,786 km GEO)
  const orbitGroup = new THREE.Group();
  const gpsOrbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.012, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.75 })
  );
  gpsOrbitRing.rotation.x = Math.PI / 2.6;
  orbitGroup.add(gpsOrbitRing);

  const satHolder = new THREE.Group();
  const gpsGlb = await loadModelLazy("../assets/models/satellite_gps.glb");
  if (gpsGlb) {
    gpsGlb.scale.setScalar(0.32);
    satHolder.add(gpsGlb);
  } else {
    satHolder.add(
      new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.12, 0.12),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b })
      )
    );
  }
  orbitGroup.add(satHolder);
  earthSystem.add(orbitGroup);

  // 5. Cosmic-Ray Extensive Air Shower & Muons Layer (Units 5 & 8)
  const showerCount = isLowPerf ? 36 : 90;
  const muonMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.032, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0xa78bfa }),
    showerCount
  );
  const showerData = Array.from({ length: showerCount }, () => ({
    progress: Math.random(),
    spreadX: (Math.random() - 0.5) * 0.55,
    spreadZ: (Math.random() - 0.5) * 0.55
  }));
  muonMesh.visible = false;
  earthSystem.add(muonMesh);

  // Wire up UI toggles
  const crustBtn = document.getElementById("toggle-crust");
  const atmoBtn = document.getElementById("toggle-atmosphere");
  const climateBtn = document.getElementById("toggle-climate");
  const gpsBtn = document.getElementById("toggle-gps");
  const muonBtn = document.getElementById("toggle-muons");
  const captionEl = document.getElementById("scene-caption");

  function syncCaption() {
    const active = [];
    if (earthMesh.visible) active.push("Crust and Oceans");
    if (atmosphereGroup.visible) active.push("Atmosphere and Ozone Shield");
    if (climateMesh.visible) active.push("Thermal Climate Map (Visualization Aid)");
    if (orbitGroup.visible) active.push("GPS Relativistic Orbit (+45.7 us GR, -7.2 us SR = +38 us/day net)");
    if (muonMesh.visible) active.push("15 km Cosmic-Ray Muon Air Shower (gamma approx 10 at 0.995c)");
    captionEl.textContent = `Active Earth Layers: ${active.join(", ") || "None"}. Drag, use arrow keys, or enter WebXR VR to inspect.`;
  }

  function bindLayerToggle(btn, target) {
    btn.setAttribute("aria-pressed", String(target.visible));
    btn.addEventListener("click", () => {
      target.visible = !target.visible;
      btn.setAttribute("aria-pressed", String(target.visible));
      syncCaption();
    });
  }

  bindLayerToggle(crustBtn, earthMesh);
  bindLayerToggle(atmoBtn, atmosphereGroup);
  bindLayerToggle(climateBtn, climateMesh);
  bindLayerToggle(gpsBtn, orbitGroup);
  bindLayerToggle(muonBtn, muonMesh);

  // Setup WebXR with Enter VR button, controller rays, seated/room-scale modes, and fallback banner
  await setupWebXR(stage, {
    buttonEl: document.getElementById("enter-vr-btn"),
    statusEl: document.getElementById("vr-status-banner"),
    modeSelectEl: document.getElementById("vr-mode-select"),
    onInspectTarget: () => {
      climateMesh.visible = !climateMesh.visible;
      climateBtn.setAttribute("aria-pressed", String(climateMesh.visible));
      syncCaption();
    }
  });

  syncCaption();

  let satAngle = 0;
  const dummy = new THREE.Object3D();

  stage.start((dt) => {
    earthMesh.rotation.y += dt * 0.14;
    climateMesh.rotation.y += dt * 0.14;
    cloudMesh.rotation.y += dt * 0.18;

    satAngle += dt * 0.55;
    satHolder.position.set(
      Math.cos(satAngle) * 2.55,
      Math.sin(satAngle) * 2.55 * Math.cos(Math.PI / 2.6),
      Math.sin(satAngle) * 2.55 * Math.sin(Math.PI / 2.6)
    );
    satHolder.lookAt(0, 0, 0);

    if (muonMesh.visible) {
      for (let i = 0; i < showerCount; i += 1) {
        const s = showerData[i];
        s.progress = (s.progress + dt * 0.65) % 1.0;
        const y = THREE.MathUtils.lerp(2.65, 1.52, s.progress);
        const cone = s.progress;
        dummy.position.set(s.spreadX * cone, y, s.spreadZ * cone);
        dummy.scale.setScalar(1.0);
        dummy.updateMatrix();
        muonMesh.setMatrixAt(i, dummy.matrix);
      }
      muonMesh.instanceMatrix.needsUpdate = true;
    }
  });
}

init();
