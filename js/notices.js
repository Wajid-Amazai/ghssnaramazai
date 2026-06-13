/* ==========================================================================
   GHSS Nara Amazai Haripur - Notices Page Script
   ========================================================================== */

import { fetchNotices } from './common.js';

document.addEventListener("DOMContentLoaded", () => {
  loadNoticesList();
});

async function loadNoticesList() {
  const container = document.getElementById("notices-list-container");
  if (!container) return;

  try {
    const list = await fetchNotices();
    container.innerHTML = "";

    if (list && list.length > 0) {
      list.forEach(notice => {
        const card = document.createElement("div");
        card.className = `card notice-card animate-fade-in ${notice.isImportant ? 'important' : ''}`;

        const formattedDate = new Date(notice.date).toLocaleDateString("en-US", {
          year: 'numeric', month: 'long', day: 'numeric'
        });

        card.innerHTML = `
          <div class="notice-date">
            <i class="far fa-calendar-alt"></i>
            <span>${formattedDate}</span>
            ${notice.isImportant ? '<span class="badge badge-important" style="font-size: 0.65rem; padding: 0.15rem 0.5rem; margin-left: 0.5rem;">Important</span>' : ''}
          </div>
          <h3 class="notice-title" style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.75rem;">${notice.title}</h3>
          <p class="notice-desc" style="margin-bottom: 0; line-height: 1.7;">${notice.description}</p>
        `;
        container.appendChild(card);
      });
    } else {
      container.innerHTML = `
        <div class="card" style="padding: 4rem 2rem; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 1rem;">
          <div style="font-size: 3.5rem; color: var(--text-light);"><i class="fas fa-bullhorn"></i></div>
          <h3 style="color: var(--text-primary);">Notice Board Empty</h3>
          <p style="color: var(--text-secondary); max-width: 400px; margin: 0;">There are no active notices or announcements currently.</p>
        </div>
      `;
    }
  } catch (err) {
    console.error("Error loading notices board:", err);
    container.innerHTML = `<div class="card" style="padding: 2rem; text-align: center; color: var(--error-color);">Failed to load notice board announcements.</div>`;
  }
}
