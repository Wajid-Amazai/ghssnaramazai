/* ==========================================================================
   GHSS Nara Amazai Haripur - Firebase SDK Initialization (Modular CDN)
   ========================================================================== */

export const firebaseConfig = {
  apiKey: "AIzaSyBrWpsjGdO2K3A9-KD5Gmz3Da-jLYdi0rA",
  authDomain: "ghssnaramazai.firebaseapp.com",
  projectId: "ghssnaramazai",
  storageBucket: "ghssnaramazai.firebasestorage.app",
  messagingSenderId: "419586510009",
  appId: "1:419586510009:web:8d0bbbd3aed65bb8a75f68",
  measurementId: "G-CM1WM9E3DH"
};

export const isMockMode = false; // Real keys hain, mock ki zaroorat nahi

let app = null;
let auth = null;
let db = null;
let storage = null;

// ✅ Async function mein wrap kiya
async function initFirebase() {
  try {
    const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");
    const { getAuth } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");
    const { getFirestore } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
    const { getStorage } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js");

    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);

    console.log("✅ Firebase initialized successfully.");
  } catch (error) {
    console.error("❌ Firebase init failed:", error);
  }
}

// ✅ Export shuru hone se pehle initialize karo
export const firebaseReady = initFirebase();

export { app, auth, db, storage };