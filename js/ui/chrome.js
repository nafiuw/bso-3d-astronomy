/* Copyright Nafiuw Ebna Nebir */
/* Shared site chrome: header settings toggles, Constellation Star Map navigation, and Guided Tour bar. */

import { loadState, updateSettings, updateTour } from "../core/storage.js";
import { loadJson } from "../core/assets.js";

/**
 * Initializes accessibility toggles (Reduced Motion, Low-Performance Mode),
 * the Constellation Star Map navigation modal, and the Guided Tour banner.
 */
export async function initSiteChrome(rootPrefix = "") {
  const state = loadState();
  applyVisualSettings(state.settings);

  const reducedBtn = document.getElementById("toggle-reduced-motion");
  const lowPerfBtn = document.getElementById("toggle-low-perf");
  const starMapBtn = document.getElementById("open-starmap-btn");
  const tourStartBtn = document.getElementById("start-tour-btn");

  if (reducedBtn) {
    reducedBtn.setAttribute("aria-pressed", String(state.settings.reducedMotion));
    reducedBtn.addEventListener("click", () => {
      const next = !loadState().settings.reducedMotion;
      const updated = updateSettings({ reducedMotion: next });
      applyVisualSettings(updated.settings);
      reducedBtn.setAttribute("aria-pressed", String(next));
    });
  }

  if (lowPerfBtn) {
    lowPerfBtn.setAttribute("aria-pressed", String(state.settings.lowPerformance));
    lowPerfBtn.addEventListener("click", () => {
      const next = !loadState().settings.lowPerformance;
      updateSettings({ lowPerformance: next });
      lowPerfBtn.setAttribute("aria-pressed", String(next));
      window.location.reload();
    });
  }

  injectStarMapModal(rootPrefix);
  if (starMapBtn) {
    starMapBtn.addEventListener("click", () => {
      const modal = document.getElementById("starmap-modal");
      if (modal) {
        modal.hidden = false;
        const closeBtn = modal.querySelector("#close-starmap-btn");
        if (closeBtn) closeBtn.focus();
      }
    });
  }

  try {
    const tourData = await loadJson(`${rootPrefix}data/tour.json`);
    setupGuidedTour(tourData, rootPrefix, tourStartBtn);
  } catch (err) {
    console.warn("Could not initialize Guided Tour data.", err);
  }
}

function applyVisualSettings(settings) {
  document.body.classList.toggle("reduced-motion", Boolean(settings.reducedMotion));
}

function injectStarMapModal(rootPrefix) {
  if (document.getElementById("starmap-modal")) return;

  const nodes = [
    { id: "home", label: "Observatory Hub", x: 110, y: 185, href: `${rootPrefix}index.html` },
    { id: "spectrum", label: "1. EM Spectrum (Unit 8)", x: 250, y: 95, href: `${rootPrefix}labs/spectrum.html` },
    { id: "spectroscopy", label: "2. Spectroscopy (Unit 5)", x: 390, y: 190, href: `${rootPrefix}labs/spectroscopy.html` },
    { id: "disk-gravity", label: "3. Disk & Gravity (Units 6-7)", x: 525, y: 95, href: `${rootPrefix}labs/disk-gravity.html` },
    { id: "earth-vr", label: "4. Earth in VR (Units 6-8)", x: 640, y: 205, href: `${rootPrefix}labs/earth-vr.html` },
    { id: "challenge", label: "5. BSO Challenge Mode", x: 390, y: 310, href: `${rootPrefix}challenge.html` }
  ];

  const backdrop = document.createElement("div");
  backdrop.id = "starmap-modal";
  backdrop.className = "modal-backdrop";
  backdrop.hidden = true;
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");
  backdrop.setAttribute("aria-labelledby", "starmap-title");

  backdrop.innerHTML = `
    <div class="modal-dialog">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div>
          <h2 id="starmap-title" style="margin:0;">Constellation Navigation Star Map</h2>
          <p style="margin:4px 0 0;font-size:0.88rem;">Select any star node to jump directly to a 3D lab or Challenge Mode.</p>
        </div>
        <button id="close-starmap-btn" type="button" class="btn btn-sm" aria-label="Close star map">Close</button>
      </div>
      <svg class="starmap-svg" viewBox="0 0 740 360" role="img" aria-label="Interactive constellation map connecting all astronomy labs">
        <polyline points="110,185 250,95 390,190 525,95 640,205 390,310 110,185"
          fill="none" stroke="rgba(56,189,248,0.45)" stroke-width="2" stroke-dasharray="5 5" />
        ${nodes
          .map(
            (n) => `
          <a href="${n.href}" class="starmap-node" aria-label="Navigate to ${n.label}">
            <circle cx="${n.x}" cy="${n.y}" r="10" fill="#38bdf8" stroke="#f8fafc" stroke-width="2"></circle>
            <text x="${n.x}" y="${n.y - 18}" fill="#f1f5f9" font-size="12" font-weight="600" text-anchor="middle">${n.label}</text>
          </a>`
          )
          .join("")}
      </svg>
    </div>
  `;

  document.body.appendChild(backdrop);

  const closeModal = () => {
    backdrop.hidden = true;
  };
  backdrop.querySelector("#close-starmap-btn").addEventListener("click", closeModal);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !backdrop.hidden) closeModal();
  });
}

function setupGuidedTour(tourData, rootPrefix, startBtn) {
  if (startBtn) {
    startBtn.addEventListener("click", () => {
      updateTour({ active: true, stepIndex: 0 });
      window.location.href = `${rootPrefix}${tourData.stops[0].page}`;
    });
  }

  const state = loadState();
  if (!state.tour.active) return;

  const stop = tourData.stops[state.tour.stepIndex] || tourData.stops[0];
  const header = document.querySelector(".site-header");
  if (!header) return;

  const banner = document.createElement("aside");
  banner.className = "tour-banner";
  banner.setAttribute("aria-label", "Guided Tour Navigation");
  banner.innerHTML = `
    <div class="tour-banner-inner">
      <div>
        <strong style="color:#fde68a;">Guided Tour (${state.tour.stepIndex + 1} / ${tourData.stops.length}): ${stop.title}</strong>
        <div style="font-size:0.86rem;color:#e2e8f0;">${stop.focusTip}</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-sm" id="tour-prev-btn" ${state.tour.stepIndex === 0 ? "disabled" : ""}>Previous</button>
        <button type="button" class="btn btn-sm btn-primary" id="tour-next-btn">${state.tour.stepIndex === tourData.stops.length - 1 ? "Finish Tour" : "Next Stop"}</button>
        <button type="button" class="btn btn-sm" id="tour-exit-btn">Exit Tour</button>
      </div>
    </div>
  `;
  header.insertAdjacentElement("afterend", banner);

  banner.querySelector("#tour-prev-btn").addEventListener("click", () => {
    const prevIdx = Math.max(0, state.tour.stepIndex - 1);
    updateTour({ active: true, stepIndex: prevIdx });
    window.location.href = `${rootPrefix}${tourData.stops[prevIdx].page}`;
  });

  banner.querySelector("#tour-next-btn").addEventListener("click", () => {
    if (state.tour.stepIndex >= tourData.stops.length - 1) {
      updateTour({ active: false, stepIndex: 0 });
      banner.remove();
    } else {
      const nextIdx = state.tour.stepIndex + 1;
      updateTour({ active: true, stepIndex: nextIdx });
      window.location.href = `${rootPrefix}${tourData.stops[nextIdx].page}`;
    }
  });

  banner.querySelector("#tour-exit-btn").addEventListener("click", () => {
    updateTour({ active: false, stepIndex: 0 });
    banner.remove();
  });
}
