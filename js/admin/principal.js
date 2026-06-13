/* ==========================================================================
   GHSS Nara Amazai Haripur - Principal Admin Script
   ========================================================================== */

import { isMockMode, db, storage } from '../firebase-config.js';
import { fetchPrincipal, showToast, compressImage } from '../common.js';
import { mockDb } from '../mock-db.js';

let selectedFile = null;
let currentPhotoURL = "";

document.addEventListener("DOMContentLoaded", () => {
  loadPrincipalForm();
  setupImageUploadEvents();
  setupPrincipalSubmit();
});

/**
 * Fetch and pre-populate form
 */
async function loadPrincipalForm() {
  try {
    const data = await fetchPrincipal();
    if (data) {
      document.getElementById("princ-name").value = data.name || "";
      document.getElementById("princ-qual").value = data.qualification || "";
      document.getElementById("princ-msg").value = data.message || "";
      
      if (data.photoURL) {
        currentPhotoURL = data.photoURL;
        showImagePreview(data.photoURL);
      }
    }
  } catch (err) {
    console.error("Error loading principal form details:", err);
    showToast("Failed to load principal profile details.", "error");
  }
}

/**
 * Setup File Input and Drag/Drop triggers
 */
function setupImageUploadEvents() {
  const zone = document.getElementById("upload-zone");
  const fileInput = document.getElementById("princ-file-input");
  const removeBtn = document.getElementById("preview-remove");

  zone.addEventListener("click", (e) => {
    if (e.target.id !== "preview-remove" && !e.target.closest("#preview-box")) {
      fileInput.click();
    }
  });

  fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) handleImageFile(file);
  });

  removeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    clearImagePreview();
  });
}

function handleImageFile(file) {
  if (!file.type.startsWith("image/")) {
    showToast("Selected file must be an image!", "error");
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    showToast("Image must be smaller than 2MB!", "error");
    return;
  }

  selectedFile = file;

  // Show local preview using FileReader
  const reader = new FileReader();
  reader.onload = (e) => {
    showImagePreview(e.target.result);
  };
  reader.readAsDataURL(file);
}

function showImagePreview(src) {
  const previewBox = document.getElementById("preview-box");
  const previewImg = document.getElementById("profile-img-preview");
  if (previewBox && previewImg) {
    previewImg.src = src;
    previewBox.classList.add("active");
  }
}

function clearImagePreview() {
  const previewBox = document.getElementById("preview-box");
  const fileInput = document.getElementById("princ-file-input");
  
  selectedFile = null;
  currentPhotoURL = "";
  
  if (fileInput) fileInput.value = "";
  if (previewBox) previewBox.classList.remove("active");
}

/**
 * Handle form submit
 */
function setupPrincipalSubmit() {
  const form = document.getElementById("principal-info-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("princ-name").value;
    const qualification = document.getElementById("princ-qual").value;
    const message = document.getElementById("princ-msg").value;

    const submitBtn = form.querySelector("button[type='submit']");
    const originalText = submitBtn.innerHTML;

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

    try {
      let finalPhotoURL = currentPhotoURL;

      if (isMockMode) {
        // If in mock mode, convert image file to Base64 to save in LocalStorage
        if (selectedFile) {
          finalPhotoURL = await convertFileToBase64(selectedFile);
        }
        
        const payload = { name, qualification, message, photoURL: finalPhotoURL };
        mockDb.set("principal", payload);
      } else {
        // Upload photo to Firebase Storage if a new file was selected
        if (selectedFile) {
          const { ref, uploadBytes, getDownloadURL } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js");
          const storageRef = ref(storage, `principal/photo.jpg`);
          const uploadSnapshot = await uploadBytes(storageRef, selectedFile);
          finalPhotoURL = await getDownloadURL(uploadSnapshot.ref);
        }

        const payload = { name, qualification, message, photoURL: finalPhotoURL };
        const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
        await setDoc(doc(db, "principal", "general"), payload);
      }

      showToast("Principal settings updated successfully!", "success");
      // Reset selected file state but keep current photo URL
      if (selectedFile) {
        selectedFile = null;
        currentPhotoURL = finalPhotoURL;
      }
    } catch (err) {
      console.error("Error saving principal profile settings:", err);
      showToast("Failed to save principal settings: " + err.message, "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });
}

function convertFileToBase64(file) {
  return compressImage(file);
}
