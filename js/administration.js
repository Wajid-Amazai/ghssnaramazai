/* ==========================================================================
   GHSS Nara Amazai Haripur - Administration Page Script
   ========================================================================== */

import { fetchPrincipal, fetchVicePrincipal } from './common.js';

document.addEventListener("DOMContentLoaded", () => {
  loadAdminMessages();
});

/**
 * Fetch and render full Principal and Vice Principal messages
 */
async function loadAdminMessages() {
  // Principal Elements
  const fullPrincipalName = document.getElementById("full-principal-name");
  const fullPrincipalQual = document.getElementById("full-principal-qual");
  const fullPrincipalPhoto = document.getElementById("full-principal-photo");
  const fullPrincipalMsgBody = document.getElementById("full-principal-msg-body");

  // VP Elements
  const fullVpName = document.getElementById("full-vp-name");
  const fullVpQual = document.getElementById("full-vp-qual");
  const fullVpPhoto = document.getElementById("full-vp-photo");
  const fullVpMsgBody = document.getElementById("full-vp-msg-body");

  // Fetch Principal data
  try {
    const principal = await fetchPrincipal();
    if (principal) {
      if (fullPrincipalName) fullPrincipalName.textContent = principal.name;
      if (fullPrincipalQual) fullPrincipalQual.textContent = principal.qualification;
      if (fullPrincipalPhoto && principal.photoURL) fullPrincipalPhoto.src = principal.photoURL;
      if (fullPrincipalMsgBody) fullPrincipalMsgBody.textContent = principal.message;
    }
  } catch (err) {
    console.error("Error fetching principal info:", err);
  }

  // Fetch Vice Principal data
  try {
    const vp = await fetchVicePrincipal();
    if (vp) {
      if (fullVpName) fullVpName.textContent = vp.name;
      if (fullVpQual) fullVpQual.textContent = vp.qualification;
      if (fullVpPhoto && vp.photoURL) fullVpPhoto.src = vp.photoURL;
      if (fullVpMsgBody) fullVpMsgBody.textContent = vp.message;
    }
  } catch (err) {
    console.error("Error fetching vice principal info:", err);
  }
}
