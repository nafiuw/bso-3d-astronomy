/* Copyright Nafiuw Ebna Nebir */
/* References and Scientific Accuracy Review page controller. */

import { initSiteChrome } from "../ui/chrome.js";
import { loadJson } from "../core/assets.js";

async function init() {
  await initSiteChrome("");
  const primaryHost = document.getElementById("primary-sources-host");
  const externalHost = document.getElementById("external-references-host");

  try {
    const data = await loadJson("data/references.json");
    primaryHost.innerHTML = data.primarySyllabusSources
      .map(
        (s) => `
        <article class="card">
          <h3>${s.title}</h3>
          <p style="margin:0;font-size:0.9rem;"><strong>Author / Source:</strong> ${s.author}</p>
          <p style="margin:0;font-size:0.9rem;">${s.scope}</p>
        </article>
      `
      )
      .join("");

    externalHost.innerHTML = data.externalReferences
      .map(
        (r) => `
        <tr>
          <td><strong>${r.organization}</strong></td>
          <td><a href="${r.url}" target="_blank" rel="noopener noreferrer">${r.title}</a></td>
          <td>${r.relevance}</td>
        </tr>
      `
      )
      .join("");
  } catch (err) {
    console.warn("Could not load references.json", err);
  }
}

init();
