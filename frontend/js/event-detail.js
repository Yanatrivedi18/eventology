// ============================================
// event-detail.js — Event Detail Page Logic
// Loads event, displays it, handles registration
// ============================================

let currentEventId = null;

document.addEventListener('DOMContentLoaded', async () => {

  // Get the event ID from URL
  const params =
    new URLSearchParams(window.location.search);

  currentEventId =
    params.get('id');

  if (!currentEventId) {

    window.location.href =
      'index.html';

    return;
  }

  await loadEvent(currentEventId);

  setupRegisterForm();
});

// ============================================
// LOAD EVENT
// ============================================

async function loadEvent(id) {

  try {

    const event =
      await API.getEvent(id);

    renderEvent(event);

    document.title =
      `${event.title} — Eventology`;

  } catch (err) {

    document.getElementById(
      'eventDetail'
    ).innerHTML = `

      <div class="empty-state">

        <div class="empty-icon">
          ⚠️
        </div>

        <h3>
          Event not found
        </h3>

        <p>
          <a href="index.html">
            ← Back to all events
          </a>
        </p>

      </div>
    `;
  }
}

// ============================================
// RENDER EVENT
// ============================================

function renderEvent(event) {

  const container =
    document.getElementById('eventDetail');

  const eventDate =
    new Date(event.date);

  const today =
    new Date();

  // Remove time portion
  today.setHours(0, 0, 0, 0);

  // Check if event date is over
  const isPastEvent =
    eventDate < today;

  container.innerHTML = `

    ${event.image_url
      ? `
        <img
          src="${event.image_url}"
          alt="${event.title}"
          class="detail-img"

          onerror="
            this.outerHTML=
            '<div class=detail-img-placeholder>🎉</div>'
          "
        />
      `
      : `
        <div class="detail-img-placeholder">
          🎉
        </div>
      `
    }

    <div class="detail-meta-row">

      <div class="detail-meta-item">

        <span class="meta-icon">
          📅
        </span>

        ${formatDate(event.date)}

      </div>

      <div class="detail-meta-item">

        <span class="meta-icon">
          🕐
        </span>

        ${formatTime(event.time)}

      </div>

      <div class="detail-meta-item">

        <span class="meta-icon">
          📍
        </span>

        ${escapeHtml(event.venue)}

      </div>

    </div>

    <h1 class="detail-title">
      ${escapeHtml(event.title)}
    </h1>

    <p class="detail-desc">
      ${escapeHtml(event.description)}
    </p>

    <div class="event-status-wrap">

      ${isPastEvent

        ? `

          <div class="event-completed-badge">
            ✅ Event Completed
          </div>

          <p class="event-closed-text">
            Registrations are closed for this event.
          </p>

        `

        : `

          <div class="event-live-badge">
            🔥 Registrations Open
          </div>

        `
      }

    </div>
  `;

  // Show or hide registration section
  if (isPastEvent) {

    document.getElementById(
      'registerSection'
    ).style.display = 'none';

  } else {

    document.getElementById(
      'registerSection'
    ).style.display = 'block';
  }
}

// ============================================
// REGISTRATION FORM LOGIC
// ============================================

function setupRegisterForm() {

  const form =
    document.getElementById(
      'registerForm'
    );

  form.addEventListener(
    'submit',
    async (e) => {

      e.preventDefault();

      if (!validateForm()) {
        return;
      }

      const btn =
        document.getElementById(
          'registerBtn'
        );

      btn.textContent =
        'Registering…';

      btn.disabled = true;

      const data = {

        event_id:
          parseInt(currentEventId),

        name:
          document.getElementById(
            'regName'
          ).value.trim(),

        email:
          document.getElementById(
            'regEmail'
          ).value.trim(),

        phone:
          document.getElementById(
            'regPhone'
          ).value.trim()
      };

      try {

        const result =
  await API.register(data);
console.log(result);
showSuccess(result.qr_code); 
      } catch (err) {

        alert(
          `Registration failed: ${err.message}`
        );

        btn.textContent =
          'Register Now →';

        btn.disabled = false;
      }
    }
  );
}

// ============================================
// FORM VALIDATION
// ============================================

function validateForm() {

  let valid = true;

  clearErrors();

  const name =
    document.getElementById(
      'regName'
    ).value.trim();

  const email =
    document.getElementById(
      'regEmail'
    ).value.trim();

  const phone =
    document.getElementById(
      'regPhone'
    ).value.trim();

  // Name validation
  if (!name || name.length < 2) {

    showError(
      'nameError',
      'regName',
      'Please enter your full name'
    );

    valid = false;
  }

  // Email validation
  if (
    !email ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {

    showError(
      'emailError',
      'regEmail',
      'Please enter a valid email address'
    );

    valid = false;
  }

  // Phone validation
  if (
    !phone ||
    !/^\d{10}$/.test(phone)
  ) {

    showError(
      'phoneError',
      'regPhone',
      'Enter a valid 10-digit phone number'
    );

    valid = false;
  }

  return valid;
}

// ============================================
// SHOW ERROR
// ============================================

function showError(
  errorId,
  inputId,
  msg
) {

  document.getElementById(
    errorId
  ).textContent = msg;

  document.getElementById(
    inputId
  ).classList.add('error');
}

// ============================================
// CLEAR ERRORS
// ============================================

function clearErrors() {

  [
    'nameError',
    'emailError',
    'phoneError'
  ].forEach(id => {

    document.getElementById(
      id
    ).textContent = '';
  });

  [
    'regName',
    'regEmail',
    'regPhone'
  ].forEach(id => {

    document.getElementById(
      id
    ).classList.remove('error');
  });
}

// ============================================
// SUCCESS MESSAGE
// ============================================

function showSuccess(qrCode) {

  document.getElementById(
    'registerForm'
  ).style.display = 'none';

  const success =
    document.getElementById(
      'successMsg'
    );

  success.style.display = 'flex';

  success.innerHTML = `

    <div class="qr-ticket-wrap">

      <h3>
        🎟 Registration Successful
      </h3>

      <p>
        Show this QR code during attendance.
      </p>

      <img
        src="${qrCode}"
        alt="QR Ticket"
        class="qr-ticket-img"
      />

    </div>
  `;
}
// ============================================
// HELPERS
// ============================================

function escapeHtml(str) {

  if (!str) return '';

  return str

    .replace(/&/g, '&amp;')

    .replace(/</g, '&lt;')

    .replace(/>/g, '&gt;')

    .replace(/"/g, '&quot;');
}