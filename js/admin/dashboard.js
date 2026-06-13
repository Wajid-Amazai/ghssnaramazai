/* ==========================================================================
   GHSS Nara Amazai Haripur - Admin Dashboard Script
   ========================================================================== */

import { isMockMode } from '../firebase-config.js';
import { 
  fetchStaff, 
  fetchNotices, 
  fetchAchievements, 
  fetchBooksNotes, 
  fetchGallery,
  showToast
} from '../common.js';

document.addEventListener("DOMContentLoaded", () => {
  initDashboardOverview();
});

async function initDashboardOverview() {
  const staffCountEl = document.getElementById("dash-count-staff");
  const noticesCountEl = document.getElementById("dash-count-notices");
  const achievementsCountEl = document.getElementById("dash-count-achievements");
  const booksCountEl = document.getElementById("dash-count-books");
  const galleryCountEl = document.getElementById("dash-count-gallery");

  const dbStatusDesc = document.getElementById("db-status-desc");
  const dbStatusBadge = document.getElementById("db-status-badge");

  // Update Database Connectivity Badge
  if (dbStatusDesc && dbStatusBadge) {
    if (isMockMode) {
      dbStatusDesc.innerHTML = "The website is currently running in local Demo (Mock) mode. All changes you make in this panel are saved locally in your browser's LocalStorage and will display immediately on the public pages.<br><br><button id='reset-db-btn' class='btn btn-secondary btn-sm' style='background-color: var(--error-color); color: white; border: none; border-radius: var(--radius-sm); font-size: 0.85rem;'><i class='fas fa-trash-alt'></i> Reset Local Database & Clear Storage</button>";
      dbStatusBadge.className = "badge badge-accent";
      dbStatusBadge.textContent = "DEMO (LOCAL STORAGE)";
      
      const resetBtn = document.getElementById("reset-db-btn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          if (confirm("Are you sure you want to delete all local uploads and reset the database to default seeded data? This will clear all large files and cannot be undone.")) {
            const prefix = "ghss_db_";
            const keysToRemove = [];
            for (let i = 0; i < localStorage.length; i++) {
              const key = localStorage.key(i);
              if (key && key.startsWith(prefix)) {
                keysToRemove.push(key);
              }
            }
            keysToRemove.forEach(key => localStorage.removeItem(key));
            showToast("Database successfully reset!", "success");
            setTimeout(() => {
              window.location.reload();
            }, 1000);
          }
        });
      }
    } else {
      dbStatusDesc.textContent = "Successfully connected to your live Firebase Cloud database. All updates to text, staff records, results, and PDF uploads are synced in real-time to Google Cloud Firestore and Firebase Storage.";
      dbStatusBadge.className = "badge badge-success";
      dbStatusBadge.textContent = "CONNECTED (LIVE CLOUD)";
    }
  }

  // Fetch counts
  try {
    const staff = await fetchStaff();
    if (staffCountEl) staffCountEl.textContent = staff.length;
  } catch (e) { console.error(e); }

  try {
    const notices = await fetchNotices();
    if (noticesCountEl) noticesCountEl.textContent = notices.length;
  } catch (e) { console.error(e); }

  try {
    const achievements = await fetchAchievements();
    if (achievementsCountEl) achievementsCountEl.textContent = achievements.length;
  } catch (e) { console.error(e); }

  try {
    const books = await fetchBooksNotes();
    if (booksCountEl) booksCountEl.textContent = books.length;
  } catch (e) { console.error(e); }

  try {
    const gallery = await fetchGallery();
    if (galleryCountEl) galleryCountEl.textContent = gallery.length;
  } catch (e) { console.error(e); }
}
