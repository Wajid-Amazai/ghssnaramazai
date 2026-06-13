/* ==========================================================================
   GHSS Nara Amazai Haripur - Staff Directory Script
   ========================================================================== */

import { fetchStaff } from './common.js';

let allStaff = [];

document.addEventListener("DOMContentLoaded", () => {
  initStaffPage();
});

async function initStaffPage() {
  const searchInput = document.getElementById("staff-search");
  const desigSelect = document.getElementById("staff-filter-designation");

  // Fetch staff list
  try {
    allStaff = await fetchStaff();
    renderStaffList(allStaff);
  } catch (err) {
    console.error("Error initializing staff page:", err);
    showEmptyState("Failed to load staff list. Please try again later.");
  }

  // Setup search and filter event listeners
  if (searchInput) {
    searchInput.addEventListener("input", filterStaff);
  }
  if (desigSelect) {
    desigSelect.addEventListener("change", filterStaff);
  }
}

/**
 * Filter staff array based on UI inputs and re-render
 */
function filterStaff() {
  const query = document.getElementById("staff-search").value.toLowerCase().trim();
  const designation = document.getElementById("staff-filter-designation").value;

  const filtered = allStaff.filter(staff => {
    // 1. Designation Filter
    let matchesDesignation = true;
    if (designation !== "all") {
      const staffDesig = (staff.designation || "").toLowerCase();
      if (designation === "sst") {
        matchesDesignation = staffDesig.includes("sst");
      } else if (designation === "pet") {
        matchesDesignation = staffDesig.includes("pet") || staffDesig.includes("physical");
      } else if (designation === "ct") {
        matchesDesignation = staffDesig.includes("ct") || staffDesig.includes("certified");
      } else if (designation === "at") {
        matchesDesignation = staffDesig.includes("at") || staffDesig.includes("arabic") || staffDesig.includes("tt") || staffDesig.includes("theology");
      } else if (designation === "other") {
        // Doesn't match any standard codes
        matchesDesignation = !staffDesig.includes("sst") && !staffDesig.includes("pet") && !staffDesig.includes("ct") && !staffDesig.includes("at") && !staffDesig.includes("tt");
      }
    }

    // 2. Search query matching name, subject, or designation
    const matchesSearch = 
      (staff.name || "").toLowerCase().includes(query) ||
      (staff.subject || "").toLowerCase().includes(query) ||
      (staff.designation || "").toLowerCase().includes(query) ||
      (staff.qualification || "").toLowerCase().includes(query);

    return matchesDesignation && matchesSearch;
  });

  renderStaffList(filtered);
}

/**
 * Render staff card nodes into grid container
 * @param {Array} list 
 */
function renderStaffList(list) {
  const container = document.getElementById("staff-grid-container");
  if (!container) return;

  container.innerHTML = "";

  if (list && list.length > 0) {
    list.forEach(staff => {
      const card = document.createElement("div");
      card.className = "card staff-card animate-fade-in";
      
      card.innerHTML = `
        <div class="staff-img-wrap">
          <img src="${staff.photoURL || 'https://placehold.co/200x200/1a3a6b/ffffff?text=Teacher'}" alt="${staff.name}" onerror="this.src='https://placehold.co/200x200/1a3a6b/ffffff?text=Teacher'">
        </div>
        <h3 class="staff-name" style="font-weight: 700; font-size: 1.25rem;">${staff.name}</h3>
        <span class="staff-designation">${staff.designation || 'Staff Member'}</span>
        <span class="staff-qual">${staff.qualification || 'B.A / B.Ed'}</span>
        <span class="staff-subject"><i class="fas fa-book-reader" style="margin-right: 0.25rem;"></i> Subject: ${staff.subject || 'General'}</span>
      `;
      container.appendChild(card);
    });
  } else {
    showEmptyState("No staff members found matching your filters.");
  }
}

function showEmptyState(msg) {
  const container = document.getElementById("staff-grid-container");
  if (!container) return;

  container.innerHTML = `
    <div class="card" style="grid-column: 1 / -1; padding: 4rem 2rem; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 1rem;">
      <div style="font-size: 3.5rem; color: var(--text-light);"><i class="fas fa-user-slash"></i></div>
      <h3 style="color: var(--text-primary);">No Results Found</h3>
      <p style="color: var(--text-secondary); max-width: 400px; margin: 0;">${msg}</p>
    </div>
  `;
}
