/* ==========================================================================
   GHSS Nara Amazai Haripur - Gallery Feed Admin Script
   ========================================================================== */

import { isMockMode, db, storage } from '../firebase-config.js';
import { fetchGallery, showToast, compressImage } from '../common.js';
import { mockDb } from '../mock-db.js';

let allRecords = [];
let selectedFile = null;
let currentPhotoURL = "";

document.addEventListener("DOMContentLoaded", () => {
  loadRecords();
  setupModalEvents();
  setupFormSubmit();
});

/**
 * Fetch and render table records
 */
async function loadRecords() {
  const tbody = document.getElementById("gallery-table-body");
  if (!tbody) return;

  try {
    allRecords = await fetchGallery();
    tbody.innerHTML = "";

    if (allRecords && allRecords.length > 0) {
      allRecords.forEach(img => {
        const row = document.createElement("tr");

        row.innerHTML = `
          <td>
            <img src="${img.imageURL || 'https://placehold.co/120x80/1a3a6b/ffffff?text=Gallery'}" alt="${img.caption || ''}" style="width: 80px; height: 50px; border-radius: var(--radius-sm); object-fit: cover; border: 1px solid var(--border-color);" onerror="this.src='https://placehold.co/120x80/1a3a6b/ffffff?text=Gallery'">
          </td>
          <td style="font-weight: 600; color: var(--text-primary);">${img.category}</td>
          <td>${img.caption || ''}</td>
          <td style="text-align: center;">
            <div class="actions-cell" style="justify-content: center;">
              <button class="btn-action edit" data-id="${img.id}" title="Edit"><i class="fas fa-edit"></i></button>
              <button class="btn-action delete" data-id="${img.id}" title="Delete"><i class="fas fa-trash-alt"></i></button>
            </div>
          </td>
        `;

        row.querySelector(".edit").addEventListener("click", () => openEditModal(img));
        row.querySelector(".delete").addEventListener("click", () => deleteRecord(img.id));

        tbody.appendChild(row);
      });
    } else {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 3rem; color: var(--text-light);">No gallery photos uploaded yet.</td></tr>`;
    }
  } catch (err) {
    console.error("Error loading gallery list:", err);
    tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 3rem; color: var(--error-color);">Failed to load gallery list.</td></tr>`;
  }
}

/**
 * Setup modal toggle listeners
 */
function setupModalEvents() {
  const modal = document.getElementById("form-modal");
  const openBtn = document.getElementById("open-add-modal-btn");
  const closeBtn = document.getElementById("close-modal-btn");
  const cancelBtn = document.getElementById("cancel-modal-btn");
  
  const uploadZone = document.getElementById("modal-upload-zone");
  const fileInput = document.getElementById("entry-file-input");
  const removeBtn = document.getElementById("modal-preview-remove");

  if (openBtn) {
    openBtn.addEventListener("click", () => {
      document.getElementById("modal-title-text").textContent = "Upload Photo";
      document.getElementById("entry-id").value = "";
      document.getElementById("modal-form").reset();
      clearImagePreview();
      modal.classList.add("active");
    });
  }

  const closeModal = () => modal.classList.remove("active");
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (cancelBtn) cancelBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  uploadZone.addEventListener("click", (e) => {
    if (e.target.id !== "modal-preview-remove" && !e.target.closest("#modal-preview-box")) {
      fileInput.click();
    }
  });

  fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e) => showImagePreview(e.target.result);
      reader.readAsDataURL(file);
    }
  });

  removeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    clearImagePreview();
  });
}

function openEditModal(img) {
  const modal = document.getElementById("form-modal");
  document.getElementById("modal-title-text").textContent = "Edit Photo Settings";
  document.getElementById("entry-id").value = img.id;
  document.getElementById("entry-category").value = img.category || "";
  document.getElementById("entry-caption").value = img.caption || "";
  
  clearImagePreview();
  if (img.imageURL) {
    currentPhotoURL = img.imageURL;
    showImagePreview(img.imageURL);
  }
  
  modal.classList.add("active");
}

function showImagePreview(src) {
  const box = document.getElementById("modal-preview-box");
  const img = document.getElementById("modal-img-preview");
  if (box && img) {
    img.src = src;
    box.classList.add("active");
  }
}

function clearImagePreview() {
  selectedFile = null;
  currentPhotoURL = "";
  const box = document.getElementById("modal-preview-box");
  const input = document.getElementById("entry-file-input");
  if (input) input.value = "";
  if (box) box.classList.remove("active");
}

/**
 * Handle Add/Edit form submission
 */
function setupFormSubmit() {
  const form = document.getElementById("modal-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = document.getElementById("entry-id").value;
    const category = document.getElementById("entry-category").value;
    const caption = document.getElementById("entry-caption").value;

    const submitBtn = document.getElementById("save-modal-btn");
    const originalText = submitBtn.textContent;

    // Check if new file is selected, or if we have an existing one (for edits)
    if (!id && !selectedFile) {
      showToast("Please upload an image file!", "warning");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Saving...";

    try {
      let finalPhotoURL = currentPhotoURL;

      if (isMockMode) {
        if (selectedFile) {
          finalPhotoURL = await convertFileToBase64(selectedFile);
        }
        
        const payload = { category, caption, imageURL: finalPhotoURL };
        if (id) {
          mockDb.update("gallery", id, payload);
        } else {
          mockDb.add("gallery", payload);
        }
      } else {
        const docId = id || "g_" + Math.random().toString(36).substr(2, 9);
        
        if (selectedFile) {
          const { ref, uploadBytes, getDownloadURL } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js");
          const storageRef = ref(storage, `gallery/${docId}_image.jpg`);
          const uploadSnapshot = await uploadBytes(storageRef, selectedFile);
          finalPhotoURL = await getDownloadURL(uploadSnapshot.ref);
        }

        const payload = { category, caption, imageURL: finalPhotoURL, createdAt: Date.now() };
        const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
        await setDoc(doc(db, "gallery", docId), payload);
      }

      showToast("Photo saved successfully!", "success");
      document.getElementById("form-modal").classList.remove("active");
      loadRecords();
    } catch (err) {
      console.error("Error saving gallery record:", err);
      showToast("Failed to save photo: " + err.message, "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });
}

/**
 * Handle Deletion
 * @param {string} id 
 */
async function deleteRecord(id) {
  if (!confirm("Are you sure you want to permanently delete this photo from the gallery?")) return;

  try {
    if (isMockMode) {
      mockDb.delete("gallery", id);
    } else {
      const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      await deleteDoc(doc(db, "gallery", id));
      
      try {
        const { ref, deleteObject } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js");
        const photoRef = ref(storage, `gallery/${id}_image.jpg`);
        await deleteObject(photoRef);
      } catch (err) {
        console.warn("Storage image deletion skipped:", err.message);
      }
    }

    showToast("Photo deleted successfully!", "success");
    loadRecords();
  } catch (err) {
    console.error("Error deleting gallery photo:", err);
    showToast("Failed to delete photo.", "error");
  }
}

function convertFileToBase64(file) {
  return compressImage(file);
}
