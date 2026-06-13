/* ==========================================================================
   GHSS Nara Amazai Haripur - Books & Notes Admin Script
   ========================================================================== */

import { isMockMode, db, storage } from '../firebase-config.js';
import { fetchBooksNotes, showToast } from '../common.js';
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
  const tbody = document.getElementById("books-table-body");
  if (!tbody) return;

  try {
    allRecords = await fetchBooksNotes();
    tbody.innerHTML = "";

    if (allRecords && allRecords.length > 0) {
      allRecords.forEach(book => {
        const row = document.createElement("tr");

        let badgeClass = "badge-primary";
        if (book.type === "Notes") badgeClass = "badge-success";
        else if (book.type === "Assignments") badgeClass = "badge-accent";
        else if (book.type === "PastPapers") badgeClass = "badge-important";
        
        row.innerHTML = `
          <td style="font-weight: 600; color: var(--text-primary);">${book.title}</td>
          <td>${book.subject}</td>
          <td>Class ${book.class}</td>
          <td><span class="badge ${badgeClass}">${book.type}</span></td>
          <td style="font-family: monospace; font-size: 0.85rem;">${book.fileName || 'N/A'}</td>
          <td style="text-align: center;">
            <div class="actions-cell" style="justify-content: center;">
              <button class="btn-action edit" data-id="${book.id}" title="Edit"><i class="fas fa-edit"></i></button>
              <button class="btn-action delete" data-id="${book.id}" title="Delete"><i class="fas fa-trash-alt"></i></button>
            </div>
          </td>
        `;

        row.querySelector(".edit").addEventListener("click", () => openEditModal(book));
        row.querySelector(".delete").addEventListener("click", () => deleteRecord(book.id));

        tbody.appendChild(row);
      });
    } else {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 3rem; color: var(--text-light);">No course documents uploaded yet.</td></tr>`;
    }
  } catch (err) {
    console.error("Error loading books settings list:", err);
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 3rem; color: var(--error-color);">Failed to load documents list.</td></tr>`;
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
      document.getElementById("modal-title-text").textContent = "Upload Document";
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

function openEditModal(book) {
  const modal = document.getElementById("form-modal");
  document.getElementById("modal-title-text").textContent = "Edit Document Settings";
  document.getElementById("entry-id").value = book.id;
  document.getElementById("entry-title").value = book.title || "";
  document.getElementById("entry-subject").value = book.subject || "";
  document.getElementById("entry-class").value = book.class || "";
  document.getElementById("entry-type").value = book.type || "";
  
  clearFilePreview();
  if (book.fileName) {
    currentFileName = book.fileName;
    currentPdfURL = book.pdfURL;
    document.getElementById("current-filename-label").textContent = `Current File: ${book.fileName}`;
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
    const subject = document.getElementById("entry-subject").value;
    const targetClass = document.getElementById("entry-class").value;
    const type = document.getElementById("entry-type").value;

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
        
        const payload = { title, class: targetClass, subject, type, pdfURL: finalPdfURL, fileName: finalFileName };
        if (id) {
          mockDb.update("booksNotes", id, payload);
        } else {
          mockDb.add("booksNotes", payload);
        }
      } else {
        // Upload PDF to Firebase Storage
        const docId = id || "bn_" + Math.random().toString(36).substr(2, 9);
        
        if (selectedFile) {
          const { ref, uploadBytes, getDownloadURL } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js");
          // Determine storage folder based on type
          const folder = type.toLowerCase();
          const storageRef = ref(storage, `${folder}/${docId}_${finalFileName}`);
          const uploadSnapshot = await uploadBytes(storageRef, selectedFile);
          finalPdfURL = await getDownloadURL(uploadSnapshot.ref);
        }

        const payload = { title, class: targetClass, subject, type, pdfURL: finalPdfURL, fileName: finalFileName, createdAt: Date.now() };
        const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
        await setDoc(doc(db, "booksNotes", docId), payload);
      }

      showToast("Document saved successfully!", "success");
      document.getElementById("form-modal").classList.remove("active");
      loadRecords();
    } catch (err) {
      console.error("Error saving book record:", err);
      showToast("Failed to save book record: " + err.message, "error");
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
  if (!confirm("Are you sure you want to permanently delete this course document?")) return;

  try {
    if (isMockMode) {
      mockDb.delete("booksNotes", id);
    } else {
      // Find the record to get its filename/type for storage deletion
      const bookRecord = allRecords.find(b => b.id === id);
      
      const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      await deleteDoc(doc(db, "booksNotes", id));
      
      if (bookRecord && bookRecord.fileName) {
        try {
          const { ref, deleteObject } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js");
          const folder = (bookRecord.type || "books").toLowerCase();
          const fileRef = ref(storage, `${folder}/${id}_${bookRecord.fileName}`);
          await deleteObject(fileRef);
        } catch (err) {
          console.warn("Storage document deletion skipped:", err.message);
        }
      }
    }

    showToast("Document deleted successfully!", "success");
    loadRecords();
  } catch (err) {
    console.error("Error deleting book record:", err);
    showToast("Failed to delete document.", "error");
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
