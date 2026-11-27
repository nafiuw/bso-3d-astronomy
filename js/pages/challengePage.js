/* Copyright Nafiuw Ebna Nebir */
/* Full BSO Season 4 Challenge Mode: Mixed MCQs, 2-sentence Short Questions, 5-mark Research Problems, and Badges. */

import { initSiteChrome } from "../ui/chrome.js";
import { loadJson } from "../core/assets.js";
import { loadState, recordChallengeScore } from "../core/storage.js";

async function init() {
  await initSiteChrome("");
  const mcqHost = document.getElementById("mixed-mcq-host");
  const shortHost = document.getElementById("short-questions-host");
  const researchHost = document.getElementById("research-problems-host");
  const badgesHost = document.getElementById("challenge-badges-host");

  try {
    const data = await loadJson("data/quizzes.json");
    const allMcqs = Object.values(data.labQuizzes).flat();

    // 1. Mixed MCQ Runner
    let idx = 0;
    let score = 0;
    function renderMcq() {
      const q = allMcqs[idx];
      mcqHost.innerHTML = `
        <div class="badge-row">
          <span class="badge badge-unit">Part A MCQ - Unit ${q.unit}</span>
          <span class="badge badge-science">Question ${idx + 1} of ${allMcqs.length}</span>
        </div>
        <h3>${q.question}</h3>
        <div>
          ${q.options
            .map(
              (o, i) =>
                `<button type="button" class="quiz-option" data-i="${i}">(${String.fromCharCode(65 + i)}) ${o}</button>`
            )
            .join("")}
        </div>
        <div id="challenge-mcq-fb" aria-live="polite"></div>
      `;

      const btns = mcqHost.querySelectorAll(".quiz-option");
      btns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const chosen = Number(btn.dataset.i);
          const ok = chosen === q.answerIndex;
          if (ok) score += 1;
          btns.forEach((b, i) => {
            b.disabled = true;
            if (i === q.answerIndex) b.classList.add("correct");
            else if (i === chosen) b.classList.add("incorrect");
          });
          const fb = mcqHost.querySelector("#challenge-mcq-fb");
          fb.innerHTML = `
            <div class="quiz-feedback">
              <strong>${ok ? "Correct!" : "Review:"}</strong> ${q.explanation}
              <div style="margin-top:10px;">
                <button type="button" class="btn btn-sm btn-primary" id="next-mixed-btn">
                  ${idx < allMcqs.length - 1 ? "Next Question" : "Finish Challenge"}
                </button>
              </div>
            </div>
          `;
          fb.querySelector("#next-mixed-btn").addEventListener("click", () => {
            idx += 1;
            if (idx < allMcqs.length) renderMcq();
            else {
              const pct = Math.round((score / allMcqs.length) * 100);
              recordChallengeScore(pct);
              renderBadges(data.badges);
              mcqHost.innerHTML = `
                <h3>Mixed Final Round Challenge Complete: ${score} / ${allMcqs.length} (${pct}%)</h3>
                <p>Your best challenge score has been saved to local storage.</p>
                <button type="button" class="btn btn-primary btn-sm" id="restart-mixed-btn">Run Again</button>
              `;
              mcqHost.querySelector("#restart-mixed-btn").addEventListener("click", () => {
                idx = 0;
                score = 0;
                renderMcq();
              });
            }
          });
        });
      });
    }
    renderMcq();

    // 2. Part B Short Questions (2-sentence self-check)
    shortHost.innerHTML = data.bsoPractice.shortQuestions
      .map(
        (sq) => `
        <article class="card">
          <div class="badge-row">
            <span class="badge badge-unit">Unit ${sq.unit}</span>
            <span class="badge badge-science">${sq.marks} Marks</span>
          </div>
          <h3>${sq.prompt}</h3>
          <details>
            <summary class="btn btn-sm">Reveal 2-Sentence Model Answer</summary>
            <p style="margin-top:10px;">${sq.modelAnswer}</p>
          </details>
        </article>
      `
      )
      .join("");

    // 3. Part D Research-Based Numerical Problems
    researchHost.innerHTML = data.bsoPractice.researchProblems
      .map(
        (rp) => `
        <article class="card" data-rp="${rp.id}">
          <div class="badge-row">
            <span class="badge badge-unit">Unit ${rp.unit}</span>
            <span class="badge badge-science">${rp.marks} Marks</span>
          </div>
          <h3>${rp.prompt}</h3>
          <label class="control-label" for="input-${rp.id}">Enter numeric answer (${rp.unitLabel}):</label>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <input id="input-${rp.id}" type="number" step="any" placeholder="Enter value" style="max-width:220px;" />
            <button type="button" class="btn btn-sm btn-primary check-rp-btn" data-id="${rp.id}">Check Answer</button>
          </div>
          <div id="fb-${rp.id}" aria-live="polite"></div>
        </article>
      `
      )
      .join("");

    researchHost.querySelectorAll(".check-rp-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rp = data.bsoPractice.researchProblems.find((p) => p.id === btn.dataset.id);
        const val = parseFloat(document.getElementById(`input-${rp.id}`).value);
        const ok = !Number.isNaN(val) && Math.abs(val - rp.expectedNumeric) <= rp.tolerance;
        const fb = document.getElementById(`fb-${rp.id}`);
        fb.innerHTML = `
          <div class="quiz-feedback">
            <strong>${ok ? "Correct!" : `Expected approx ${rp.expectedNumeric} ${rp.unitLabel}.`}</strong>
            <ol style="margin:8px 0 0;padding-left:18px;">
              ${rp.steps.map((s) => `<li>${s}</li>`).join("")}
            </ol>
          </div>
        `;
      });
    });

    function renderBadges(badges) {
      const state = loadState();
      badgesHost.innerHTML = badges
        .map((b) => {
          const earned = state.badges.includes(b.id);
          return `
            <div class="badge-card ${earned ? "earned" : ""}">
              <span class="badge ${earned ? "badge-science" : "badge-aid"}">${earned ? "Earned" : "Locked"}</span>
              <h3 style="margin:8px 0 4px;">${b.title}</h3>
              <p style="margin:0;font-size:0.86rem;">${b.description}</p>
            </div>
          `;
        })
        .join("");
    }
    renderBadges(data.badges);
  } catch (err) {
    mcqHost.innerHTML = `<p>Unable to load quiz data. Please open the site via a local HTTP server, GitHub Pages, or Vercel.</p>`;
  }
}

init();
