/* Copyright Nafiuw Ebna Nebir */
/* Lab 3: Solar System Formation Protoplanetary Disk + Units 6-7 Spacetime Curvature & Black Hole Horizon Lab. */

import * as THREE from "three";
import { createStage } from "../core/engine.js";
import { loadModelLazy } from "../core/assets.js";
import { markLabVisited } from "../core/storage.js";
import { initSiteChrome } from "../ui/chrome.js";
import { mountLabQuiz } from "../ui/quizWidget.js";

const G = 6.6743e-11;
const C = 299792458;
const M_SUN = 1.98847e30;

async function init() {
  markLabVisited("disk-gravity");
  await initSiteChrome("../");
  mountLabQuiz("lab-quiz-host", "disk-gravity", "../");

  const container = document.getElementById("scene-canvas");
  const stage = createStage(container, {
    cameraPosition: [0, 6.2, 11.2],
    ariaLabel: "3D Protoplanetary Disk Accretion and Black Hole Spacetime Curvature Simulation."
  });
  const { scene, isLowPerf } = stage;

  // Mode 1: Protoplanetary Disk Accretion (InstancedMesh)
  const diskGroup = new THREE.Group();
  const protostar = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 32, 32),
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.0 })
  );
  diskGroup.add(protostar);

  const particleCount = isLowPerf ? 500 : 1400;
  const dustMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.055, 6, 6),
    new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.7 }),
    particleCount
  );
  const dustParticles = Array.from({ length: particleCount }, () => {
    const r = 1.6 + Math.random() * 5.6;
    const angle = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * (0.65 * (r / 6.0));
    return { r, angle, y, omega: 1.4 / Math.pow(r, 1.5), band: Math.floor(r) };
  });
  diskGroup.add(dustMesh);

  // Accreting protoplanets that grow with the time scrubber
  const planetDefs = [
    { name: "Inner Rocky World", r: 2.3, color: 0x93c5fd, angle: 0.4, maxScale: 0.24 },
    { name: "Terrestrial Orbit", r: 3.4, color: 0x34d399, angle: 2.1, maxScale: 0.30 },
    { name: "Gas Giant Core", r: 5.0, color: 0xfb923c, angle: 4.0, maxScale: 0.52 },
    { name: "Outer Ice Giant", r: 6.4, color: 0x38bdf8, angle: 5.3, maxScale: 0.38 }
  ];
  const planets = planetDefs.map((p) => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(1, 20, 20),
      new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.55 })
    );
    diskGroup.add(m);
    return { ...p, mesh: m };
  });
  scene.add(diskGroup);

  // Mode 2: Black Hole Horizon, Photon Sphere (1.5 Rs), Accretion Ring (.glb), and Spacetime Curvature Well
  const bhGroup = new THREE.Group();
  bhGroup.visible = false;

  const horizonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.0, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0x000000 })
  );
  bhGroup.add(horizonMesh);

  const photonSphereMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.5, 28, 28),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.38 })
  );
  bhGroup.add(photonSphereMesh);

  const accretionGlb = await loadModelLazy("../assets/models/accretion_ring.glb");
  if (accretionGlb) {
    accretionGlb.scale.setScalar(1.35);
    bhGroup.add(accretionGlb);
  } else {
    const fallbackRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.4, 0.22, 12, 48),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.8 })
    );
    fallbackRing.rotation.x = Math.PI / 2;
    bhGroup.add(fallbackRing);
  }

  // 2D Trampoline-style spacetime curvature wireframe grid (explicitly labeled as a 2D visualization aid)
  const gridGeo = new THREE.PlaneGeometry(14, 14, 32, 32);
  gridGeo.rotateX(-Math.PI / 2);
  const posAttr = gridGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i += 1) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const dist = Math.sqrt(x * x + z * z);
    const dip = -3.4 / (dist + 1.0);
    posAttr.setY(i, dip - 0.8);
  }
  gridGeo.computeVertexNormals();
  const spacetimeGrid = new THREE.Mesh(
    gridGeo,
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.28 })
  );
  bhGroup.add(spacetimeGrid);
  scene.add(bhGroup);

  // UI controls
  const modeSelect = document.getElementById("gravity-mode-select");
  const timeSlider = document.getElementById("time-scrubber");
  const bhMassSlider = document.getElementById("bh-mass-slider");
  const diskControls = document.getElementById("disk-controls");
  const bhControls = document.getElementById("bh-controls");

  const timeValEl = document.getElementById("time-scrubber-val");
  const stageValEl = document.getElementById("formation-stage-val");
  const bhMassValEl = document.getElementById("bh-mass-val");
  const rsValEl = document.getElementById("rs-val");
  const photonValEl = document.getElementById("photon-sphere-val");
  const tidalValEl = document.getElementById("tidal-horizon-val");
  const captionEl = document.getElementById("scene-caption");

  let activeMode = "disk";
  let formationProgress = 0.25; // 0 to 1 (0 to 10 million years)
  let massLog10 = 1.0; // 10^1 = 10 solar masses up to 10^6.6 (~4 million solar masses Sgr A*)

  function updateUI() {
    if (activeMode === "disk") {
      diskGroup.visible = true;
      bhGroup.visible = false;
      diskControls.hidden = false;
      bhControls.hidden = true;

      const myr = (formationProgress * 10).toFixed(1);
      timeValEl.textContent = `${myr} Myr`;
      if (formationProgress < 0.25) {
        stageValEl.textContent = "Early Collapsing Nebula";
      } else if (formationProgress < 0.65) {
        stageValEl.textContent = "Planetesimal Accretion";
      } else {
        stageValEl.textContent = "Cleared Planetary Orbits";
      }
      captionEl.textContent =
        "Protoplanetary Disk (Simplified Visualization Aid): Particle orbital speeds follow Keplerian scaling (faster closer to the protostar), while particle sizes and timescales are compressed for interactive clarity.";
    } else {
      diskGroup.visible = false;
      bhGroup.visible = true;
      diskControls.hidden = true;
      bhControls.hidden = false;

      const solarMasses = Math.pow(10, massLog10);
      const massKg = solarMasses * M_SUN;
      const rsMeters = (2 * G * massKg) / (C * C);
      const rsKm = rsMeters / 1000;
      const photonKm = 1.5 * rsKm;
      // Horizon tidal acceleration across L = 2 m: Delta a_h = L * c^6 / (4 * G^2 * M^2)
      const deltaA = (2 * Math.pow(C, 6)) / (4 * G * G * massKg * massKg);

      bhMassValEl.textContent =
        solarMasses < 1000 ? `${solarMasses.toFixed(0)} M_sun` : `${(solarMasses / 1e6).toFixed(2)} million M_sun`;
      rsValEl.textContent = rsKm > 1e5 ? `${(rsKm / 1e6).toFixed(2)} million km` : `${rsKm.toFixed(2)} km`;
      photonValEl.textContent =
        photonKm > 1e5 ? `${(photonKm / 1e6).toFixed(2)} million km` : `${photonKm.toFixed(2)} km`;
      tidalValEl.textContent = `${deltaA.toExponential(2)} m/s^2`;

      const visualScale = 0.7 + (massLog10 - 1) * 0.14;
      horizonMesh.scale.setScalar(visualScale);
      photonSphereMesh.scale.setScalar(visualScale);

      captionEl.textContent =
        "Black Hole and Spacetime Curvature (Units 6 and 7): Rs = 2GM/c^2, photon sphere = 1.5 Rs, and horizon tidal acceleration scales as 1/M^2. Note: the 2D warped wireframe grid is a visualization aid, not literal 4D spacetime.";
    }
  }

  modeSelect.addEventListener("change", () => {
    activeMode = modeSelect.value;
    updateUI();
  });
  timeSlider.addEventListener("input", () => {
    formationProgress = Number(timeSlider.value);
    updateUI();
  });
  bhMassSlider.addEventListener("input", () => {
    massLog10 = Number(bhMassSlider.value);
    updateUI();
  });

  updateUI();

  const dummy = new THREE.Object3D();
  stage.start((dt) => {
    if (activeMode === "disk") {
      protostar.rotation.y += dt * 0.4;
      for (let i = 0; i < particleCount; i += 1) {
        const p = dustParticles[i];
        p.angle += dt * p.omega * 0.9;
        // Flattening and gap clearing as formationProgress increases
        const yFlat = p.y * (1.0 - formationProgress * 0.75);
        const visibleScale = Math.max(0.15, 1.0 - formationProgress * 0.65);
        dummy.position.set(Math.cos(p.angle) * p.r, yFlat, Math.sin(p.angle) * p.r);
        dummy.scale.setScalar(visibleScale);
        dummy.updateMatrix();
        dustMesh.setMatrixAt(i, dummy.matrix);
      }
      dustMesh.instanceMatrix.needsUpdate = true;

      planets.forEach((pl) => {
        pl.angle += (dt * 1.1) / Math.pow(pl.r, 1.5);
        pl.mesh.position.set(Math.cos(pl.angle) * pl.r, 0, Math.sin(pl.angle) * pl.r);
        const s = 0.04 + pl.maxScale * formationProgress;
        pl.mesh.scale.setScalar(s);
      });
    } else {
      photonSphereMesh.rotation.y += dt * 0.25;
      if (accretionGlb) accretionGlb.rotation.y += dt * 0.55;
    }
  });
}

init();
