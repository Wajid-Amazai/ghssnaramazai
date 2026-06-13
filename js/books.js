/* ==========================================================================
   GHSS Nara Amazai Haripur - Books & Notes Script
   ========================================================================== */

import { fetchBooksNotes } from './common.js';

let allBooks = [];

document.addEventListener("DOMContentLoaded", () => {
  initBooksPage();
});

async function initBooksPage() {
  const searchInput = document.getElementById("book-search");
  const classSelect = document.getElementById("book-filter-class");
  const typeSelect = document.getElementById("book-filter-type");

  // Fetch list
  try {
    allBooks = await fetchBooksNotes();
    renderBooksList(allBooks);
  } catch (err) {
    console.error("Error initializing books list:", err);
    showEmptyState("Failed to load course materials list.");
  }

  // Setup event listeners
  if (searchInput) searchInput.addEventListener("input", filterBooks);
  if (classSelect) classSelect.addEventListener("change", filterBooks);
  if (typeSelect) typeSelect.addEventListener("change", filterBooks);
}

/**
 * Filter books list based on search and select options
 */
function filterBooks() {
  const query = document.getElementById("book-search").value.toLowerCase().trim();
  const selectedClass = document.getElementById("book-filter-class").value;
  const selectedType = document.getElementById("book-filter-type").value;

  const filtered = allBooks.filter(book => {
    const matchesClass = selectedClass === "all" || book.class === selectedClass;
    const matchesType = selectedType === "all" || book.type === selectedType;
    
    const matchesSearch = 
      (book.title || "").toLowerCase().includes(query) ||
      (book.subject || "").toLowerCase().includes(query);

    return matchesClass && matchesType && matchesSearch;
  });

  renderBooksList(filtered);
}

/**
 * Render items to the grid
 * @param {Array} list 
 */
function renderBooksList(list) {
  const container = document.getElementById("books-grid-container");
  if (!container) return;

  container.innerHTML = "";

  if (list && list.length > 0) {
    list.forEach(book => {
      const card = document.createElement("div");
      card.className = "card book-card animate-fade-in";

      // File icon mapping based on type
      let iconHTML = '<i class="fas fa-file-pdf"></i>';
      let typeLabel = "Document";
      let badgeClass = "badge-primary";
      
      if (book.type === "Books") {
        iconHTML = '<i class="fas fa-book"></i>';
        typeLabel = "Textbook";
        badgeClass = "badge-primary";
      } else if (book.type === "Notes") {
        iconHTML = '<i class="fas fa-file-alt"></i>';
        typeLabel = "Class Notes";
        badgeClass = "badge-success";
      } else if (book.type === "Assignments") {
        iconHTML = '<i class="fas fa-clipboard-list"></i>';
        typeLabel = "Assignment";
        badgeClass = "badge-accent";
      } else if (book.type === "PastPapers") {
        iconHTML = '<i class="fas fa-history"></i>';
        typeLabel = "Past Paper";
        badgeClass = "badge-important";
      }

      card.innerHTML = `
        <div class="book-icon">${iconHTML}</div>
        <div class="book-details">
          <h3 class="book-title">${book.title}</h3>
          <p style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 0.25rem;">Subject: <strong>${book.subject}</strong></p>
          <div class="book-meta">
            <span class="badge ${badgeClass}">${typeLabel}</span>
            <span class="badge badge-primary" style="background-color: var(--surface-alt); color: var(--text-primary);">Class ${book.class}</span>
          </div>
        </div>
        <a href="${book.pdfURL}" target="_blank" download="${book.fileName || 'document.pdf'}" class="btn btn-secondary btn-sm" style="margin-top: auto; display: flex; width: 100%;"><i class="fas fa-download"></i> Download PDF</a>
      `;
      container.appendChild(card);
    });
  } else {
    showEmptyState("No resources found matching the criteria.");
  }
}

function showEmptyState(msg) {
  const container = document.getElementById("books-grid-container");
  if (!container) return;

  container.innerHTML = `
    <div class="card" style="grid-column: 1 / -1; padding: 4rem 2rem; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 1rem;">
      <div style="font-size: 3.5rem; color: var(--text-light);"><i class="fas fa-folder-open"></i></div>
      <h3 style="color: var(--text-primary);">No Files Found</h3>
      <p style="color: var(--text-secondary); max-width: 400px; margin: 0;">${msg}</p>
    </div>
  `;
}
