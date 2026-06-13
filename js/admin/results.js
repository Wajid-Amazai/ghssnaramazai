/* ==========================================================================
   GHSS Nara Amazai Haripur - Exam Results Admin Script
   ========================================================================== */

import { isMockMode, db, storage } from '../firebase-config.js';
import { fetchResults, showToast } from '../common.js';
import { mockDb } from '../mock-db.js';

let allRecords = [];
let selectedFile = null;
let currentPdfURL = "";
let currentFileName = "";

document.addEventListener("DOMContentLoaded", () => {
  loadRecords();
  setupModalEvents();
  setupFormSubmit();
});

/**
 * Fetch and render table records
 */
async function loadRecords() {
  const tbody = document.getElementById("results-table-body");
  if (!tbody) return;

  try {
    allRecords = await fetchResults();
    tbody.innerHTML = "";

    if (allRecords && allRecords.length > 0) {
      allRecords.forEach(res => {
        const row = document.createElement("tr");

        row.innerHTML = `
          <td style="font-weight: 600; color: var(--text-primary);">${res.title}</td>
          <td>Class ${res.class}</td>
          <td style="font-family: monospace; font-size: 0.85rem;">${res.fileName || 'N/A'}</td>
          <td style="text-align: center;">
            <div class="actions-cell" style="justify-content: center;">
              <button class="btn-action edit" data-id="${res.id}" title="Edit"><i class="fas fa-edit"></i></button>
              <button class="btn-action delete" data-id="${res.id}" title="Delete"><i class="fas fa-trash-alt"></i></button>
            </div>
          </td>
        `;

        row.querySelector(".edit").addEventListener("click", () => openEditModal(res));
        row.querySelector(".delete").addEventListener("click", () => deleteRecord(res.id));

        tbody.appendChild(row);
      });
    } else {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 3rem; color: var(--text-light);">No exam results sheets uploaded yet.</td></tr>`;
    }
  } catch (err) {
    console.error("Error loading results list:", err);
    tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 3rem; color: var(--error-color);">Failed to load results list.</td></tr>`;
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

  if (openBtn) {
    openBtn.addEventListener("click", () => {
      document.getElementById("modal-title-text").textContent = "Upload Results Sheet";
      document.getElementById("entry-id").value = "";
      document.getElementById("modal-form").reset();
      clearFilePreview();
      modal.classList.add("active");
    });
  }

  const closeModal = () => modal.classList.remove("active");
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (cancelBtn) cancelBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  // Modal File Picker
  uploadZone.addEventListener("click", () => {
    fileInput.click();
  });

  fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== "application/pdf") {
        showToast("Only PDF documents are allowed!", "error");
        fileInput.value = "";
        return;
      }
      
      selectedFile = file;
      document.getElementById("file-label-text").innerHTML = `<i class="fas fa-check" style="color: var(--success-color);"></i> Selected: ${file.name}`;
      document.getElementById("current-filename-label").textContent = `Size: ${(file.size / 1024 / 1024).toFixed(2)} MB`;
    }
  });
}

function openEditModal(res) {
  const modal = document.getElementById("form-modal");
  document.getElementById("modal-title-text").textContent = "Edit Results Sheet Settings";
  document.getElementById("entry-id").value = res.id;
  document.getElementById("entry-title").value = res.title || "";
  document.getElementById("entry-class").value = res.class || "";
  
  clearFilePreview();
  if (res.fileName) {
    currentFileName = res.fileName;
    currentPdfURL = res.pdfURL;
    document.getElementById("current-filename-label").textContent = `Current File: ${res.fileName}`;
  }
  
  modal.classList.add("active");
}

function clearFilePreview() {
  selectedFile = null;
  currentPdfURL = "";
  currentFileName = "";
  document.getElementById("file-label-text").textContent = "Choose PDF Document";
  document.getElementById("current-filename-label").textContent = "";
  const input = document.getElementById("entry-file-input");
  if (input) input.value = "";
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
    const targetClass = document.getElementById("entry-class").value;

    const submitBtn = document.getElementById("save-modal-btn");
    const originalText = submitBtn.textContent;

    // Check if new file is selected, or if we have an existing one (for edits)
    if (!id && !selectedFile) {
      showToast("Please upload a PDF file!", "warning");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Uploading...";

    try {
      let finalPdfURL = currentPdfURL;
      let finalFileName = selectedFile ? selectedFile.name : currentFileName;

      if (isMockMode) {
        if (selectedFile) {
          // In mock mode, base64 encodes PDF for local downloads
          finalPdfURL = await convertFileToBase64(selectedFile);
        } else if (!finalPdfURL) {
          // Default fallback
          finalPdfURL = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";
        }
        
        const payload = { title, class: targetClass, pdfURL: finalPdfURL, fileName: finalFileName };
        if (id) {
          mockDb.update("results", id, payload);
        } else {
          mockDb.add("results", payload);
        }
      } else {
        // Upload PDF to Firebase Storage
        const docId = id || "res_" + Math.random().toString(36).substr(2, 9);
        
        if (selectedFile) {
          const { ref, uploadBytes, getDownloadURL } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js");
          const storageRef = ref(storage, `results/${docId}_${finalFileName}`);
          const uploadSnapshot = await uploadBytes(storageRef, selectedFile);
          finalPdfURL = await getDownloadURL(uploadSnapshot.ref);
        }

        const payload = { title, class: targetClass, pdfURL: finalPdfURL, fileName: finalFileName, createdAt: Date.now() };
        const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
        await setDoc(doc(db, "results", docId), payload);
      }

      showToast("Results sheet saved successfully!", "success");
      document.getElementById("form-modal").classList.remove("active");
      loadRecords();
    } catch (err) {
      console.error("Error saving results record:", err);
      showToast("Failed to save results record: " + err.message, "error");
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
  if (!confirm("Are you sure you want to permanently delete this exam results sheet?")) return;

  try {
    if (isMockMode) {
      mockDb.delete("results", id);
    } else {
      // Find the record to get its filename for storage deletion
      const resultsRecord = allRecords.find(r => r.id === id);
      
      const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      await deleteDoc(doc(db, "results", id));
      
      if (resultsRecord && resultsRecord.fileName) {
        try {
          const { ref, deleteObject } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js");
          const fileRef = ref(storage, `results/${id}_${resultsRecord.fileName}`);
          await deleteObject(fileRef);
        } catch (err) {
          console.warn("Storage document deletion skipped:", err.message);
        }
      }
    }

    showToast("Results sheet deleted successfully!", "success");
    loadRecords();
  } catch (err) {
    console.error("Error deleting results record:", err);
    showToast("Failed to delete results sheet.", "error");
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
