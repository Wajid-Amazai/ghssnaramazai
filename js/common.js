/* ==========================================================================
   GHSS Nara Amazai Haripur - Common JS (Shared Layout & DB Accessor Layer)
   ========================================================================== */
import { db, isMockMode, firebaseReady } from './firebase-config.js';
import { mockDb } from './mock-db.js';
await firebaseReady;

// Wait for DOM to load, then initialize general elements
firebaseReady.then(() => {
  renderNavbar();
  renderFooter();
  setupNavigationEffects();
});

/* ==========================================================================
   Dynamic UI Component Injections
   ========================================================================== */

function renderNavbar() {
  const header = document.getElementById("main-header");
  if (!header) return;

  // Determine relative path based on whether we are in the admin folder
  const isInsideAdmin = window.location.pathname.includes("/admin/");
  const relativePrefix = isInsideAdmin ? "../" : "./";
  const currentPath = window.location.pathname.split("/").pop() || "index.html";

  // Active links highlighting
  const isActive = (pageName) => {
    if (currentPath === pageName) return 'active';
    if (pageName === 'index.html' && (currentPath === '' || currentPath === 'GHSSNaraAmazai')) return 'active';
    return '';
  };

  // Build complete navbar structure as a single HTML string
  const navbarHTML = `
    <div class="header-top">
      <div class="container">
        <div class="header-top-info">
          <span><i class="fas fa-phone-alt"></i> +92 345 3473285</span>
          <span><i class="fas fa-envelope"></i> info@ghssnaraamazai.edu.pk</span>
        </div>
        <div class="header-top-socials">
          <a href="https://www.facebook.com/ghssnaraamazai.haripur" target="_blank"><i class="fab fa-facebook-f"></i></a>
          <a href="https://twitter.com" target="_blank"><i class="fab fa-twitter"></i></a>
          <a href="https://youtube.com" target="_blank"><i class="fab fa-youtube"></i></a>
        </div>
      </div>
    </div>
    
    <div class="header-nav-container">
      <a href="${relativePrefix}index.html" class="logo-container">
        <img src="${relativePrefix}assets/images/logo.svg" alt="GHSS Nara Amazai Logo" class="logo-img" onerror="this.src='https://placehold.co/100x100/60A5FA/ffffff?text=GHSS'">
        <div class="logo-text">
          <span class="logo-title">GHSS Nara Amazai</span>
          <span class="logo-subtitle">Haripur, KP</span>
        </div>
      </a>
      
      <nav class="nav-menu" id="nav-menu">
        <a href="${relativePrefix}index.html" class="nav-link ${isActive('index.html')}">Home</a>
        <a href="${relativePrefix}about.html" class="nav-link ${isActive('about.html')}">About Us</a>
        <a href="${relativePrefix}administration.html" class="nav-link ${isActive('administration.html')}">Administration</a>
        <a href="${relativePrefix}staff.html" class="nav-link ${isActive('staff.html')}">Staff</a>
        <a href="${relativePrefix}books.html" class="nav-link ${isActive('books.html')}">Books & Notes</a>
        <a href="${relativePrefix}achievements.html" class="nav-link ${isActive('achievements.html')}">Achievements</a>
        <a href="${relativePrefix}notices.html" class="nav-link ${isActive('notices.html')}">Notice Board</a>
        <a href="${relativePrefix}results.html" class="nav-link ${isActive('results.html')}">Results</a>
        <a href="${relativePrefix}gallery.html" class="nav-link ${isActive('gallery.html')}">Gallery</a>
        <a href="${relativePrefix}contact.html" class="nav-link ${isActive('contact.html')}">Contact</a>
        <img src="${relativePrefix}assets/images/govLogo.png" alt="Gov Logo" class="nav-gov-logo" style="height: 45px; width: auto; object-fit: contain; margin-left: 1.5rem; align-self: center;" onerror="this.src='${relativePrefix}assets/govLogo.png'; this.onerror=null;">
      </nav>
      
      <button class="menu-toggle" id="menu-toggle" aria-label="Toggle Menu">
        <span></span>
        <span></span>
        <span></span>
      </button>
    </div>
  `;

  // Get parent element (body) to insert header-top
  const headerParent = header.parentElement;
  
  // Replace the header with complete navbar structure
  header.innerHTML = navbarHTML;
}

function renderFooter() {
  const footer = document.getElementById("main-footer");
  if (!footer) return;

  const isInsideAdmin = window.location.pathname.includes("/admin/");
  const relativePrefix = isInsideAdmin ? "../" : "./";

  footer.className = "footer";
  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div class="footer-info">
          <div class="footer-info-logo">
            <img src="${relativePrefix}assets/images/logo.svg" alt="Logo" onerror="this.src='https://placehold.co/100x100/60A5FA/ffffff?text=GHSS'">
            <div>
              <span class="footer-info-title">GHSS Nara Amazai</span>
              <span class="footer-info-subtitle">Education is Light</span>
            </div>
          </div>
          <p class="footer-info-desc">
            Government Higher Secondary School Nara Amazai Haripur provides secondary and higher secondary education under the Board of Intermediate and Secondary Education (BISE) Abbottabad, Khyber Pakhtunkhwa.
          </p>
          <div class="footer-socials">
            <a href="https://www.facebook.com/ghssnaraamazai.haripur" target="_blank"><i class="fab fa-facebook-f"></i></a>
            <a href="https://twitter.com" target="_blank"><i class="fab fa-twitter"></i></a>
            <a href="https://youtube.com" target="_blank"><i class="fab fa-youtube"></i></a>
          </div>
        </div>
        
        <div>
          <h4 class="footer-title">Quick Links</h4>
          <ul class="footer-links">
            <li><a href="${relativePrefix}index.html">Home</a></li>
            <li><a href="${relativePrefix}about.html">About School</a></li>
            <li><a href="${relativePrefix}administration.html">Administration</a></li>
            <li><a href="${relativePrefix}staff.html">Staff Directory</a></li>
            <li><a href="${relativePrefix}books.html">Syllabus & Notes</a></li>
          </ul>
        </div>
        
        <div>
          <h4 class="footer-title">Student Portal</h4>
          <ul class="footer-links">
            <li><a href="${relativePrefix}notices.html">Recent Notices</a></li>
            <li><a href="${relativePrefix}results.html">Exam Results</a></li>
            <li><a href="${relativePrefix}gallery.html">Photo Gallery</a></li>
            <li><a href="${relativePrefix}contact.html">Contact Us</a></li>
            
          </ul>
        </div>
        
        <div>
          <h4 class="footer-title">Contact Info</h4>
          <ul class="footer-contact">
            <li>
              <i class="fas fa-map-marker-alt"></i>
              <span>Nara Amazai, Tehsil Ghazi, District Haripur, KP, Pakistan</span>
            </li>
            <li>
              <i class="fas fa-phone-alt"></i>
              <span>+92 345 3473285</span>
            </li>
            <li>
              <i class="fas fa-envelope"></i>
              <span>info@ghssnaraamazai.edu.pk</span>
            </li>
          </ul>
        </div>
      </div>
      
      <div class="footer-bottom">
        <p>&copy; ${new Date().getFullYear()} GHSS Nara Amazai, Haripur. All Rights Reserved.</p>
        <p>
  Developed by 
  <a href="https://facebook.com/wajidkamazai" target="_blank" rel="noopener noreferrer">
    Wajid Ali Yousafzai
  </a>
</p>
        <li><a href="${relativePrefix}admin/index.html">Admin Login</a></li>
      </div>
    </div>
  `;
}

function setupNavigationEffects() {
  const header = document.getElementById("main-header");
  const headerNav = document.querySelector(".header-nav-container");
  const menuToggle = document.getElementById("menu-toggle");
  const navMenu = document.getElementById("nav-menu");

  if (headerNav) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 50) {
        headerNav.classList.add("scrolled");
      } else {
        headerNav.classList.remove("scrolled");
      }
    });
  }

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      menuToggle.classList.toggle("active");
      navMenu.classList.toggle("active");
    });

    // Close menu when clicking outside
    document.addEventListener("click", (e) => {
      if (!navMenu.contains(e.target) && !menuToggle.contains(e.target) && navMenu.classList.contains("active")) {
        menuToggle.classList.remove("active");
        navMenu.classList.remove("active");
      }
    });
  }
}

/* ==========================================================================
   Toast Notifications System
   ========================================================================== */

export function showToast(message, type = "info", duration = 4000) {
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  
  let iconClass = "fa-info-circle";
  if (type === "success") iconClass = "fa-check-circle";
  if (type === "error") iconClass = "fa-exclamation-circle";
  if (type === "warning") iconClass = "fa-exclamation-triangle";

  toast.innerHTML = `
    <i class="fas ${iconClass}"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  // Remove toast after animation duration
  setTimeout(() => {
    toast.style.animation = "slideUp 0.3s ease reverse forwards";
    setTimeout(() => {
      toast.remove();
      if (container.children.length === 0) {
        container.remove();
      }
    }, 300);
  }, duration);
}

/**
 * Helper to compress image files client-side before Base64 encoding.
 * Keeps local storage sizes small to prevent QuotaExceededError in Mock Mode.
 */
export function compressImage(file, maxWidth = 800, maxHeight = 800, quality = 0.7) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve(dataUrl);
      };
      img.onerror = error => reject(error);
      img.src = e.target.result;
    };
    reader.onerror = error => reject(error);
    reader.readAsDataURL(file);
  });
}

/* ==========================================================================
   Database Accessor Layer (Bridging Mock Data and Firebase Firestore)
   ========================================================================== */

// Helper to handle Firestore errors and fallback to Mock
async function handleQueryError(error, mockCollection) {
  console.error(`Firestore query failed for '${mockCollection}', using mock database instead. Error details:`, error);
  return mockDb.get(mockCollection);
}

// 1. School Info
export async function fetchSchoolInfo() {
  if (isMockMode) return mockDb.get("schoolInfo");
  try {
    const { doc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
    const docSnap = await getDoc(doc(db, "schoolInfo", "general"));
    return docSnap.exists() ? docSnap.data() : mockDb.get("schoolInfo");
  } catch (err) {
    return handleQueryError(err, "schoolInfo");
  }
}

// 2. Principal Message
export async function fetchPrincipal() {
  if (isMockMode) return mockDb.get("principal");
  try {
    const { doc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
    const docSnap = await getDoc(doc(db, "principal", "general"));
    return docSnap.exists() ? docSnap.data() : mockDb.get("principal");
  } catch (err) {
    return handleQueryError(err, "principal");
  }
}

// 3. Vice Principal Message
export async function fetchVicePrincipal() {
  if (isMockMode) return mockDb.get("vicePrincipal");
  try {
    const { doc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
    const docSnap = await getDoc(doc(db, "vicePrincipal", "general"));
    return docSnap.exists() ? docSnap.data() : mockDb.get("vicePrincipal");
  } catch (err) {
    return handleQueryError(err, "vicePrincipal");
  }
}

// 4. Former Principals (sorted by order)
export async function fetchFormerPrincipals() {
  if (isMockMode) {
    const data = mockDb.get("formerPrincipals") || [];
    return data.sort((a, b) => a.order - b.order);
  }
  try {
    const { collection, getDocs, query, orderBy } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
    const q = query(collection(db, "formerPrincipals"), orderBy("order", "asc"));
    const querySnapshot = await getDocs(q);
    const results = [];
    querySnapshot.forEach((doc) => {
      results.push({ id: doc.id, ...doc.data() });
    });
    return results.length > 0 ? results : mockDb.get("formerPrincipals");
  } catch (err) {
    return handleQueryError(err, "formerPrincipals");
  }
}

// 5. Staff (sorted by createdAt)
export async function fetchStaff() {
  if (isMockMode) {
    const data = mockDb.get("staff") || [];
    return data.sort((a, b) => b.createdAt - a.createdAt);
  }
  try {
    const { collection, getDocs, query, orderBy } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
    const q = query(collection(db, "staff"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    const results = [];
    querySnapshot.forEach((doc) => {
      results.push({ id: doc.id, ...doc.data() });
    });
    return results.length > 0 ? results : mockDb.get("staff");
  } catch (err) {
    return handleQueryError(err, "staff");
  }
}

// 6. Books & Notes (sorted by createdAt)
export async function fetchBooksNotes() {
  if (isMockMode) {
    const data = mockDb.get("booksNotes") || [];
    return data.sort((a, b) => b.createdAt - a.createdAt);
  }
  try {
    const { collection, getDocs, query, orderBy } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
    const q = query(collection(db, "booksNotes"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    const results = [];
    querySnapshot.forEach((doc) => {
      results.push({ id: doc.id, ...doc.data() });
    });
    return results.length > 0 ? results : mockDb.get("booksNotes");
  } catch (err) {
    return handleQueryError(err, "booksNotes");
  }
}

// 7. Achievements (sorted by date/createdAt)
export async function fetchAchievements() {
  if (isMockMode) {
    const data = mockDb.get("achievements") || [];
    return data.sort((a, b) => new Date(b.date) - new Date(a.date));
  }
  try {
    const { collection, getDocs, query, orderBy } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
    const q = query(collection(db, "achievements"), orderBy("date", "desc"));
    const querySnapshot = await getDocs(q);
    const results = [];
    querySnapshot.forEach((doc) => {
      results.push({ id: doc.id, ...doc.data() });
    });
    return results.length > 0 ? results : mockDb.get("achievements");
  } catch (err) {
    return handleQueryError(err, "achievements");
  }
}

// 8. Notices (sorted by date/createdAt)
export async function fetchNotices() {
  if (isMockMode) {
    const data = mockDb.get("notices") || [];
    return data.sort((a, b) => new Date(b.date) - new Date(a.date));
  }
  try {
    const { collection, getDocs, query, orderBy } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
    const q = query(collection(db, "notices"), orderBy("date", "desc"));
    const querySnapshot = await getDocs(q);
    const results = [];
    querySnapshot.forEach((doc) => {
      results.push({ id: doc.id, ...doc.data() });
    });
    return results.length > 0 ? results : mockDb.get("notices");
  } catch (err) {
    return handleQueryError(err, "notices");
  }
}

// 9. Results sheets (sorted by createdAt)
export async function fetchResults() {
  if (isMockMode) {
    const data = mockDb.get("results") || [];
    return data.sort((a, b) => b.createdAt - a.createdAt);
  }
  try {
    const { collection, getDocs, query, orderBy } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
    const q = query(collection(db, "results"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    const results = [];
    querySnapshot.forEach((doc) => {
      results.push({ id: doc.id, ...doc.data() });
    });
    return results.length > 0 ? results : mockDb.get("results");
  } catch (err) {
    return handleQueryError(err, "results");
  }
}

// 10. Gallery Images (sorted by createdAt)
export async function fetchGallery() {
  if (isMockMode) {
    const data = mockDb.get("gallery") || [];
    return data.sort((a, b) => b.createdAt - a.createdAt);
  }
  try {
    const { collection, getDocs, query, orderBy } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
    const q = query(collection(db, "gallery"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    const results = [];
    querySnapshot.forEach((doc) => {
      results.push({ id: doc.id, ...doc.data() });
    });
    return results.length > 0 ? results : mockDb.get("gallery");
  } catch (err) {
    return handleQueryError(err, "gallery");
  }
}
