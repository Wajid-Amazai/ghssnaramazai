/* ==========================================================================
   GHSS Nara Amazai Haripur - Home Page Script
   ========================================================================== */

import { 
  fetchSchoolInfo, 
  fetchPrincipal, 
  fetchVicePrincipal, 
  fetchNotices, 
  fetchAchievements 
} from './common.js';

document.addEventListener("DOMContentLoaded", () => {
  loadLeadershipMessages();
  loadLatestAnnouncements();
  loadStatsCounters();
});

/**
 * Fetch and display principal and vice-principal preview messages
 */
async function loadLeadershipMessages() {
  const principalMsgText = document.getElementById("principal-msg-text");
  const principalName = document.getElementById("principal-name");
  const principalPhoto = document.getElementById("principal-photo");

  const vpMsgText = document.getElementById("vp-msg-text");
  const vpName = document.getElementById("vp-name");
  const vpPhoto = document.getElementById("vp-photo");

  // Load Principal
  try {
    const principalData = await fetchPrincipal();
    if (principalData) {
      if (principalName) principalName.textContent = principalData.name;
      if (principalPhoto && principalData.photoURL) principalPhoto.src = principalData.photoURL;
      
      if (principalMsgText) {
        // Truncate message for home preview
        const maxLen = 300;
        const msg = principalData.message || "";
        principalMsgText.textContent = msg.length > maxLen ? msg.substring(0, maxLen) + "..." : msg;
      }
    }
  } catch (err) {
    console.error("Error loading principal message on home page:", err);
  }

  // Load Vice Principal
  try {
    const vpData = await fetchVicePrincipal();
    if (vpData) {
      if (vpName) vpName.textContent = vpData.name;
      if (vpPhoto && vpData.photoURL) vpPhoto.src = vpData.photoURL;
      
      if (vpMsgText) {
        // Truncate message
        const maxLen = 300;
        const msg = vpData.message || "";
        vpMsgText.textContent = msg.length > maxLen ? msg.substring(0, maxLen) + "..." : msg;
      }
    }
  } catch (err) {
    console.error("Error loading vice principal message on home page:", err);
  }
}

/**
 * Fetch and render notices & achievements
 */
async function loadLatestAnnouncements() {
  const noticesContainer = document.getElementById("home-notices-container");
  const achievementsContainer = document.getElementById("home-achievements-container");

  // Load Notices (limit 3)
  try {
    const noticesList = await fetchNotices();
    if (noticesContainer) {
      noticesContainer.innerHTML = "";
      if (noticesList && noticesList.length > 0) {
        // Display top 3 notices
        noticesList.slice(0, 3).forEach(notice => {
          const noticeCard = document.createElement("div");
          noticeCard.className = `card notice-card ${notice.isImportant ? 'important' : ''}`;
          
          const formattedDate = new Date(notice.date).toLocaleDateString("en-US", {
            year: 'numeric', month: 'long', day: 'numeric'
          });

          noticeCard.innerHTML = `
            <div class="notice-date">
              <i class="far fa-calendar-alt"></i>
              <span>${formattedDate}</span>
              ${notice.isImportant ? '<span class="badge badge-important" style="font-size: 0.65rem; padding: 0.15rem 0.5rem; margin-left: 0.5rem;">Important</span>' : ''}
            </div>
            <h3 class="notice-title" style="font-size: 1.15rem; font-weight: 700;">${notice.title}</h3>
            <p class="notice-desc" style="font-size: 0.9rem; margin-bottom: 0;">${notice.description.length > 150 ? notice.description.substring(0, 150) + "..." : notice.description}</p>
          `;
          noticesContainer.appendChild(noticeCard);
        });
      } else {
        noticesContainer.innerHTML = `<div class="card" style="padding: 2rem; text-align: center;">No notices available at this time.</div>`;
      }
    }
  } catch (err) {
    console.error("Error loading notices:", err);
  }

  // Load Achievements (limit 2)
  try {
    const achievementsList = await fetchAchievements();
    if (achievementsContainer) {
      achievementsContainer.innerHTML = "";
      if (achievementsList && achievementsList.length > 0) {
        achievementsList.slice(0, 2).forEach(ach => {
          const achCard = document.createElement("div");
          achCard.className = "card achievement-card";
          
          const formattedDate = new Date(ach.date).toLocaleDateString("en-US", {
            year: 'numeric', month: 'long', day: 'numeric'
          });

          achCard.innerHTML = `
            <div class="achievement-img-wrap" style="height: 180px;">
              <img src="${ach.imageURL}" alt="${ach.title}" onerror="this.src='https://placehold.co/600x300/1a3a6b/ffffff?text=Achievement'">
            </div>
            <div class="achievement-content" style="padding: 1.5rem;">
              <div class="achievement-date">${formattedDate}</div>
              <h3 class="achievement-title" style="font-size: 1.15rem; margin-bottom: 0.5rem; font-weight: 700;">${ach.title}</h3>
              <p class="achievement-desc" style="font-size: 0.9rem; line-height: 1.5; margin-bottom: 0;">${ach.description.length > 150 ? ach.description.substring(0, 150) + "..." : ach.description}</p>
            </div>
          `;
          achievementsContainer.appendChild(achCard);
        });
      } else {
        achievementsContainer.innerHTML = `<div class="card" style="padding: 2rem; text-align: center;">No achievements recorded yet.</div>`;
      }
    }
  } catch (err) {
    console.error("Error loading achievements:", err);
  }
}

/**
 * Fetch and animate counters in viewport
 */
async function loadStatsCounters() {
  const studentsEl = document.getElementById("stat-students");
  const teachersEl = document.getElementById("stat-teachers");
  const yearsEl = document.getElementById("stat-years");
  const classesEl = document.getElementById("stat-classes");

  try {
    const info = await fetchSchoolInfo();
    if (info) {
      if (studentsEl) studentsEl.setAttribute("data-target", parseInt(info.totalStudents) || 850);
      if (teachersEl) teachersEl.setAttribute("data-target", parseInt(info.totalTeachers) || 35);
      if (yearsEl) {
        const estYear = parseInt(info.establishmentYear) || 1965;
        const currentYear = new Date().getFullYear();
        yearsEl.setAttribute("data-target", currentYear - estYear);
      }
      if (classesEl && info.classesOffered) {
        classesEl.textContent = info.classesOffered.includes("6") ? "6th - 12th" : info.classesOffered;
      }
    }
  } catch (err) {
    console.error("Error loading school info statistics:", err);
  }

  // Animation trigger on intersection
  const statsContainer = document.getElementById("stats-container");
  if (!statsContainer) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(studentsEl, "+");
        animateCounter(teachersEl, "+");
        animateCounter(yearsEl, "+");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  observer.observe(statsContainer);
}

function animateCounter(element, suffix = "") {
  if (!element) return;
  const target = parseInt(element.getAttribute("data-target")) || 0;
  let count = 0;
  const duration = 1500; // 1.5 seconds
  const stepTime = Math.max(Math.floor(duration / target), 15);
  
  const timer = setInterval(() => {
    count += Math.ceil(target / 100) || 1;
    if (count >= target) {
      element.textContent = target + suffix;
      clearInterval(timer);
    } else {
      element.textContent = count + suffix;
    }
  }, stepTime);
}
