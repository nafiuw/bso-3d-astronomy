/* Copyright Nafiuw Ebna Nebir */
/* Lab 2: Stellar Spectroscopy Lab with real-time absorption/emission lines and Unit 5 Relativistic Light telemetry. */

import * as THREE from "three";
import { createStage } from "../core/engine.js";
import { markLabVisited } from "../core/storage.js";
import { initSiteChrome } from "../ui/chrome.js";
import { mountLabQuiz } from "../ui/quizWidget.js";

const ELEMENT_LINES = {
  hydrogen: {
    name: "Hydrogen (Balmer Series)",
    lines: [
      { nm: 410.2, label: "H-delta 410 nm" },
      { nm: 434.0, label: "H-gamma 434 nm" },
      { nm: 486.1, label: "H-beta 486 nm" },
      { nm: 656.3, label: "H-alpha 656 nm" }
    ],
    note: "Hydrogen dominates stars and interstellar gas; Balmer absorption lines peak in A-type stars around 9,500 K."
  },
  helium: {
    name: "Helium (He I)",
    lines: [
      { nm: 447.1, label: "He I 447 nm" },
      { nm: 501.6, label: "He I 502 nm" },
      { nm: 587.6, label: "He D3 588 nm" },
      { nm: 667.8, label: "He I 668 nm" }
    ],
    note: "Helium lines appear strongly in very hot O and B stars and Wolf-Rayet stars that have shed outer hydrogen."
  },
  sodium: {
    name: "Sodium (Na I Doublet)",
    lines: [
      { nm: 589.0, label: "Na D2 589.0 nm" },
      { nm: 589.6, label: "Na D1 589.6 nm" }
    ],
    note: "The famous yellow Sodium D doublet is prominent in cooler Sun-like G and K stars and exoplanet transmission spectra."
  },
  calcium: {
    name: "Ionized Calcium (Ca II H & K)",
    lines: [
      { nm: 393.4, label: "Ca II K 393 nm" },
      { nm: 396.8, label: "Ca II H 397 nm" },
      { nm: 422.7, label: "Ca I 423 nm" }
    ],
    note: "Strong violet absorption lines used to classify G, K, and M stars and probe interstellar gas."
  }
};

function temperatureToColor(tempK) {
  if (tempK < 3800) return new THREE.Color(0xff6b4a);
  if (tempK < 5200) return new THREE.Color(0xffb454);
  if (tempK < 6500) return new THREE.Color(0xfff4d6);
  if (tempK < 9500) return new THREE.Color(0xdbeafe);
  return new THREE.Color(0x7dd3fc);
}

function wavelengthToRgb(nm) {
  let r = 0;
  let g = 0;
  let b = 0;
  if (nm >= 380 && nm < 440) {
    r = -(nm - 440) / 60;
    b = 1;
  } else if (nm >= 440 && nm < 490) {
    g = (nm - 440) / 50;
    b = 1;
  } else if (nm >= 490 && nm < 510) {
    g = 1;
    b = -(nm - 510) / 20;
  } else if (nm >= 510 && nm < 580) {
    r = (nm - 510) / 70;
    g = 1;
  } else if (nm >= 580 && nm < 645) {
    r = 1;
    g = -(nm - 645) / 65;
  } else if (nm >= 645 && nm <= 740) {
    r = 1;
  }
  return `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
}

async function init() {
  markLabVisited("spectroscopy");
  await initSiteChrome("../");
  mountLabQuiz("lab-quiz-host", "spectroscopy", "../");

  const container = document.getElementById("scene-canvas");
  const stage = createStage(container, {
    cameraPosition: [0, 1.4, 6.2],
    ariaLabel: "Interactive 3D simulated star with real-time stellar spectroscope below."
  });
  const { scene, isLowPerf } = stage;

  // Simulated star photosphere + translucent corona
  const starGeo = new THREE.SphereGeometry(1.75, 40, 40);
  const starMat = new THREE.MeshStandardMaterial({
    color: 0xfff4d6,
    emissive: 0xffc864,
    emissiveIntensity: 0.95,
    roughness: 0.4
  });
  const starMesh = new THREE.Mesh(starGeo, starMat);
  scene.add(starMesh);

  const coronaMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 32, 32),
    new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.18,
      side: THREE.BackSide
    })
  );
  scene.add(coronaMesh);

  // InstancedMesh photon stream emitted from star toward spectroscope
  const photonCount = isLowPerf ? 50 : 120;
  const photonMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.05, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
    photonCount
  );
  const photonOffsets = Array.from({ length: photonCount }, () => ({
    angle: Math.random() * Math.PI * 2,
    y: (Math.random() - 0.5) * 2.2,
    r: 2.0 + Math.random() * 4.5,
    speed: 0.9 + Math.random() * 1.1
  }));
  scene.add(photonMesh);

  // Controls
  const tempSlider = document.getElementById("temp-slider");
  const elementSelect = document.getElementById("element-select");
  const modeSelect = document.getElementById("spectrum-mode-select");
  const relSpeedSlider = document.getElementById("rel-speed-slider");

  const tempValEl = document.getElementById("temp-val");
  const peakLambdaEl = document.getElementById("peak-lambda-val");
  const relSpeedValEl = document.getElementById("rel-speed-val");
  const gammaReadoutEl = document.getElementById("spec-gamma-val");
  const lineListEl = document.getElementById("reference-lines-list");
  const captionEl = document.getElementById("scene-caption");
  const specCanvas = document.getElementById("spectroscope-canvas");
  const ctx = specCanvas.getContext("2d");

  let tempK = 5800;
  let elementKey = "hydrogen";
  let mode = "absorption";
  let beta = 0;

  function drawSpectroscope() {
    const w = specCanvas.width;
    const h = specCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Background continuum for absorption mode, dark for emission mode
    if (mode === "absorption") {
      for (let x = 0; x < w; x += 1) {
        const nm = 380 + (x / w) * 340;
        ctx.fillStyle = wavelengthToRgb(nm);
        ctx.fillRect(x, 18, 1, h - 42);
      }
    } else {
      ctx.fillStyle = "#04070f";
      ctx.fillRect(0, 18, w, h - 42);
    }

    const elem = ELEMENT_LINES[elementKey];
    const dopplerFactor = Math.sqrt((1 + beta) / (1 - beta));

    elem.lines.forEach((line) => {
      const shiftedNm = line.nm * dopplerFactor;
      if (shiftedNm >= 380 && shiftedNm <= 720) {
        const x = ((shiftedNm - 380) / 340) * w;
        ctx.fillStyle = mode === "absorption" ? "#05070c" : wavelengthToRgb(shiftedNm);
        ctx.fillRect(x - 2, 18, 4, h - 42);

        ctx.fillStyle = "#f8fafc";
        ctx.font = "11px monospace";
        ctx.textAlign = "center";
        ctx.fillText(`${shiftedNm.toFixed(0)}nm`, x, 13);
      }
    });

    // Scale axis
    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px monospace";
    ctx.textAlign = "left";
    ctx.fillText("380 nm (Violet)", 6, h - 6);
    ctx.textAlign = "center";
    ctx.fillText("550 nm (Green)", w / 2, h - 6);
    ctx.textAlign = "right";
    ctx.fillText("720 nm (Red)", w - 6, h - 6);
  }

  function updateLab() {
    const elem = ELEMENT_LINES[elementKey];
    const peakNm = Math.round(2897772 / tempK);
    const gamma = 1 / Math.sqrt(1 - beta * beta);
    const dopplerFactor = Math.sqrt((1 + beta) / (1 - beta));

    const c = temperatureToColor(tempK);
    starMat.color.copy(c);
    starMat.emissive.copy(c);
    coronaMesh.material.color.copy(c);

    tempValEl.textContent = `${tempK.toLocaleString()} K`;
    peakLambdaEl.textContent = `${peakNm} nm`;
    relSpeedValEl.textContent = `${beta >= 0 ? "+" : ""}${beta.toFixed(2)}c`;
    gammaReadoutEl.textContent = gamma.toFixed(3);

    lineListEl.innerHTML = elem.lines
      .map((l) => `<li><strong>${l.label}</strong> (shifted: ${(l.nm * dopplerFactor).toFixed(1)} nm)</li>`)
      .join("");

    captionEl.textContent = `${elem.name} in ${mode} mode at ${tempK} K (Wien peak approx ${peakNm} nm). ${elem.note} At v = ${beta.toFixed(2)}c, Lorentz factor gamma = ${gamma.toFixed(3)} while vacuum light speed remains c.`;

    drawSpectroscope();
  }

  tempSlider.addEventListener("input", () => {
    tempK = Number(tempSlider.value);
    updateLab();
  });
  elementSelect.addEventListener("change", () => {
    elementKey = elementSelect.value;
    updateLab();
  });
  modeSelect.addEventListener("change", () => {
    mode = modeSelect.value;
    updateLab();
  });
  relSpeedSlider.addEventListener("input", () => {
    beta = Number(relSpeedSlider.value);
    updateLab();
  });

  updateLab();

  const dummy = new THREE.Object3D();
  stage.start((dt) => {
    starMesh.rotation.y += dt * 0.25;
    coronaMesh.rotation.y -= dt * 0.12;

    for (let i = 0; i < photonCount; i += 1) {
      const p = photonOffsets[i];
      p.r += dt * p.speed * 1.4;
      if (p.r > 6.5) p.r = 2.0;
      dummy.position.set(Math.cos(p.angle) * p.r, p.y, Math.sin(p.angle) * p.r);
      dummy.scale.setScalar(1.0);
      dummy.updateMatrix();
      photonMesh.setMatrixAt(i, dummy.matrix);
    }
    photonMesh.instanceMatrix.needsUpdate = true;
  });
}

init();
