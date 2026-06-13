/* ==========================================================================
   GHSS Nara Amazai Haripur - Staff Directory Admin Script
   ========================================================================== */

import { isMockMode, db, storage } from '../firebase-config.js';
import { fetchStaff, showToast, compressImage } from '../common.js';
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
  const tbody = document.getElementById("staff-table-body");
  if (!tbody) return;

  try {
    allRecords = await fetchStaff();
    tbody.innerHTML = "";

    if (allRecords && allRecords.length > 0) {
      allRecords.forEach(staff => {
        const row = document.createElement("tr");
        
        row.innerHTML = `
          <td>
            <img src="${staff.photoURL || 'https://placehold.co/100x100/1a3a6b/ffffff?text=Teacher'}" alt="${staff.name}" style="width: 50px; height: 50px; border-radius: var(--radius-full); object-fit: cover; border: 1px solid var(--border-color);" onerror="this.src='https://placehold.co/100x100/1a3a6b/ffffff?text=Teacher'">
          </td>
          <td style="font-weight: 600; color: var(--text-primary);">${staff.name}</td>
          <td><span class="badge badge-accent" style="font-size: 0.75rem; padding: 0.25rem 0.6rem;">${staff.designation}</span></td>
          <td>${staff.qualification}</td>
          <td>${staff.subject || 'General'}</td>
          <td style="text-align: center;">
            <div class="actions-cell" style="justify-content: center;">
              <button class="btn-action edit" data-id="${staff.id}" title="Edit"><i class="fas fa-edit"></i></button>
              <button class="btn-action delete" data-id="${staff.id}" title="Delete"><i class="fas fa-trash-alt"></i></button>
            </div>
          </td>
        `;

        row.querySelector(".edit").addEventListener("click", () => openEditModal(staff));
        row.querySelector(".delete").addEventListener("click", () => deleteRecord(staff.id));

        tbody.appendChild(row);
      });
    } else {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 3rem; color: var(--text-light);">No staff records found.</td></tr>`;
    }
  } catch (err) {
    console.error("Error loading staff directory list:", err);
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 3rem; color: var(--error-color);">Failed to load staff list.</td></tr>`;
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
      document.getElementById("modal-title-text").textContent = "Add Staff Member";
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

function openEditModal(staff) {
  const modal = document.getElementById("form-modal");
  document.getElementById("modal-title-text").textContent = "Edit Staff Member";
  document.getElementById("entry-id").value = staff.id;
  document.getElementById("entry-name").value = staff.name || "";
  document.getElementById("entry-desig").value = staff.designation || "";
  document.getElementById("entry-qual").value = staff.qualification || "";
  document.getElementById("entry-subject").value = staff.subject || "";
  
  clearImagePreview();
  if (staff.photoURL) {
    currentPhotoURL = staff.photoURL;
    showImagePreview(staff.photoURL);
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
    const designation = document.getElementById("entry-desig").value;
    const qualification = document.getElementById("entry-qual").value;
    const subject = document.getElementById("entry-subject").value;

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
        
        const payload = { name, designation, qualification, subject, photoURL: finalPhotoURL };
        if (id) {
          mockDb.update("staff", id, payload);
        } else {
          mockDb.add("staff", payload);
        }
      } else {
        const docId = id || "s_" + Math.random().toString(36).substr(2, 9);
        
        if (selectedFile) {
          const { ref, uploadBytes, getDownloadURL } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js");
          const storageRef = ref(storage, `staff/${docId}_photo.jpg`);
          const uploadSnapshot = await uploadBytes(storageRef, selectedFile);
          finalPhotoURL = await getDownloadURL(uploadSnapshot.ref);
        }

        const payload = { name, designation, qualification, subject, photoURL: finalPhotoURL, createdAt: Date.now() };
        const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
        await setDoc(doc(db, "staff", docId), payload);
      }

      showToast("Staff member saved successfully!", "success");
      document.getElementById("form-modal").classList.remove("active");
      loadRecords();
    } catch (err) {
      console.error("Error saving staff record:", err);
      showToast("Failed to save staff record: " + err.message, "error");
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
  if (!confirm("Are you sure you want to delete this staff member from the directory?")) return;

  try {
    if (isMockMode) {
      mockDb.delete("staff", id);
    } else {
      const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      await deleteDoc(doc(db, "staff", id));
      
      try {
        const { ref, deleteObject } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js");
        const photoRef = ref(storage, `staff/${id}_photo.jpg`);
        await deleteObject(photoRef);
      } catch (err) {
        console.warn("Storage deletion skipped:", err.message);
      }
    }

    showToast("Staff member deleted successfully!", "success");
    loadRecords();
  } catch (err) {
    console.error("Error deleting staff record:", err);
    showToast("Failed to delete staff record.", "error");
  }
}

function convertFileToBase64(file) {
  return compressImage(file);
}
