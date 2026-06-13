/* ==========================================================================
   GHSS Nara Amazai Haripur - Exam Results Page Script
   ========================================================================== */

import { fetchResults } from './common.js';

let allResults = [];

document.addEventListener("DOMContentLoaded", () => {
  initResultsPage();
});

async function initResultsPage() {
  const filterSelect = document.getElementById("result-filter-class");

  try {
    allResults = await fetchResults();
    renderResultsList(allResults);
  } catch (err) {
    console.error("Error loading results page:", err);
    showEmptyState("Failed to load results sheets list.");
  }

  if (filterSelect) {
    filterSelect.addEventListener("change", filterResults);
  }
}

/**
 * Filter results based on selected class
 */
function filterResults() {
  const selectedClass = document.getElementById("result-filter-class").value;
  
  const filtered = allResults.filter(result => {
    return selectedClass === "all" || result.class === selectedClass;
  });

  renderResultsList(filtered);
}

/**
 * Render list of result sheets
 * @param {Array} list 
 */
function renderResultsList(list) {
  const container = document.getElementById("results-grid-container");
  if (!container) return;

  container.innerHTML = "";

  if (list && list.length > 0) {
    list.forEach(res => {
      const card = document.createElement("div");
      card.className = "card book-card animate-fade-in";

      card.innerHTML = `
        <div class="book-icon" style="background-color: rgba(16, 185, 129, 0.08); color: var(--success-color);">
          <i class="fas fa-file-invoice"></i>
        </div>
        <div class="book-details" style="margin-bottom: 1rem;">
          <h3 class="book-title" style="font-size: 1.15rem;">${res.title}</h3>
          <div class="book-meta" style="margin-top: 0.5rem;">
            <span class="badge badge-success">Exam Result</span>
            <span class="badge badge-primary" style="background-color: var(--surface-alt); color: var(--text-primary);">Class ${res.class}</span>
          </div>
        </div>
        <a href="${res.pdfURL}" target="_blank" download="${res.fileName || 'result.pdf'}" class="btn btn-secondary btn-sm" style="margin-top: auto; display: flex; width: 100%;"><i class="fas fa-download"></i> Download Sheet</a>
      `;
      container.appendChild(card);
    });
  } else {
    showEmptyState("No result sheets found matching this class.");
  }
}

function showEmptyState(msg) {
  const container = document.getElementById("results-grid-container");
  if (!container) return;

  container.innerHTML = `
    <div class="card" style="grid-column: 1 / -1; padding: 4rem 2rem; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 1rem;">
      <div style="font-size: 3.5rem; color: var(--text-light);"><i class="fas fa-file-excel"></i></div>
      <h3 style="color: var(--text-primary);">No Results Sheet</h3>
      <p style="color: var(--text-secondary); max-width: 400px; margin: 0;">${msg}</p>
    </div>
  `;
}
