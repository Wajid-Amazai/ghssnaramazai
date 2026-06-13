/* ==========================================================================
   GHSS Nara Amazai Haripur - About Page Script
   ========================================================================== */

import { fetchFormerPrincipals } from './common.js';

document.addEventListener("DOMContentLoaded", () => {
  loadFormerPrincipalsList();
});

/**
 * Fetch and render former principals cards
 */
async function loadFormerPrincipalsList() {
  const container = document.getElementById("former-principals-container");
  if (!container) return;

  try {
    const list = await fetchFormerPrincipals();
    container.innerHTML = "";
    
    if (list && list.length > 0) {
      list.forEach(fp => {
        const card = document.createElement("div");
        card.className = "card staff-card animate-fade-in";
        
        card.innerHTML = `
          <div class="staff-img-wrap" style="width: 120px; height: 120px;">
            <img src="${fp.photoURL || 'https://placehold.co/200x200/1a3a6b/ffffff?text=Principal'}" alt="${fp.name}" onerror="this.src='https://placehold.co/200x200/1a3a6b/ffffff?text=Principal'">
          </div>
          <h3 class="staff-name" style="font-size: 1.2rem; font-weight: 700; margin-bottom: 0.5rem;">${fp.name}</h3>
          <span class="badge badge-primary" style="font-size: 0.75rem; padding: 0.25rem 0.75rem; border-radius: var(--radius-full);">${fp.servicePeriod}</span>
        `;
        container.appendChild(card);
      });
    } else {
      container.innerHTML = `<div class="card" style="padding: 2rem; text-align: center; grid-column: span 3;">No historical records found.</div>`;
    }
  } catch (err) {
    console.error("Error loading former principals list:", err);
    container.innerHTML = `<div class="card" style="padding: 2rem; text-align: center; grid-column: span 3; color: var(--error-color);">Failed to load past leadership details.</div>`;
  }
}
