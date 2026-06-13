/* ==========================================================================
   GHSS Nara Amazai Haripur - Achievements Feed Admin Script
   ========================================================================== */

import { isMockMode, db, storage } from '../firebase-config.js';
import { fetchAchievements, showToast } from '../common.js';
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
  const tbody = document.getElementById("achievements-table-body");
  if (!tbody) return;

  try {
    allRecords = await fetchAchievements();
    tbody.innerHTML = "";

    if (allRecords && allRecords.length > 0) {
      allRecords.forEach(ach => {
        const row = document.createElement("tr");
        
        const formattedDate = new Date(ach.date).toLocaleDateString("en-US", {
          year: 'numeric', month: 'short', day: 'numeric'
        });

        row.innerHTML = `
          <td>
            <img src="${ach.imageURL || 'https://placehold.co/120x80/1a3a6b/ffffff?text=News'}" alt="${ach.title}" style="width: 80px; height: 50px; border-radius: var(--radius-sm); object-fit: cover; border: 1px solid var(--border-color);" onerror="this.src='https://placehold.co/120x80/1a3a6b/ffffff?text=News'">
          </td>
          <td style="font-weight: 600; color: var(--text-primary);">${ach.title}</td>
          <td style="font-size: 0.9rem; max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${ach.description}</td>
          <td>${formattedDate}</td>
          <td style="text-align: center;">
            <div class="actions-cell" style="justify-content: center;">
              <button class="btn-action edit" data-id="${ach.id}" title="Edit"><i class="fas fa-edit"></i></button>
              <button class="btn-action delete" data-id="${ach.id}" title="Delete"><i class="fas fa-trash-alt"></i></button>
            </div>
          </td>
        `;

        row.querySelector(".edit").addEventListener("click", () => openEditModal(ach));
        row.querySelector(".delete").addEventListener("click", () => deleteRecord(ach.id));

        tbody.appendChild(row);
      });
    } else {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 3rem; color: var(--text-light);">No achievements published yet.</td></tr>`;
    }
  } catch (err) {
    console.error("Error loading achievements list:", err);
    tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 3rem; color: var(--error-color);">Failed to load achievements list.</td></tr>`;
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
      document.getElementById("modal-title-text").textContent = "Post Achievement";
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

function openEditModal(ach) {
  const modal = document.getElementById("form-modal");
  document.getElementById("modal-title-text").textContent = "Edit Achievement Post";
  document.getElementById("entry-id").value = ach.id;
  document.getElementById("entry-title").value = ach.title || "";
  document.getElementById("entry-date").value = ach.date || "";
  document.getElementById("entry-desc").value = ach.description || "";
  
  clearImagePreview();
  if (ach.imageURL) {
    currentPhotoURL = ach.imageURL;
    showImagePreview(ach.imageURL);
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
    const title = document.getElementById("entry-title").value;
    const date = document.getElementById("entry-date").value;
    const description = document.getElementById("entry-desc").value;

    const submitBtn = document.getElementById("save-modal-btn");
    const originalText = submitBtn.textContent;

    submitBtn.disabled = true;
    submitBtn.textContent = "Saving...";

    try {
      let finalPhotoURL = currentPhotoURL;

      if (isMockMode) {
        if (selectedFile) {
          finalPhotoURL = await convertFileToBase64(selectedFile);
        }
        
        const payload = { title, date, description, imageURL: finalPhotoURL };
        if (id) {
          mockDb.update("achievements", id, payload);
        } else {
          mockDb.add("achievements", payload);
        }
      } else {
        const docId = id || "a_" + Math.random().toString(36).substr(2, 9);
        
        if (selectedFile) {
          const { ref, uploadBytes, getDownloadURL } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js");
          const storageRef = ref(storage, `achievements/${docId}_image.jpg`);
          const uploadSnapshot = await uploadBytes(storageRef, selectedFile);
          finalPhotoURL = await getDownloadURL(uploadSnapshot.ref);
        }

        const payload = { title, date, description, imageURL: finalPhotoURL, createdAt: Date.now() };
        const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
        await setDoc(doc(db, "achievements", docId), payload);
      }

      showToast("Achievement saved successfully!", "success");
      document.getElementById("form-modal").classList.remove("active");
      loadRecords();
    } catch (err) {
      console.error("Error saving achievement record:", err);
      showToast("Failed to save achievement: " + err.message, "error");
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
  if (!confirm("Are you sure you want to permanently delete this achievement post?")) return;

  try {
    if (isMockMode) {
      mockDb.delete("achievements", id);
    } else {
      const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      await deleteDoc(doc(db, "achievements", id));
      
      try {
        const { ref, deleteObject } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js");
        const photoRef = ref(storage, `achievements/${id}_image.jpg`);
        await deleteObject(photoRef);
      } catch (err) {
        console.warn("Storage image deletion skipped:", err.message);
      }
    }

    showToast("Achievement deleted successfully!", "success");
    loadRecords();
  } catch (err) {
    console.error("Error deleting achievement:", err);
    showToast("Failed to delete achievement record.", "error");
  }
}

function convertFileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
}
