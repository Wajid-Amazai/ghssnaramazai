/* ==========================================================================
   GHSS Nara Amazai Haripur - Admin Authentication Module
   ========================================================================== */

import { auth, db, isMockMode } from './firebase-config.js';

// Define keys for session storage
const SESSION_MOCK_ADMIN = "ghss_mock_admin_logged_in";

/**
 * Log in the admin user.
 * @param {string} email 
 * @param {string} password 
 * @returns {Promise<object>} User object
 */
export async function loginAdmin(email, password) {
  if (isMockMode) {
    // Simulated credentials for mock mode
    if (email === "admin@ghss.edu.pk" && password === "admin123") {
      sessionStorage.setItem(SESSION_MOCK_ADMIN, "true");
      return { uid: "mock-admin-uid-12345", email: email };
    } else {
      throw new Error("Invalid admin credentials! (Use admin@ghss.edu.pk / admin123 in mock mode)");
    }
  }

  // Real Firebase Auth
  const { signInWithEmailAndPassword } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  
  // Verify user is in administrators collection
  const adminDoc = await isAdmin(userCredential.user.uid);
  if (!adminDoc) {
    // Sign out immediately if not authorized admin
    const { signOut } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");
    await signOut(auth);
    throw new Error("This account is not authorized as an administrator.");
  }
  
  return userCredential.user;
}

/**
 * Log out the admin.
 */
export async function logoutAdmin() {
  if (isMockMode) {
    sessionStorage.removeItem(SESSION_MOCK_ADMIN);
    window.location.href = "../admin/index.html";
    return;
  }

  const { signOut } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");
  await signOut(auth);
  window.location.href = "../admin/index.html";
}

/**
 * Check if user is registered in the administrators collection.
 * @param {string} uid 
 * @returns {Promise<boolean>} True if admin
 */
export async function isAdmin(uid) {
  if (isMockMode) {
    return true;
  }

  try {
    const { doc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
    const docRef = doc(db, "administrators", uid);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() && docSnap.data().role === "admin";
  } catch (error) {
    console.error("Error verifying admin role:", error);
    return false;
  }
}

/**
 * Check auth state and redirect if unauthorized.
 * Used on dashboard/admin pages.
 * @param {function} callback Called with current admin user
 */
export async function checkAdminAuth(callback) {
  if (isMockMode) {
    const isLogged = sessionStorage.getItem(SESSION_MOCK_ADMIN) === "true";
    if (!isLogged) {
      window.location.href = "./index.html"; // Redirect to admin login page
    } else {
      if (callback) callback({ uid: "mock-admin-uid-12345", email: "admin@ghss.edu.pk" });
    }
    return;
  }

  const { onAuthStateChanged } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      window.location.href = "./index.html";
    } else {
      const authorized = await isAdmin(user.uid);
      if (!authorized) {
        window.location.href = "./index.html";
      } else {
        if (callback) callback(user);
      }
    }
  });
}
