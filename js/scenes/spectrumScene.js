/* Copyright Nafiuw Ebna Nebir */
/* Lab 1: Electromagnetic Spectrum Explorer, Relativistic Doppler Shift, and Unit 8 Multi-Messenger Visualizer. */

import * as THREE from "three";
import { createStage } from "../core/engine.js";
import { loadModelLazy } from "../core/assets.js";
import { markLabVisited } from "../core/storage.js";
import { initSiteChrome } from "../ui/chrome.js";
import { mountLabQuiz } from "../ui/quizWidget.js";

const EM_BANDS = [
  {
    name: "Radio Waves",
    wavelength: "> 10^-1 m",
    freq: "< 3 x 10^9 Hz",
    colorHex: 0xef4444,
    waveFreq: 0.7,
    amplitude: 1.5,
    speed: 1.1,
    science: "Reveals cold hydrogen gas clouds, pulsars, and galactic structure that dust hides in visible light."
  },
  {
    name: "Infrared",
    wavelength: "~10^-4 m",
    freq: "~3 x 10^12 Hz",
    colorHex: 0xf97316,
    waveFreq: 1.4,
    amplitude: 1.2,
    speed: 1.6,
    science: "Pierces dense interstellar dust clouds to reveal star-forming nurseries and cool planets."
  },
  {
    name: "Visible Light",
    wavelength: "~5 x 10^-7 m",
    freq: "~6 x 10^14 Hz",
    colorHex: 0x22c55e,
    waveFreq: 2.3,
    amplitude: 0.95,
    speed: 2.2,
    science: "The narrow optical window human eyes detect; shows stellar photospheres and galaxy morphology."
  },
  {
    name: "Ultraviolet",
    wavelength: "~10^-8 m",
    freq: "~3 x 10^16 Hz",
    colorHex: 0x3b82f6,
    waveFreq: 3.4,
    amplitude: 0.75,
    speed: 2.9,
    science: "Traces hot, young O and B stars and energetic stellar accretion regions."
  },
  {
    name: "X-Rays",
    wavelength: "~10^-10 m",
    freq: "~3 x 10^18 Hz",
    colorHex: 0x8b5cf6,
    waveFreq: 4.8,
    amplitude: 0.55,
    speed: 3.7,
    science: "Emitted by superheated plasma in black hole accretion disks and hot intracluster gas (Bullet Cluster)."
  },
  {
    name: "Gamma Rays",
    wavelength: "< 10^-12 m",
    freq: "> 3 x 10^20 Hz",
    colorHex: 0xec4899,
    waveFreq: 6.4,
    amplitude: 0.4,
    speed: 4.8,
    science: "Highest-energy electromagnetic messenger, launched by Wolf-Rayet collapsars (Long GRBs) and neutron-star mergers (Short GRBs / Kilonovae)."
  }
];

async function init() {
  markLabVisited("spectrum");
  await initSiteChrome("../");
  mountLabQuiz("lab-quiz-host", "spectrum", "../");

  const container = document.getElementById("scene-canvas");
  const stage = createStage(container, {
    cameraPosition: [0, 3.2, 10.5],
    ariaLabel: "3D Electromagnetic Spectrum and Doppler Shift simulation. Use controls to change wavelength band and source velocity."
  });
  const { scene, isLowPerf } = stage;

  // Instanced wave nodes showing electric-field oscillation across the spectrum
  const nodeCount = isLowPerf ? 60 : 120;
  const waveMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.11, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x38bdf8, emissiveIntensity: 0.65 }),
    nodeCount
  );
  scene.add(waveMesh);

  // Moving galaxy/star emitter for Doppler Effect demonstration
  const emitterGroup = new THREE.Group();
  emitterGroup.position.set(-4.2, 0.2, 0);
  const starCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 24, 24),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
  );
  emitterGroup.add(starCore);
  scene.add(emitterGroup);

  // Lazy-load the optimized GLB observatory probe on the observer side
  const observerGroup = new THREE.Group();
  observerGroup.position.set(4.5, 0.2, 0);
  const probeModel = await loadModelLazy("../assets/models/observatory_probe.glb");
  if (probeModel) {
    probeModel.scale.setScalar(0.85);
    probeModel.rotation.y = -Math.PI / 2;
    observerGroup.add(probeModel);
  } else {
    const fallback = new THREE.Mesh(
      new THREE.ConeGeometry(0.4, 1.1, 12),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8 })
    );
    fallback.rotation.z = Math.PI / 2;
    observerGroup.add(fallback);
  }
  scene.add(observerGroup);

  // Unit 8 Multi-Messenger overlay group (Gravitational Wave rings + Neutrino straight ray + Deflected Cosmic Ray)
  const messengerGroup = new THREE.Group();
  const gwRings = [];
  for (let i = 0; i < 4; i += 1) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.2 + i * 1.1, 0.025, 8, 48),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(-4.2, -1.2, 0);
    messengerGroup.add(ring);
    gwRings.push(ring);
  }

  // Straight neutrino path
  const neutrinoLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-4.2, 0.8, 0),
      new THREE.Vector3(4.5, 0.8, 0)
    ]),
    new THREE.LineBasicMaterial({ color: 0xe2e8f0 })
  );
  messengerGroup.add(neutrinoLine);

  // Curved cosmic ray path deflected by galactic magnetic field
  const crCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.2, -0.5, 0),
    new THREE.Vector3(-1.5, -1.5, 1.4),
    new THREE.Vector3(1.5, 0.6, -1.2),
    new THREE.Vector3(4.5, -0.4, 0)
  ]);
  const cosmicRayLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(crCurve.getPoints(48)),
    new THREE.LineBasicMaterial({ color: 0xf59e0b })
  );
  messengerGroup.add(cosmicRayLine);
  messengerGroup.visible = false;
  scene.add(messengerGroup);

  // UI elements
  const bandSlider = document.getElementById("em-band-slider");
  const velocitySlider = document.getElementById("doppler-slider");
  const messengerToggle = document.getElementById("toggle-messengers");

  const bandNameEl = document.getElementById("band-name-val");
  const wavelengthEl = document.getElementById("wavelength-val");
  const freqEl = document.getElementById("freq-val");
  const dopplerValEl = document.getElementById("doppler-val");
  const shiftStatusEl = document.getElementById("shift-status-val");
  const gammaValEl = document.getElementById("gamma-val");
  const captionEl = document.getElementById("scene-caption");

  let bandIndex = 2;
  let beta = 0; // v/c (-0.6 approaching to +0.6 receding)

  function updateReadouts() {
    const band = EM_BANDS[bandIndex];
    const gamma = 1 / Math.sqrt(1 - beta * beta);
    // Relativistic Doppler wavelength ratio lambda_obs / lambda_emit = sqrt((1 + beta) / (1 - beta))
    const ratio = Math.sqrt((1 + beta) / (1 - beta));

    bandNameEl.textContent = band.name;
    wavelengthEl.textContent = band.wavelength;
    freqEl.textContent = band.freq;
    dopplerValEl.textContent = `${beta >= 0 ? "+" : ""}${beta.toFixed(2)}c`;
    gammaValEl.textContent = gamma.toFixed(3);

    if (beta > 0.02) {
      shiftStatusEl.textContent = `Redshift (${ratio.toFixed(2)}x wavelength)`;
    } else if (beta < -0.02) {
      shiftStatusEl.textContent = `Blueshift (${ratio.toFixed(2)}x wavelength)`;
    } else {
      shiftStatusEl.textContent = "Rest frame (1.00x wavelength)";
    }

    captionEl.textContent = `${band.name} (${band.wavelength}): ${band.science} Relativistic Doppler factor = ${ratio.toFixed(2)}x while light speed in vacuum remains fixed at c = 299,792,458 m/s.`;

    // Tint emitter based on Doppler velocity
    const baseColor = new THREE.Color(band.colorHex);
    if (beta > 0.03) {
      baseColor.lerp(new THREE.Color(0xef4444), Math.min(beta * 1.1, 0.75));
    } else if (beta < -0.03) {
      baseColor.lerp(new THREE.Color(0x38bdf8), Math.min(Math.abs(beta) * 1.1, 0.75));
    }
    starCore.material.color.copy(baseColor);
    starCore.material.emissive.copy(baseColor);
    waveMesh.material.emissive.copy(baseColor);
  }

  bandSlider.addEventListener("input", () => {
    bandIndex = Number(bandSlider.value);
    updateReadouts();
  });

  velocitySlider.addEventListener("input", () => {
    beta = Number(velocitySlider.value);
    updateReadouts();
  });

  messengerToggle.addEventListener("click", () => {
    const next = !messengerGroup.visible;
    messengerGroup.visible = next;
    messengerToggle.setAttribute("aria-pressed", String(next));
  });

  updateReadouts();

  const dummy = new THREE.Object3D();
  let phase = 0;

  stage.start((dt) => {
    const band = EM_BANDS[bandIndex];
    const ratio = Math.sqrt((1 + beta) / (1 - beta));
    const effectiveFreq = band.waveFreq / ratio;
    phase += dt * band.speed * 2.2;

    // Gentle oscillation of emitter position to indicate receding/approaching motion
    emitterGroup.position.x = -4.2 - beta * 1.4;
    starCore.rotation.y += dt * 0.6;

    for (let i = 0; i < nodeCount; i += 1) {
      const t = i / (nodeCount - 1);
      const x = THREE.MathUtils.lerp(emitterGroup.position.x + 0.7, observerGroup.position.x - 0.7, t);
      const y = Math.sin(t * effectiveFreq * Math.PI * 2 - phase) * band.amplitude;
      const z = Math.cos(t * effectiveFreq * Math.PI * 2 - phase) * (band.amplitude * 0.28);
      dummy.position.set(x, y + 0.2, z);
      dummy.scale.setScalar(0.85 + 0.25 * Math.sin(phase + i * 0.2));
      dummy.updateMatrix();
      waveMesh.setMatrixAt(i, dummy.matrix);
    }
    waveMesh.instanceMatrix.needsUpdate = true;

    if (messengerGroup.visible) {
      gwRings.forEach((ring, idx) => {
        const s = 0.6 + ((phase * 0.35 + idx * 0.45) % 2.4);
        ring.scale.set(s, s, 1);
        ring.material.opacity = Math.max(0.05, 0.55 - s * 0.2);
      });
    }
  });
}

init();
