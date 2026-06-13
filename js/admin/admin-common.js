/* ==========================================================================
   GHSS Nara Amazai Haripur - Admin Shared UI Layout & Auth Guard
   ========================================================================== */

import { checkAdminAuth, logoutAdmin } from '../auth.js';

// Protect the page immediately before rendering any layout
checkAdminAuth((adminUser) => {
  renderAdminSidebar();
  renderAdminTopbar(adminUser);
  setupAdminEffects();
});

/**
 * Dynamically inject the Admin Sidebar menu
 */
function renderAdminSidebar() {
  const sidebar = document.getElementById("admin-sidebar");
  if (!sidebar) return;

  const currentPath = window.location.pathname.split("/").pop() || "dashboard.html";
  const isActive = (pageName) => currentPath === pageName ? 'active' : '';

  sidebar.innerHTML = `
    <div class="sidebar-logo">
      <img src="../assets/images/logo.svg" alt="Logo" onerror="this.src='https://placehold.co/50x50/60A5FA/ffffff?text=GHSS'">
      <span>GHSS Admin</span>
    </div>
    
    <nav class="sidebar-menu">
      <a href="./dashboard.html" class="sidebar-link ${isActive('dashboard.html')}">
        <i class="fas fa-chart-line"></i> Dashboard Overview
      </a>
      <a href="./school-info.html" class="sidebar-link ${isActive('school-info.html')}">
        <i class="fas fa-cog"></i> School Info Settings
      </a>
      <a href="./principal.html" class="sidebar-link ${isActive('principal.html')}">
        <i class="fas fa-user-tie"></i> Manage Principal
      </a>
      <a href="./vice-principal.html" class="sidebar-link ${isActive('vice-principal.html')}">
        <i class="fas fa-user-friends"></i> Manage Vice Principal
      </a>
      <a href="./former-principals.html" class="sidebar-link ${isActive('former-principals.html')}">
        <i class="fas fa-history"></i> Former Principals
      </a>
      <a href="./staff.html" class="sidebar-link ${isActive('staff.html')}">
        <i class="fas fa-users"></i> Manage Staff
      </a>
      <a href="./books.html" class="sidebar-link ${isActive('books.html')}">
        <i class="fas fa-book-open"></i> Books & Notes
      </a>
      <a href="./notices.html" class="sidebar-link ${isActive('notices.html')}">
        <i class="fas fa-bullhorn"></i> Notice Board
      </a>
      <a href="./achievements.html" class="sidebar-link ${isActive('achievements.html')}">
        <i class="fas fa-trophy"></i> Achievements Feed
      </a>
      <a href="./results.html" class="sidebar-link ${isActive('results.html')}">
        <i class="fas fa-file-invoice"></i> Exam Results
      </a>
      <a href="./gallery.html" class="sidebar-link ${isActive('gallery.html')}">
        <i class="fas fa-images"></i> Gallery Images
      </a>
    </nav>
    
    <div class="sidebar-footer">
      <a href="#" id="admin-logout-btn" class="sidebar-link" style="color: #f87171; background-color: rgba(239, 68, 68, 0.05);">
        <i class="fas fa-sign-out-alt"></i> Sign Out
      </a>
    </div>
  `;
}

/**
 * Dynamically inject the Admin Topbar info bar
 * @param {object} user Firebase Admin user object
 */
function renderAdminTopbar(user) {
  const topbar = document.getElementById("admin-topbar");
  if (!topbar) return;

  const currentPath = window.location.pathname.split("/").pop() || "dashboard.html";
  
  // Format page title based on path
  let pageTitle = "Dashboard Overview";
  if (currentPath === "school-info.html") pageTitle = "School Info Settings";
  else if (currentPath === "principal.html") pageTitle = "Manage Principal Profile";
  else if (currentPath === "vice-principal.html") pageTitle = "Manage Vice Principal Profile";
  else if (currentPath === "former-principals.html") pageTitle = "Former Principals Archive";
  else if (currentPath === "staff.html") pageTitle = "Manage Staff Members";
  else if (currentPath === "books.html") pageTitle = "Manage Books & Notes";
  else if (currentPath === "notices.html") pageTitle = "Manage Notice Board";
  else if (currentPath === "achievements.html") pageTitle = "Manage Achievements";
  else if (currentPath === "results.html") pageTitle = "Manage Exam Results";
  else if (currentPath === "gallery.html") pageTitle = "Manage Gallery Media";

  topbar.innerHTML = `
    <div class="topbar-title">
      <h2>${pageTitle}</h2>
    </div>
    
    <div class="topbar-user">
      <a href="../index.html" class="btn btn-secondary btn-sm" target="_blank">
        <i class="fas fa-external-link-alt"></i> View Website
      </a>
      <div class="user-info">
        <div class="user-name">Administrator</div>
        <div class="user-email">${user.email}</div>
      </div>
    </div>
  `;
}

/**
 * Bind event listeners to injected layouts
 */
function setupAdminEffects() {
  const logoutBtn = document.getElementById("admin-logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (confirm("Are you sure you want to sign out of the Admin Portal?")) {
        logoutAdmin();
      }
    });
  }
}
