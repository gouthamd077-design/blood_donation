/**
 * Blood Donation Registration — script.js
 * Handles: navigation, smooth scroll, scroll reveal,
 * form validation, success popup with confetti
 */

/* ============================================================
   1. NAVIGATION — sticky scroll + mobile hamburger
   ============================================================ */
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');
const navLinkItems = document.querySelectorAll('.nav-link');

// Add "scrolled" class to navbar when user scrolls past 20px
window.addEventListener('scroll', () => {
  if (window.scrollY > 20) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
  updateActiveNavLink();
});

// Hamburger toggle for mobile
hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

// Close mobile menu when a link is clicked
navLinkItems.forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
  });
});

/* ============================================================
   2. SMOOTH SCROLL — used by buttons and nav links
   ============================================================ */
/**
 * Scrolls smoothly to the section with the given ID.
 * Exposed globally so inline onclick attributes can call it.
 * @param {string} sectionId
 */
window.scrollToSection = function (sectionId) {
  const target = document.getElementById(sectionId);
  if (!target) return;
  const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 72;
  const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
  window.scrollTo({ top, behavior: 'smooth' });
};

// Intercept all anchor href="#section" clicks
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const id = anchor.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      scrollToSection(id);
    }
  });
});

/* ============================================================
   3. ACTIVE NAV LINK — highlight based on scroll position
   ============================================================ */
const sections = ['home', 'details', 'register', 'emergency', 'search'];

function updateActiveNavLink() {
  const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 72;
  let current = 'home';

  sections.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (window.scrollY >= el.offsetTop - navHeight - 80) {
      current = id;
    }
  });

  navLinkItems.forEach(link => {
    const section = link.getAttribute('data-section');
    link.classList.toggle('active', section === current);
  });
}

/* ============================================================
   4. SCROLL REVEAL — animate elements into view
   ============================================================ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target); // animate once
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

// Apply reveal class to cards and other elements
document.querySelectorAll('.info-card, .form-card, .eligibility-banner, .form-info').forEach(el => {
  el.classList.add('reveal');
  revealObserver.observe(el);
});

/* ============================================================
   5. FORM VALIDATION & SUBMISSION
   ============================================================ */
const form      = document.getElementById('donorForm');
const submitBtn = document.getElementById('submitBtn');

/**
 * Shows an error message under a field and marks it as errored.
 * @param {string} fieldId - The input element's id
 * @param {string} message - Error text to display
 */
function showError(fieldId, message) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById(fieldId + 'Error');
  if (field) {
    field.classList.add('error');
    field.classList.remove('success');
  }
  if (errorEl) errorEl.textContent = message;
}

/**
 * Clears the error state for a field and marks it as valid.
 * @param {string} fieldId
 */
function clearError(fieldId) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById(fieldId + 'Error');
  if (field) {
    field.classList.remove('error');
    field.classList.add('success');
  }
  if (errorEl) errorEl.textContent = '';
}

/**
 * Clears all form validation states.
 */
function clearAllErrors() {
  ['fullName', 'age', 'bloodGroup', 'phone', 'email', 'address', 'consent'].forEach(id => {
    const field = document.getElementById(id);
    const errorEl = document.getElementById(id + 'Error');
    if (field) { field.classList.remove('error', 'success'); }
    if (errorEl) errorEl.textContent = '';
  });
}

/**
 * Validates the entire form.
 * Returns true if valid, false otherwise.
 */
function validateForm() {
  let isValid = true;

  const fullName   = document.getElementById('fullName').value.trim();
  const age        = document.getElementById('age').value.trim();
  const bloodGroup = document.getElementById('bloodGroup').value;
  const phone      = document.getElementById('phone').value.trim();
  const email      = document.getElementById('email').value.trim();
  const address    = document.getElementById('address').value.trim();
  const consent    = document.getElementById('consent').checked;

  // Full Name — required, at least 2 characters, letters and spaces only
  if (!fullName) {
    showError('fullName', 'Full name is required.');
    isValid = false;
  } else if (fullName.length < 2) {
    showError('fullName', 'Name must be at least 2 characters.');
    isValid = false;
  } else if (!/^[a-zA-Z\s'-]+$/.test(fullName)) {
    showError('fullName', 'Name can only contain letters, spaces, hyphens, and apostrophes.');
    isValid = false;
  } else {
    clearError('fullName');
  }

  // Age — required, must be a number, must be 18+, must be ≤ 65
  if (!age) {
    showError('age', 'Age is required.');
    isValid = false;
  } else if (isNaN(Number(age)) || !Number.isInteger(Number(age))) {
    showError('age', 'Please enter a valid whole number for age.');
    isValid = false;
  } else if (Number(age) < 18) {
    showError('age', 'You must be at least 18 years old to donate blood.');
    isValid = false;
  } else if (Number(age) > 65) {
    showError('age', 'Age must be 65 or below for blood donation.');
    isValid = false;
  } else {
    clearError('age');
  }

  // Blood Group — required
  if (!bloodGroup) {
    showError('bloodGroup', 'Please select your blood group.');
    isValid = false;
  } else {
    clearError('bloodGroup');
  }

  // Phone — required, 10 digits (India), or general 7–15 digits
  if (!phone) {
    showError('phone', 'Phone number is required.');
    isValid = false;
  } else if (!/^\+?[\d\s\-()]{7,15}$/.test(phone)) {
    showError('phone', 'Enter a valid phone number (7–15 digits).');
    isValid = false;
  } else if (/^\d+$/.test(phone.replace(/\s/g, '')) && phone.replace(/\D/g, '').length !== 10) {
    // If it's all digits and not 10, show a specific message
    showError('phone', 'Please enter a valid 10-digit phone number.');
    isValid = false;
  } else {
    clearError('phone');
  }

  // Email — required, valid format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    showError('email', 'Email address is required.');
    isValid = false;
  } else if (!emailRegex.test(email)) {
    showError('email', 'Please enter a valid email address.');
    isValid = false;
  } else {
    clearError('email');
  }

  // Address — required, at least 10 characters
  if (!address) {
    showError('address', 'Address is required.');
    isValid = false;
  } else if (address.length < 10) {
    showError('address', 'Please enter a complete address (at least 10 characters).');
    isValid = false;
  } else {
    clearError('address');
  }

  // Consent checkbox — required
  if (!consent) {
    showError('consent', 'You must confirm your consent to proceed.');
    isValid = false;
  } else {
    clearError('consent');
  }

  return isValid;
}

// Real-time validation: clear errors as user types/selects
['fullName', 'age', 'bloodGroup', 'phone', 'email', 'address'].forEach(id => {
  const field = document.getElementById(id);
  if (!field) return;
  const event = field.tagName === 'SELECT' ? 'change' : 'input';
  field.addEventListener(event, () => {
    const errorEl = document.getElementById(id + 'Error');
    if (errorEl && errorEl.textContent) {
      // Re-run full validation silently to update only this field's state
      // (simpler: just clear if non-empty)
      if (field.value.trim()) {
        field.classList.remove('error');
        errorEl.textContent = '';
      }
    }
  });
});

document.getElementById('consent').addEventListener('change', () => {
  const errorEl = document.getElementById('consentError');
  if (errorEl) errorEl.textContent = '';
});

// Form submit handler
form.addEventListener('submit', (e) => {
  e.preventDefault();
  clearAllErrors();

  if (!validateForm()) {
    // Scroll to first error field
    const firstError = form.querySelector('.error');
    if (firstError) {
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 72;
      const top = firstError.getBoundingClientRect().top + window.scrollY - navH - 20;
      window.scrollTo({ top, behavior: 'smooth' });
      firstError.focus();
    }
    return;
  }

  // Capture form values BEFORE reset so popup and storage can use them
  const capturedDonor = {
    name:         document.getElementById('fullName').value.trim(),
    age:          document.getElementById('age').value.trim(),
    bloodGroup:   document.getElementById('bloodGroup').value,
    phone:        document.getElementById('phone').value.trim(),
    email:        document.getElementById('email').value.trim(),
    address:      document.getElementById('address').value.trim(),
    registeredAt: new Date().toISOString(),
  };

  // Simulate async submission with brief loading state
  submitBtn.classList.add('loading');
  const btnText = submitBtn.querySelector('.btn-submit-text');
  const btnIcon = submitBtn.querySelector('.btn-submit-icon');
  btnText.textContent = 'Submitting...';
  btnIcon.textContent = '⏳';

  setTimeout(() => {
    submitBtn.classList.remove('loading');
    btnText.textContent = 'Register as Donor';
    btnIcon.textContent = '🩸';
    saveDonor(capturedDonor);   // persist to localStorage
    showSuccessPopup(capturedDonor);
    form.reset();
    clearAllErrors();
  }, 1200);
});

/* ============================================================
   6. SUCCESS POPUP
   ============================================================ */
/**
 * Shows the success popup with donor's information summary.
 * @param {Object} donor - captured donor data before form reset
 */
function showSuccessPopup(donor) {
  const name       = donor.name;
  const bloodGroup = donor.bloodGroup;
  const phone      = donor.phone;
  const email      = donor.email;

  // Populate dynamic content
  document.getElementById('donorName').textContent = name || 'Hero';

  const detailsEl = document.getElementById('popupDetails');
  detailsEl.innerHTML = `
    <div class="popup-detail-row">
      <span class="detail-key">Name</span>
      <span class="detail-val">${escapeHtml(name)}</span>
    </div>
    <div class="popup-detail-row">
      <span class="detail-key">Blood Group</span>
      <span class="detail-val">${escapeHtml(bloodGroup)}</span>
    </div>
    <div class="popup-detail-row">
      <span class="detail-key">Phone</span>
      <span class="detail-val">${escapeHtml(phone)}</span>
    </div>
    <div class="popup-detail-row">
      <span class="detail-key">Email</span>
      <span class="detail-val">${escapeHtml(email)}</span>
    </div>
  `;
  detailsEl.classList.add('visible');

  // Spawn confetti dots
  spawnConfetti();

  // Show overlay with animation
  const overlay = document.getElementById('popupOverlay');
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';

  // Focus close button for accessibility
  setTimeout(() => {
    document.getElementById('popupCloseBtn').focus();
  }, 500);
}

/**
 * Closes the success popup.
 * Exposed globally for the onclick attribute on the close button.
 */
window.closePopup = function () {
  const overlay = document.getElementById('popupOverlay');
  overlay.classList.remove('active');
  document.body.style.overflow = '';

  // Clear confetti after animation
  setTimeout(() => {
    const confettiEl = document.getElementById('popupConfetti');
    confettiEl.innerHTML = '';
    document.getElementById('popupDetails').classList.remove('visible');
  }, 400);
};

// Close popup on overlay click (outside card)
document.getElementById('popupOverlay').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closePopup();
});

// Close popup on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePopup();
});

/**
 * Spawns colorful confetti dots inside the popup.
 */
function spawnConfetti() {
  const container = document.getElementById('popupConfetti');
  container.innerHTML = '';
  const colors = ['#ef4444', '#f87171', '#fca5a5', '#ffffff', '#fde68a', '#86efac', '#93c5fd'];
  const count  = 28;

  for (let i = 0; i < count; i++) {
    const dot = document.createElement('div');
    dot.className = 'confetti-dot';
    dot.style.cssText = `
      left: ${Math.random() * 100}%;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      width: ${4 + Math.random() * 8}px;
      height: ${4 + Math.random() * 8}px;
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      animation-delay: ${Math.random() * 0.6}s;
      animation-duration: ${1.2 + Math.random() * 0.8}s;
    `;
    container.appendChild(dot);
  }
}

/* ============================================================
   7. UTILITIES
   ============================================================ */
/**
 * Escapes HTML special characters to prevent XSS in popup.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ============================================================
   8. DONOR STORAGE — localStorage helpers
   ============================================================ */
const STORAGE_KEY = 'lifedrop_donors';

/**
 * Returns all stored donors as an array.
 * @returns {Array<Object>}
 */
function getDonors() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

/**
 * Saves a new donor object to localStorage.
 * @param {Object} donor
 */
function saveDonor(donor) {
  const donors = getDonors();
  donors.unshift(donor); // newest first
  localStorage.setItem(STORAGE_KEY, JSON.stringify(donors));
  updateDonorCount();
}

/**
 * Updates the live total donor count badge in the search section.
 */
function updateDonorCount() {
  const count = getDonors().length;
  const el = document.getElementById('totalDonorCount');
  if (el) el.textContent = count;
}

// Initialise count on page load
updateDonorCount();

/* ============================================================
   9. DONOR SEARCH
   ============================================================ */
/**
 * Searches stored donors by blood group and renders result cards.
 * Exposed globally for the onclick attribute on the search button.
 */
window.searchDonors = function () {
  const query   = document.getElementById('searchBloodGroup').value.trim();
  const donors  = getDonors();
  const results = query
    ? donors.filter(d => d.bloodGroup === query)
    : donors;

  renderSearchResults(results, query);
};

/**
 * Renders donor result cards (or appropriate empty/no-match states).
 * @param {Array<Object>} results
 * @param {string} query - the blood group filter applied
 */
function renderSearchResults(results, query) {
  const container = document.getElementById('searchResults');

  // No donors registered at all
  if (getDonors().length === 0) {
    container.innerHTML = `
      <div class="search-empty">
        <div class="empty-icon">📋</div>
        <h3>No donors registered yet</h3>
        <p>Be the first! Fill in the registration form above to join the donor directory.</p>
      </div>`;
    return;
  }

  // Donors exist but none match the filter
  if (results.length === 0) {
    container.innerHTML = `
      <div class="search-empty">
        <div class="empty-icon">😔</div>
        <h3>No donors found for ${escapeHtml(query)}</h3>
        <p>There are no registered donors with blood group <strong style="color:#f87171">${escapeHtml(query)}</strong> yet. Try a different group or check back later.</p>
      </div>`;
    return;
  }

  // Build label text
  const label = query
    ? `<strong>${results.length}</strong> donor${results.length !== 1 ? 's' : ''} with blood group <strong style="color:#f87171">${escapeHtml(query)}</strong>`
    : `<strong>${results.length}</strong> registered donor${results.length !== 1 ? 's' : ''}`;

  // Build cards HTML
  const cardsHtml = results.map(donor => {
    const initials = donor.name
      .split(' ')
      .map(w => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

    // Extract a rough city/locality hint from address (last line before PIN)
    const addressLines = donor.address.split(/[\n,]/).map(s => s.trim()).filter(Boolean);
    const locationHint = addressLines.length > 1
      ? addressLines[addressLines.length - 1]
      : addressLines[0] || '—';

    const date = new Date(donor.registeredAt);
    const dateStr = date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

    return `
      <div class="donor-card">
        <div class="donor-card-top">
          <div class="donor-avatar">${escapeHtml(initials)}</div>
          <span class="donor-blood-badge">${escapeHtml(donor.bloodGroup)}</span>
        </div>
        <div class="donor-name">${escapeHtml(donor.name)}</div>
        <div class="donor-meta">
          <div class="donor-meta-row">
            <span>📱</span>
            <span>${escapeHtml(donor.phone)}</span>
          </div>
          <div class="donor-meta-row">
            <span>✉️</span>
            <span>${escapeHtml(donor.email)}</span>
          </div>
          <div class="donor-meta-row">
            <span>📍</span>
            <span>${escapeHtml(locationHint)}</span>
          </div>
        </div>
        <div class="donor-card-footer">Registered on ${dateStr}</div>
      </div>`;
  }).join('');

  container.innerHTML = `
    <div class="results-header">
      <p class="results-title">Showing ${label}</p>
      <button class="results-clear-btn" onclick="clearSearch()">Clear results</button>
    </div>
    <div class="donor-cards-grid">${cardsHtml}</div>`;
}

/**
 * Resets the search back to the default empty state.
 */
window.clearSearch = function () {
  document.getElementById('searchBloodGroup').value = '';
  document.getElementById('searchResults').innerHTML = `
    <div class="search-empty" id="searchEmpty">
      <div class="empty-icon">🔍</div>
      <h3>Search for donors above</h3>
      <p>Select a blood group and click Search to find registered donors in our database.</p>
    </div>`;
};

// Also allow pressing Enter in the search dropdown to trigger search
document.getElementById('searchBloodGroup').addEventListener('keydown', e => {
  if (e.key === 'Enter') searchDonors();
});

/* ============================================================
   10. EMERGENCY REQUESTS — localStorage helpers
   ============================================================ */
const REQ_STORAGE_KEY = 'lifedrop_requests';

/**
 * Returns all active (unfulfilled) requests.
 * @returns {Array<Object>}
 */
function getRequests() {
  try {
    return JSON.parse(localStorage.getItem(REQ_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

/**
 * Persists the requests array.
 * @param {Array<Object>} requests
 */
function saveRequests(requests) {
  localStorage.setItem(REQ_STORAGE_KEY, JSON.stringify(requests));
  updateActiveRequestCount();
}

/**
 * Updates the live active request count badge.
 */
function updateActiveRequestCount() {
  const count = getRequests().length;
  const countEl = document.getElementById('activeRequestCount');
  const pluralEl = document.getElementById('activeRequestPlural');
  if (countEl) countEl.textContent = count;
  if (pluralEl) pluralEl.textContent = count === 1 ? '' : 's';
  // Show/hide the badge
  const badge = document.getElementById('activeRequestsBadge');
  if (badge) badge.style.display = count === 0 ? 'none' : 'inline-flex';
}

// Initialize on page load
updateActiveRequestCount();
renderEmergencyCards();

/* ============================================================
   11. EMERGENCY FORM — toggle + submit
   ============================================================ */
/**
 * Toggles the post-request form open/closed.
 * Exposed globally for inline onclick.
 */
window.toggleRequestForm = function () {
  const wrap = document.getElementById('requestFormWrap');
  const btn  = document.getElementById('toggleRequestFormBtn');
  const isOpen = wrap.classList.contains('open');
  wrap.classList.toggle('open', !isOpen);
  btn.classList.toggle('active', !isOpen);
  if (!isOpen) {
    // Scroll the form into view
    setTimeout(() => {
      wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
  }
};

// Request form submission
document.getElementById('requestForm').addEventListener('submit', e => {
  e.preventDefault();
  if (!validateRequestForm()) return;

  const newRequest = {
    id:         Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    bloodGroup: document.getElementById('reqBloodGroup').value,
    units:      document.getElementById('reqUnits').value,
    patient:    document.getElementById('reqPatient').value.trim(),
    contact:    document.getElementById('reqContact').value.trim(),
    location:   document.getElementById('reqLocation').value.trim(),
    note:       document.getElementById('reqNote').value.trim(),
    postedAt:   new Date().toISOString(),
  };

  const requests = getRequests();
  requests.unshift(newRequest);
  saveRequests(requests);
  renderEmergencyCards();

  // Reset and close form
  document.getElementById('requestForm').reset();
  clearRequestFormErrors();
  toggleRequestForm();
});

/**
 * Validates the emergency request form.
 * @returns {boolean}
 */
function validateRequestForm() {
  let isValid = true;
  clearRequestFormErrors();

  if (!document.getElementById('reqBloodGroup').value) {
    showReqError('reqBloodGroup', 'Please select a blood group.');
    isValid = false;
  }
  const patient = document.getElementById('reqPatient').value.trim();
  if (!patient) {
    showReqError('reqPatient', 'Patient/contact name is required.');
    isValid = false;
  }
  const contact = document.getElementById('reqContact').value.trim();
  if (!contact) {
    showReqError('reqContact', 'Contact number is required.');
    isValid = false;
  } else if (!/^\+?[\d\s\-()]{7,15}$/.test(contact)) {
    showReqError('reqContact', 'Enter a valid phone number.');
    isValid = false;
  }
  const location = document.getElementById('reqLocation').value.trim();
  if (!location) {
    showReqError('reqLocation', 'Hospital / location is required.');
    isValid = false;
  }
  return isValid;
}

function showReqError(fieldId, msg) {
  const field = document.getElementById(fieldId);
  const errEl = document.getElementById(fieldId + 'Error');
  if (field) { field.classList.add('error'); field.classList.remove('success'); }
  if (errEl) errEl.textContent = msg;
}

function clearRequestFormErrors() {
  ['reqBloodGroup', 'reqPatient', 'reqContact', 'reqLocation'].forEach(id => {
    const field = document.getElementById(id);
    const errEl = document.getElementById(id + 'Error');
    if (field) { field.classList.remove('error', 'success'); }
    if (errEl) errEl.textContent = '';
  });
}

/* ============================================================
   12. EMERGENCY CARDS — render, fulfill, remove
   ============================================================ */
/**
 * Renders all active emergency request cards.
 */
function renderEmergencyCards() {
  const wrap    = document.getElementById('emergencyCardsWrap');
  const requests = getRequests();

  if (requests.length === 0) {
    wrap.innerHTML = `
      <div class="search-empty" id="emergencyEmpty">
        <div class="empty-icon">🏥</div>
        <h3>No active emergency requests</h3>
        <p>When someone posts an urgent blood need, it will appear here for donors to respond to.</p>
      </div>`;
    return;
  }

  const cardsHtml = requests.map(req => {
    const postedAt  = new Date(req.postedAt);
    const timeAgo   = formatTimeAgo(postedAt);
    const noteHtml  = req.note
      ? `<div class="req-note">"${escapeHtml(req.note)}"</div>`
      : '';

    return `
      <div class="req-card urgent-glow" id="req-${escapeHtml(req.id)}">
        <div class="req-card-top">
          <div class="req-blood-badge">
            <span class="req-blood-pill">${escapeHtml(req.bloodGroup)}</span>
            <span class="req-units-pill">${escapeHtml(req.units)} unit${req.units === '1' ? '' : 's'}</span>
          </div>
          <span class="req-time">${timeAgo}</span>
        </div>
        <div class="req-patient">${escapeHtml(req.patient)}</div>
        <div class="req-meta">
          <div class="req-meta-row">
            <span>📍</span>
            <span>${escapeHtml(req.location)}</span>
          </div>
          <div class="req-meta-row">
            <span>📱</span>
            <span>${escapeHtml(req.contact)}</span>
          </div>
        </div>
        ${noteHtml}
        <div class="req-card-footer">
          <button class="btn-fulfill" onclick="fulfillRequest('${escapeHtml(req.id)}')">
            ✓ Mark as Fulfilled
          </button>
          <button class="btn-remove" onclick="removeRequest('${escapeHtml(req.id)}')" title="Remove request">
            ✕
          </button>
        </div>
      </div>`;
  }).join('');

  wrap.innerHTML = `<div class="emergency-grid">${cardsHtml}</div>`;
}

/**
 * Marks a request as fulfilled — plays a brief animation then removes it.
 * Exposed globally for inline onclick.
 * @param {string} id
 */
window.fulfillRequest = function (id) {
  const cardEl = document.getElementById('req-' + id);
  if (cardEl) {
    // Visual feedback before removal
    cardEl.style.transition = 'transform 0.3s ease, opacity 0.4s ease';
    cardEl.style.transform = 'scale(0.95)';
    cardEl.style.opacity   = '0';
    setTimeout(() => {
      const requests = getRequests().filter(r => r.id !== id);
      saveRequests(requests);
      renderEmergencyCards();
    }, 380);
  }
};

/**
 * Silently removes a request without the fulfilled animation.
 * Exposed globally for inline onclick.
 * @param {string} id
 */
window.removeRequest = function (id) {
  const requests = getRequests().filter(r => r.id !== id);
  saveRequests(requests);
  renderEmergencyCards();
};

/* ============================================================
   13. TIME HELPERS
   ============================================================ */
/**
 * Returns a human-readable "time ago" string.
 * @param {Date} date
 * @returns {string}
 */
function formatTimeAgo(date) {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000); // seconds
  if (diff < 60)                    return 'just now';
  if (diff < 3600)                  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400)                 return `${Math.floor(diff / 3600)}h ago`;
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}
