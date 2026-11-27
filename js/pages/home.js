/* Copyright Nafiuw Ebna Nebir */
/* Landing hub controller: renders student progress tracker, badges, and BSO Units 5 to 8 overview. */

import { initSiteChrome } from "../ui/chrome.js";
import { loadState, resetProgress } from "../core/storage.js";
import { loadJson } from "../core/assets.js";

async function init() {
  await initSiteChrome("");
  const state = loadState();

  const progressText = document.getElementById("progress-summary-text");
  const progressBar = document.getElementById("progress-bar-fill");
  const badgeHost = document.getElementById("home-badges-grid");
  const syllabusHost = document.getElementById("syllabus-cards");
  const resetBtn = document.getElementById("reset-progress-btn");

  const visitedCount = state.visitedLabs.length;
  const badgeCount = state.badges.length;
  const pct = Math.min(100, Math.round(((visitedCount + badgeCount) / 9) * 100));

  if (progressText) {
    progressText.textContent = `${visitedCount} / 4 labs explored | ${badgeCount} / 5 badges earned | Overall progress: ${pct}%`;
  }
  if (progressBar) {
    progressBar.style.width = `${pct}%`;
  }

  try {
    const [quizData, syllabusData] = await Promise.all([
      loadJson("data/quizzes.json"),
      loadJson("data/syllabus.json")
    ]);

    if (badgeHost) {
      badgeHost.innerHTML = quizData.badges
        .map((b) => {
          const earned = state.badges.includes(b.id);
          return `
            <div class="badge-card ${earned ? "earned" : ""}">
              <div class="badge-row">
                <span class="badge ${earned ? "badge-science" : "badge-aid"}">${earned ? "Earned" : "Locked"}</span>
              </div>
              <h3 style="margin-bottom:4px;">${b.title}</h3>
              <p style="margin:0;font-size:0.86rem;">${b.description}</p>
            </div>
          `;
        })
        .join("");
    }

    if (syllabusHost) {
      syllabusHost.innerHTML = syllabusData.units
        .map(
          (u) => `
          <article class="card">
            <div class="badge-row">
              <span class="badge badge-unit">Unit ${u.unit}</span>
              <span class="badge badge-science">Final Round Scope</span>
            </div>
            <h3>${u.title}</h3>
            <ul style="margin:0 0 10px;padding-left:18px;color:var(--text-secondary);font-size:0.9rem;">
              ${u.topics.map((t) => `<li style="margin-bottom:4px;">${t}</li>`).join("")}
            </ul>
            <div style="margin-top:auto;">
              <a href="labs/${u.labId}.html" class="btn btn-sm btn-primary">Launch Related 3D Lab</a>
            </div>
          </article>
        `
        )
        .join("");
    }
  } catch (err) {
    console.warn("Could not render home metadata.", err);
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      resetProgress();
      window.location.reload();
    });
  }
}

init();
