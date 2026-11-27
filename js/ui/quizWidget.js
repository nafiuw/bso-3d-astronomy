/* Copyright Nafiuw Ebna Nebir */
/* Reusable inline Challenge Quiz widget embedded below each 3D simulation lab. */

import { loadJson } from "../core/assets.js";
import { recordLabQuizResult } from "../core/storage.js";

export async function mountLabQuiz(containerId, labId, rootPrefix = "../") {
  const host = document.getElementById(containerId);
  if (!host) return;

  try {
    const data = await loadJson(`${rootPrefix}data/quizzes.json`);
    const questions = data.labQuizzes[labId] || [];
    if (!questions.length) return;

    let currentIdx = 0;
    let score = 0;

    function renderQuestion() {
      const q = questions[currentIdx];
      host.innerHTML = `
        <div class="badge-row">
          <span class="badge badge-unit">Challenge Check - Unit ${q.unit}</span>
          <span class="badge badge-science">Question ${currentIdx + 1} of ${questions.length}</span>
        </div>
        <h3>${q.question}</h3>
        <div role="group" aria-label="Quiz answer choices" id="quiz-options">
          ${q.options
            .map(
              (opt, idx) =>
                `<button type="button" class="quiz-option" data-idx="${idx}">(${String.fromCharCode(65 + idx)}) ${opt}</button>`
            )
            .join("")}
        </div>
        <div id="quiz-feedback-area" aria-live="polite"></div>
      `;

      const buttons = host.querySelectorAll(".quiz-option");
      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const chosen = Number(btn.dataset.idx);
          const isCorrect = chosen === q.answerIndex;
          if (isCorrect) score += 1;

          buttons.forEach((b, i) => {
            b.disabled = true;
            if (i === q.answerIndex) b.classList.add("correct");
            else if (i === chosen) b.classList.add("incorrect");
          });

          const fb = host.querySelector("#quiz-feedback-area");
          fb.innerHTML = `
            <div class="quiz-feedback">
              <strong>${isCorrect ? "Correct!" : "Not quite."}</strong> ${q.explanation}
              <div style="margin-top:10px;">
                <button type="button" class="btn btn-sm btn-primary" id="quiz-next-btn">
                  ${currentIdx < questions.length - 1 ? "Next Question" : "Finish Lab Check"}
                </button>
              </div>
            </div>
          `;

          fb.querySelector("#quiz-next-btn").addEventListener("click", () => {
            currentIdx += 1;
            if (currentIdx < questions.length) {
              renderQuestion();
            } else {
              renderSummary();
            }
          });
        });
      });
    }

    function renderSummary() {
      const pct = Math.round((score / questions.length) * 100);
      recordLabQuizResult(labId, score, questions.length);
      const passed = pct >= 75;
      host.innerHTML = `
        <div class="badge-row">
          <span class="badge ${passed ? "badge-science" : "badge-aid"}">
            ${passed ? "Lab Badge Earned" : "Keep Practicing"}
          </span>
        </div>
        <h3>Lab Challenge Complete: ${score} / ${questions.length} (${pct}%)</h3>
        <p>${
          passed
            ? "Great work! Your progress and badge have been saved locally in your browser."
            : "Score at least 75% to unlock this lab's badge. Review the explanations and try again."
        }</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" id="quiz-retry-btn">Retry Quiz</button>
          <a href="${rootPrefix}challenge.html" class="btn btn-sm">Open Full BSO Challenge Mode</a>
        </div>
      `;
      host.querySelector("#quiz-retry-btn").addEventListener("click", () => {
        currentIdx = 0;
        score = 0;
        renderQuestion();
      });
    }

    renderQuestion();
  } catch (err) {
    host.innerHTML = `<p>Quiz data could not be loaded. Serve this static site over HTTP or GitHub Pages.</p>`;
    console.warn("Quiz load error:", err);
  }
}
