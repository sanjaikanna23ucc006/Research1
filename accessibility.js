/**
 * ACCESSIBLE STARTUP & INCUBATION PORTAL
 * Accessibility Features JavaScript
 * 
 * Features:
 * - Font size controls (D1.1, D1.6)
 * - High contrast mode toggle (D1.6)
 * - Mobile navigation (D1.7)
 * - Keyboard navigation support (D1.1)
 * - Form validation (D1.4)
 */

document.addEventListener('DOMContentLoaded', function () {
  // Initialize all accessibility features
  initFontSizeControls();
  initContrastToggle();
  initMobileNav();
  initSkipLink();
  initFormValidation();
  initAudioButtons();
  loadUserPreferences();
});

/**
 * Font Size Controls
 * Allows users to increase/decrease text size
 */
function initFontSizeControls() {
  const fontBtns = document.querySelectorAll('.font-size-btn');

  fontBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      const size = this.getAttribute('data-size');
      setFontSize(size);

      // Update aria-pressed states
      fontBtns.forEach(b => b.setAttribute('aria-pressed', 'false'));
      this.setAttribute('aria-pressed', 'true');

      // Announce change to screen readers
      announceToScreenReader(`Font size changed to ${size}`);
    });

    // Keyboard support
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.click();
      }
    });
  });
}

function setFontSize(size) {
  const html = document.documentElement;
  html.removeAttribute('data-font-size');

  if (size !== 'default') {
    html.setAttribute('data-font-size', size);
  }

  // Save preference
  localStorage.setItem('fontSizePreference', size);
}

/**
 * High Contrast Mode Toggle
 */
function initContrastToggle() {
  const toggleBtn = document.querySelector('.contrast-toggle');

  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      toggleHighContrast();
    });

    toggleBtn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleHighContrast();
      }
    });
  }
}

function toggleHighContrast() {
  const html = document.documentElement;
  const currentTheme = html.getAttribute('data-theme');
  const toggleBtn = document.querySelector('.contrast-toggle');

  if (currentTheme === 'high-contrast') {
    html.removeAttribute('data-theme');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', 'false');
      toggleBtn.textContent = '◐ High Contrast';
    }
    localStorage.setItem('contrastPreference', 'normal');
    announceToScreenReader('High contrast mode disabled');
  } else {
    html.setAttribute('data-theme', 'high-contrast');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', 'true');
      toggleBtn.textContent = '◑ Normal Contrast';
    }
    localStorage.setItem('contrastPreference', 'high-contrast');
    announceToScreenReader('High contrast mode enabled');
  }
}

/**
 * Mobile Navigation
 */
function initMobileNav() {
  const navToggle = document.querySelector('.nav-toggle');
  const navList = document.querySelector('.nav-list');

  if (navToggle && navList) {
    navToggle.addEventListener('click', function () {
      const isExpanded = this.getAttribute('aria-expanded') === 'true';
      this.setAttribute('aria-expanded', !isExpanded);
      navList.classList.toggle('active');

      // Update button text
      this.textContent = isExpanded ? '☰ Menu' : '✕ Close';
    });

    // Close menu on escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navList.classList.contains('active')) {
        navToggle.click();
        navToggle.focus();
      }
    });

    // Close menu when clicking outside
    document.addEventListener('click', function (e) {
      if (!navToggle.contains(e.target) && !navList.contains(e.target)) {
        if (navList.classList.contains('active')) {
          navToggle.click();
        }
      }
    });
  }
}

/**
 * Skip Link Enhancement
 */
function initSkipLink() {
  const skipLink = document.querySelector('.skip-link');
  const mainContent = document.querySelector('#main-content');

  if (skipLink && mainContent) {
    skipLink.addEventListener('click', function (e) {
      e.preventDefault();
      mainContent.setAttribute('tabindex', '-1');
      mainContent.focus();
      mainContent.removeAttribute('tabindex');
    });
  }
}

/**
 * Form Validation with Accessibility
 */
function initFormValidation() {
  const forms = document.querySelectorAll('form[data-validate]');

  forms.forEach(form => {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      let isValid = true;
      let firstError = null;

      // Clear previous errors
      form.querySelectorAll('.form-error').forEach(err => err.remove());
      form.querySelectorAll('[aria-invalid]').forEach(el => {
        el.removeAttribute('aria-invalid');
        el.removeAttribute('aria-describedby');
      });

      // Validate required fields
      form.querySelectorAll('[required]').forEach(field => {
        if (!field.value.trim()) {
          isValid = false;
          showFieldError(field, 'This field is required');
          if (!firstError) firstError = field;
        }
      });

      // Validate email fields
      form.querySelectorAll('[type="email"]').forEach(field => {
        if (field.value && !isValidEmail(field.value)) {
          isValid = false;
          showFieldError(field, 'Please enter a valid email address');
          if (!firstError) firstError = field;
        }
      });

      // Validate phone fields
      form.querySelectorAll('[type="tel"]').forEach(field => {
        if (field.value && !isValidPhone(field.value)) {
          isValid = false;
          showFieldError(field, 'Please enter a valid phone number');
          if (!firstError) firstError = field;
        }
      });

      if (isValid) {
        // Show success message
        showFormSuccess(form);
      } else {
        // Focus first error
        if (firstError) {
          firstError.focus();
          announceToScreenReader('Form has errors. Please review and correct them.');
        }
      }
    });

    // Real-time validation on blur
    form.querySelectorAll('input, textarea, select').forEach(field => {
      field.addEventListener('blur', function () {
        validateField(this);
      });
    });
  });
}

function showFieldError(field, message) {
  const errorId = field.id + '-error';
  const errorEl = document.createElement('div');
  errorEl.className = 'form-error';
  errorEl.id = errorId;
  errorEl.setAttribute('role', 'alert');
  errorEl.innerHTML = `<span aria-hidden="true">⚠</span> ${message}`;

  field.setAttribute('aria-invalid', 'true');
  field.setAttribute('aria-describedby', errorId);
  field.parentNode.appendChild(errorEl);
}

function validateField(field) {
  // Remove existing error
  const existingError = field.parentNode.querySelector('.form-error');
  if (existingError) existingError.remove();
  field.removeAttribute('aria-invalid');
  field.removeAttribute('aria-describedby');

  if (field.hasAttribute('required') && !field.value.trim()) {
    showFieldError(field, 'This field is required');
    return false;
  }

  if (field.type === 'email' && field.value && !isValidEmail(field.value)) {
    showFieldError(field, 'Please enter a valid email address');
    return false;
  }

  if (field.type === 'tel' && field.value && !isValidPhone(field.value)) {
    showFieldError(field, 'Please enter a valid phone number');
    return false;
  }

  return true;
}

function showFormSuccess(form) {
  const successMessage = document.createElement('div');
  successMessage.className = 'form-success';
  successMessage.setAttribute('role', 'alert');
  successMessage.innerHTML = `
    <div style="background: var(--success); color: white; padding: var(--space-lg); border-radius: var(--radius-md); margin-top: var(--space-lg);">
      <h3 style="margin-bottom: var(--space-sm);">✓ Submitted Successfully</h3>
      <p style="margin: 0;">Thank you! We will contact you soon.</p>
    </div>
  `;

  // Hide form and show success
  form.style.display = 'none';
  form.parentNode.appendChild(successMessage);

  announceToScreenReader('Form submitted successfully. Thank you, we will contact you soon.');
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
  return /^[\d\s\-\+\(\)]{8,}$/.test(phone);
}

/**
 * Screen Reader Announcements
 * Creates live region for announcements
 */
function announceToScreenReader(message) {
  let announcer = document.getElementById('sr-announcer');

  if (!announcer) {
    announcer = document.createElement('div');
    announcer.id = 'sr-announcer';
    announcer.setAttribute('role', 'status');
    announcer.setAttribute('aria-live', 'polite');
    announcer.setAttribute('aria-atomic', 'true');
    announcer.className = 'visually-hidden';
    document.body.appendChild(announcer);
  }

  // Clear and set new message
  announcer.textContent = '';
  setTimeout(() => {
    announcer.textContent = message;
  }, 100);
}

/**
 * Load User Preferences
 * Restores saved accessibility preferences
 */
function loadUserPreferences() {
  // Font size preference
  const savedFontSize = localStorage.getItem('fontSizePreference');
  if (savedFontSize && savedFontSize !== 'default') {
    setFontSize(savedFontSize);
    const btn = document.querySelector(`.font-size-btn[data-size="${savedFontSize}"]`);
    if (btn) {
      document.querySelectorAll('.font-size-btn').forEach(b => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
    }
  }

  // Contrast preference
  const savedContrast = localStorage.getItem('contrastPreference');
  if (savedContrast === 'high-contrast') {
    document.documentElement.setAttribute('data-theme', 'high-contrast');
    const toggleBtn = document.querySelector('.contrast-toggle');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', 'true');
      toggleBtn.textContent = '◑ Normal Contrast';
    }
  }
}

/**
 * Progress Indicator for Forms
 */
function updateProgressIndicator(step) {
  const steps = document.querySelectorAll('.progress-step');

  steps.forEach((stepEl, index) => {
    stepEl.classList.remove('active', 'completed');

    if (index < step - 1) {
      stepEl.classList.add('completed');
    } else if (index === step - 1) {
      stepEl.classList.add('active');
    }
  });
}

/**
 * Save Form Progress (No Time Limit - D1.5)
 */
function saveFormProgress(formId) {
  const form = document.getElementById(formId);
  if (!form) return;

  const formData = {};
  form.querySelectorAll('input, textarea, select').forEach(field => {
    if (field.name) {
      formData[field.name] = field.value;
    }
  });

  localStorage.setItem(`formProgress_${formId}`, JSON.stringify(formData));
  announceToScreenReader('Your progress has been saved. You can continue later.');
}

function loadFormProgress(formId) {
  const form = document.getElementById(formId);
  if (!form) return;

  const savedData = localStorage.getItem(`formProgress_${formId}`);
  if (savedData) {
    const formData = JSON.parse(savedData);

    Object.keys(formData).forEach(name => {
      const field = form.querySelector(`[name="${name}"]`);
      if (field) {
        field.value = formData[name];
      }
    });

    announceToScreenReader('Your previously saved progress has been restored.');
  }
}

function clearFormProgress(formId) {
  localStorage.removeItem(`formProgress_${formId}`);
}

/**
 * Text-to-Speech for Audio Buttons
 * Uses browser's Speech Synthesis API
 */
let currentSpeech = null;
let currentAudioButton = null;

function initAudioButtons() {
  const audioBtns = document.querySelectorAll('.audio-btn');

  audioBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      const moduleCard = this.closest('.module-card');
      if (moduleCard) {
        toggleAudio(this, moduleCard);
      }
    });

    // Keyboard support
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.click();
      }
    });
  });

  // Stop speech when leaving page
  window.addEventListener('beforeunload', stopAudio);
}

function toggleAudio(button, moduleCard) {
  // Check if speech synthesis is supported
  if (!('speechSynthesis' in window)) {
    announceToScreenReader('Sorry, audio playback is not supported in your browser.');
    alert('Sorry, audio playback is not supported in your browser. Please use Chrome, Edge, or Safari for audio features.');
    return;
  }

  // If same button is clicked and audio is playing, stop it
  if (currentAudioButton === button && speechSynthesis.speaking) {
    stopAudio();
    return;
  }

  // Stop any currently playing audio
  stopAudio();

  // Get text content from the module
  const moduleContent = moduleCard.querySelector('.module-content');
  const title = moduleContent.querySelector('h3')?.textContent || '';
  const paragraphs = moduleContent.querySelectorAll('p');
  const listItems = moduleContent.querySelectorAll('li');

  let textToRead = title + '. ';

  paragraphs.forEach(p => {
    // Skip if it's just "Key points:" label
    textToRead += p.textContent.replace('Key points:', 'Key points: ') + ' ';
  });

  listItems.forEach(li => {
    textToRead += li.textContent + '. ';
  });

  // Clean up the text
  textToRead = textToRead.replace(/\s+/g, ' ').trim();

  // Create speech utterance
  currentSpeech = new SpeechSynthesisUtterance(textToRead);
  currentSpeech.lang = 'en-IN'; // Indian English
  currentSpeech.rate = 0.9; // Slightly slower for clarity
  currentSpeech.pitch = 1;
  currentSpeech.volume = 1;

  // Try to use an Indian English voice if available
  const voices = speechSynthesis.getVoices();
  const indianVoice = voices.find(voice =>
    voice.lang.includes('en-IN') || voice.lang.includes('en_IN')
  );
  const englishVoice = voices.find(voice =>
    voice.lang.includes('en')
  );

  if (indianVoice) {
    currentSpeech.voice = indianVoice;
  } else if (englishVoice) {
    currentSpeech.voice = englishVoice;
  }

  // Update button state
  currentAudioButton = button;
  button.innerHTML = '⏹️ Stop Audio';
  button.setAttribute('aria-pressed', 'true');

  // Handle speech events
  currentSpeech.onend = function () {
    resetAudioButton(button);
    announceToScreenReader('Audio playback finished.');
  };

  currentSpeech.onerror = function (event) {
    console.error('Speech error:', event);
    resetAudioButton(button);
    announceToScreenReader('Audio playback encountered an error.');
  };

  // Start speaking
  speechSynthesis.speak(currentSpeech);
  announceToScreenReader('Playing audio. Click the button again to stop.');
}

function stopAudio() {
  if (speechSynthesis.speaking) {
    speechSynthesis.cancel();
  }
  if (currentAudioButton) {
    resetAudioButton(currentAudioButton);
  }
  currentSpeech = null;
  currentAudioButton = null;
}

function resetAudioButton(button) {
  if (button) {
    button.innerHTML = '🔊 Listen to Audio';
    button.setAttribute('aria-pressed', 'false');
  }
}

// Ensure voices are loaded (some browsers load them async)
if ('speechSynthesis' in window) {
  speechSynthesis.onvoiceschanged = function () {
    // Voices are now loaded
  };
}
