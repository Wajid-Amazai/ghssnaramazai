/* ==========================================================================
   GHSS Nara Amazai Haripur - Contact Page Script
   ========================================================================== */

import { fetchSchoolInfo, showToast } from './common.js';
import { db, isMockMode } from './firebase-config.js';

document.addEventListener("DOMContentLoaded", () => {
  loadContactInfo();
  setupContactForm();
});

/**
 * Fetch and display school contact coordinates
 */
async function loadContactInfo() {
  const addressEl = document.getElementById("contact-address");
  const phoneEl = document.getElementById("contact-phone");
  const emailEl = document.getElementById("contact-email");

  try {
    const info = await fetchSchoolInfo();
    if (info) {
      if (addressEl) addressEl.textContent = info.address;
      if (phoneEl) phoneEl.innerHTML = `${info.phone}<br>Office Hours: 8:00 AM - 2:00 PM`;
      if (emailEl) emailEl.innerHTML = `${info.email}<br>admin@ghssnaraamazai.edu.pk`;
    }
  } catch (err) {
    console.error("Error loading contact coordinates:", err);
  }
}

/**
 * Handle contact form submission
 */
function setupContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("form-name").value;
    const email = document.getElementById("form-email").value;
    const phone = document.getElementById("form-phone").value;
    const message = document.getElementById("form-msg").value;

    const submitBtn = form.querySelector("button[type='submit']");
    const originalBtnText = submitBtn.textContent;

    // Show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

    const messageData = {
      name,
      email,
      phone,
      message,
      createdAt: Date.now()
    };

    try {
      if (isMockMode) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log("Mock saved inquiry:", messageData);
        // Save to mock storage if needed
        const currentMessages = JSON.parse(localStorage.getItem("ghss_contact_messages") || "[]");
        currentMessages.push(messageData);
        localStorage.setItem("ghss_contact_messages", JSON.stringify(currentMessages));
      } else {
        // Save to real Cloud Firestore in a collection named "contactMessages"
        const { collection, addDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
        await addDoc(collection(db, "contactMessages"), messageData);
      }

      showToast("Thank you! Your message has been sent successfully.", "success");
      form.reset();
    } catch (error) {
      console.error("Error saving contact message:", error);
      showToast("Failed to send message. Please try again later.", "error");
    } finally {
      // Restore button state
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
    }
  });
}
