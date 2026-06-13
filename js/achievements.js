/* ==========================================================================
   GHSS Nara Amazai Haripur - Achievements Script
   ========================================================================== */

import { fetchAchievements } from './common.js';

document.addEventListener("DOMContentLoaded", () => {
  loadAchievementsList();
});

async function loadAchievementsList() {
  const container = document.getElementById("achievements-grid-container");
  if (!container) return;

  try {
    const list = await fetchAchievements();
    container.innerHTML = "";

    if (list && list.length > 0) {
      list.forEach(ach => {
        const card = document.createElement("div");
        card.className = "card achievement-card animate-fade-in";

        const formattedDate = new Date(ach.date).toLocaleDateString("en-US", {
          year: 'numeric', month: 'long', day: 'numeric'
        });

        card.innerHTML = `
          <div class="achievement-img-wrap">
            <img src="${ach.imageURL || 'https://placehold.co/600x400/1a3a6b/ffffff?text=Achievement'}" alt="${ach.title}" onerror="this.src='https://placehold.co/600x400/1a3a6b/ffffff?text=Achievement'">
          </div>
          <div class="achievement-content">
            <div class="achievement-date"><i class="far fa-calendar-alt"></i> ${formattedDate}</div>
            <h3 class="achievement-title">${ach.title}</h3>
            <p class="achievement-desc">${ach.description}</p>
          </div>
        `;
        container.appendChild(card);
      });
    } else {
      container.innerHTML = `
        <div class="card" style="grid-column: 1 / -1; padding: 4rem 2rem; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 1rem;">
          <div style="font-size: 3.5rem; color: var(--text-light);"><i class="fas fa-trophy"></i></div>
          <h3 style="color: var(--text-primary);">No Achievements Found</h3>
          <p style="color: var(--text-secondary); max-width: 400px; margin: 0;">We will publish news and student awards here soon.</p>
        </div>
      `;
    }
  } catch (err) {
    console.error("Error loading achievements:", err);
    container.innerHTML = `<div class="card" style="grid-column: span 3; padding: 2rem; text-align: center; color: var(--error-color);">Failed to load achievements feed.</div>`;
  }
}
