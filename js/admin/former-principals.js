/* ==========================================================================
   GHSS Nara Amazai Haripur - Former Principals Admin Script
   ========================================================================== */

import { isMockMode, db, storage } from '../firebase-config.js';
import { fetchFormerPrincipals, showToast, compressImage } from '../common.js';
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
  const tbody = document.getElementById("former-principals-table-body");
  if (!tbody) return;

  try {
    allRecords = await fetchFormerPrincipals();
    tbody.innerHTML = "";

    if (allRecords && allRecords.length > 0) {
      allRecords.forEach(fp => {
        const row = document.createElement("tr");
        
        row.innerHTML = `
          <td>
            <img src="${fp.photoURL || 'https://placehold.co/100x100/1a3a6b/ffffff?text=Principal'}" alt="${fp.name}" style="width: 50px; height: 50px; border-radius: var(--radius-full); object-fit: cover; border: 1px solid var(--border-color);" onerror="this.src='https://placehold.co/100x100/1a3a6b/ffffff?text=Principal'">
          </td>
          <td style="font-weight: 600; color: var(--text-primary);">${fp.name}</td>
          <td>${fp.servicePeriod}</td>
          <td><span class="badge badge-primary" style="background-color: var(--surface-alt); color: var(--text-primary);">${fp.order}</span></td>
          <td style="text-align: center;">
            <div class="actions-cell" style="justify-content: center;">
              <button class="btn-action edit" data-id="${fp.id}" title="Edit"><i class="fas fa-edit"></i></button>
              <button class="btn-action delete" data-id="${fp.id}" title="Delete"><i class="fas fa-trash-alt"></i></button>
            </div>
          </td>
        `;

        // Action click bindings
        row.querySelector(".edit").addEventListener("click", () => openEditModal(fp));
        row.querySelector(".delete").addEventListener("click", () => deleteRecord(fp.id));

        tbody.appendChild(row);
      });
    } else {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 3rem; color: var(--text-light);">No former principal records found.</td></tr>`;
    }
  } catch (err) {
    console.error("Error loading former principal list:", err);
    tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 3rem; color: var(--error-color);">Failed to load records.</td></tr>`;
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

  // Open Add
  if (openBtn) {
    openBtn.addEventListener("click", () => {
      document.getElementById("modal-title-text").textContent = "Add Former Principal";
      document.getElementById("entry-id").value = "";
      document.getElementById("modal-form").reset();
      clearImagePreview();
      modal.classList.add("active");
    });
  }

  // Close modals
  const closeModal = () => modal.classList.remove("active");
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (cancelBtn) cancelBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  // Modal Image Picker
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

function openEditModal(fp) {
  const modal = document.getElementById("form-modal");
  document.getElementById("modal-title-text").textContent = "Edit Former Principal";
  document.getElementById("entry-id").value = fp.id;
  document.getElementById("entry-name").value = fp.name || "";
  document.getElementById("entry-period").value = fp.servicePeriod || "";
  document.getElementById("entry-order").value = fp.order || "";
  
  clearImagePreview();
  if (fp.photoURL) {
    currentPhotoURL = fp.photoURL;
    showImagePreview(fp.photoURL);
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
    const name = document.getElementById("entry-name").value;
    const servicePeriod = document.getElementById("entry-period").value;
    const order = parseInt(document.getElementById("entry-order").value);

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
        
        const payload = { name, servicePeriod, order, photoURL: finalPhotoURL };
        if (id) {
          // Edit
          mockDb.update("formerPrincipals", id, payload);
        } else {
          // Add
          mockDb.add("formerPrincipals", payload);
        }
      } else {
        // Upload photo to Firebase Storage
        const docId = id || "fp_" + Math.random().toString(36).substr(2, 9);
        
        if (selectedFile) {
          const { ref, uploadBytes, getDownloadURL } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js");
          const storageRef = ref(storage, `formerPrincipals/${docId}_photo.jpg`);
          const uploadSnapshot = await uploadBytes(storageRef, selectedFile);
          finalPhotoURL = await getDownloadURL(uploadSnapshot.ref);
        }

        const payload = { name, servicePeriod, order, photoURL: finalPhotoURL };
        const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
        await setDoc(doc(db, "formerPrincipals", docId), payload);
      }

      showToast("Record saved successfully!", "success");
      document.getElementById("form-modal").classList.remove("active");
      loadRecords();
    } catch (err) {
      console.error("Error saving former principal record:", err);
      showToast("Failed to save record: " + err.message, "error");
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
  if (!confirm("Are you sure you want to delete this former principal record?")) return;

  try {
    if (isMockMode) {
      mockDb.delete("formerPrincipals", id);
    } else {
      const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      await deleteDoc(doc(db, "formerPrincipals", id));
      
      // Optionally delete photo from Firebase Storage
      try {
        const { ref, deleteObject } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js");
        const photoRef = ref(storage, `formerPrincipals/${id}_photo.jpg`);
        await deleteObject(photoRef);
      } catch (err) {
        console.warn("Storage deletion skipped (file might not exist):", err.message);
      }
    }

    showToast("Record deleted successfully!", "success");
    loadRecords();
  } catch (err) {
    console.error("Error deleting former principal record:", err);
    showToast("Failed to delete record.", "error");
  }
}

function convertFileToBase64(file) {
  return compressImage(file);
}
