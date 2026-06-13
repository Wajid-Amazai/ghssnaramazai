/* ==========================================================================
   GHSS Nara Amazai Haripur - School Info Admin Script
   ========================================================================== */

import { isMockMode, db } from '../firebase-config.js';
import { fetchSchoolInfo, showToast } from '../common.js';
import { mockDb } from '../mock-db.js';

document.addEventListener("DOMContentLoaded", () => {
  loadSchoolInfoForm();
  setupSchoolInfoSubmit();
});

/**
 * Fetch school info and populate form fields
 */
async function loadSchoolInfoForm() {
  try {
    const info = await fetchSchoolInfo();
    if (info) {
      document.getElementById("info-name").value = info.name || "";
      document.getElementById("info-slogan").value = info.slogan || "";
      document.getElementById("info-address").value = info.address || "";
      document.getElementById("info-phone").value = info.phone || "";
      document.getElementById("info-email").value = info.email || "";
      document.getElementById("info-students").value = info.totalStudents || "";
      document.getElementById("info-teachers").value = info.totalTeachers || "";
      document.getElementById("info-classes").value = info.classesOffered || "";
      document.getElementById("info-year").value = info.establishmentYear || "";
    }
  } catch (err) {
    console.error("Error pre-populating School Info settings form:", err);
    showToast("Failed to load school info settings.", "error");
  }
}

/**
 * Handle settings form submission
 */
function setupSchoolInfoSubmit() {
  const form = document.getElementById("school-info-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("info-name").value;
    const slogan = document.getElementById("info-slogan").value;
    const address = document.getElementById("info-address").value;
    const phone = document.getElementById("info-phone").value;
    const email = document.getElementById("info-email").value;
    const totalStudents = document.getElementById("info-students").value;
    const totalTeachers = document.getElementById("info-teachers").value;
    const classesOffered = document.getElementById("info-classes").value;
    const establishmentYear = document.getElementById("info-year").value;

    const submitBtn = form.querySelector("button[type='submit']");
    const originalText = submitBtn.innerHTML;

    // Loading State
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

    const updatedData = {
      name, slogan, address, phone, email,
      totalStudents, totalTeachers, classesOffered, establishmentYear
    };

    try {
      if (isMockMode) {
        // Save to Mock Database
        await new Promise(resolve => setTimeout(resolve, 800));
        mockDb.set("schoolInfo", updatedData);
      } else {
        // Save to real Firestore in document `schoolInfo/general`
        const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
        await setDoc(doc(db, "schoolInfo", "general"), updatedData);
      }

      showToast("School Info updated successfully!", "success");
    } catch (err) {
      console.error("Error saving School Info settings:", err);
      showToast("Failed to save School Info settings.", "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });
}
