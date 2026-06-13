/* ==========================================================================
   GHSS Nara Amazai Haripur - Gallery Page Script
   ========================================================================== */

import { fetchGallery } from './common.js';

let allImages = [];

document.addEventListener("DOMContentLoaded", () => {
  initGalleryPage();
});

async function initGalleryPage() {
  const tabsContainer = document.getElementById("gallery-tabs");
  const lightbox = document.getElementById("gallery-lightbox");
  const closeBtn = document.getElementById("lightbox-close");

  // Fetch gallery list
  try {
    allImages = await fetchGallery();
    renderGalleryGrid(allImages);
  } catch (err) {
    console.error("Error initializing gallery page:", err);
    showEmptyState("Failed to load school media gallery.");
  }

  // Setup tab filter listeners
  if (tabsContainer) {
    tabsContainer.addEventListener("click", (e) => {
      const tab = e.target.closest(".filter-tab");
      if (!tab) return;

      // Reset active tab class
      tabsContainer.querySelectorAll(".filter-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");

      // Filter images
      const category = tab.getAttribute("data-category");
      const filtered = category === "all" 
        ? allImages 
        : allImages.filter(img => img.category === category);

      renderGalleryGrid(filtered);
    });
  }

  // Close lightbox listeners
  if (closeBtn && lightbox) {
    closeBtn.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    // Close on escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightbox.classList.contains("active")) {
        closeLightbox();
      }
    });
  }
}

/**
 * Render image cards to the grid container
 * @param {Array} list 
 */
function renderGalleryGrid(list) {
  const container = document.getElementById("gallery-grid-container");
  if (!container) return;

  container.innerHTML = "";

  if (list && list.length > 0) {
    list.forEach(img => {
      const card = document.createElement("div");
      card.className = "card gallery-card animate-fade-in";
      card.innerHTML = `
        <img src="${img.imageURL}" alt="${img.caption || 'Gallery Image'}" loading="lazy" onerror="this.src='https://placehold.co/600x400/1a3a6b/ffffff?text=Gallery'">
        <div class="gallery-overlay">
          <span class="gallery-category">${img.category}</span>
          <h4 class="gallery-caption">${img.caption || ''}</h4>
        </div>
      `;

      // Open lightbox on card click
      card.addEventListener("click", () => {
        openLightbox(img.imageURL, img.caption || "");
      });

      container.appendChild(card);
    });
  } else {
    showEmptyState("No photos found in this category.");
  }
}

/**
 * Open lightbox modal
 * @param {string} src 
 * @param {string} caption 
 */
function openLightbox(src, caption) {
  const lightbox = document.getElementById("gallery-lightbox");
  const img = document.getElementById("lightbox-img");
  const captionEl = document.getElementById("lightbox-caption");

  if (lightbox && img) {
    img.src = src;
    if (captionEl) captionEl.textContent = caption;
    lightbox.style.display = "flex";
    
    // Tiny delay to let browser register layout before opacity transition
    setTimeout(() => {
      lightbox.classList.add("active");
    }, 10);
  }
}

/**
 * Close lightbox modal
 */
function closeLightbox() {
  const lightbox = document.getElementById("gallery-lightbox");
  if (!lightbox) return;

  lightbox.classList.remove("active");
  setTimeout(() => {
    lightbox.style.display = "none";
  }, 300); // Matches CSS transition duration
}

function showEmptyState(msg) {
  const container = document.getElementById("gallery-grid-container");
  if (!container) return;

  container.innerHTML = `
    <div class="card" style="grid-column: 1 / -1; padding: 5rem 2rem; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 1rem;">
      <div style="font-size: 3.5rem; color: var(--text-light);"><i class="fas fa-images"></i></div>
      <h3 style="color: var(--text-primary);">Empty Category</h3>
      <p style="color: var(--text-secondary); max-width: 400px; margin: 0;">${msg}</p>
    </div>
  `;
}
