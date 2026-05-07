let allAdminEvents = [];
let deleteTargetId = null;

document.addEventListener('DOMContentLoaded', async () => {

  if (!isAdmin()) {
    window.location.href = 'admin-login.html';
    return;
  }

  document.getElementById('logoutBtn')
    .addEventListener('click', logout);

  document.getElementById('eventForm')
    .addEventListener('submit', handleFormSubmit);

  document.getElementById('cancelEdit')
    .addEventListener('click', resetForm);

  document.getElementById('cancelDelete')
    .addEventListener('click', closeDeleteModal);

  document.getElementById('confirmDelete')
    .addEventListener('click', confirmDelete);

  await loadDashboard();
});

// ============================================
// LOAD DASHBOARD
// ============================================

async function loadDashboard() {

  try {

    allAdminEvents = await API.getEventsWithCounts();

    renderAdminEvents(allAdminEvents);

    updateStats();

  } catch (err) {

    document.getElementById('adminEventsContainer').innerHTML =
      `<p class="admin-empty">
        Failed to load events.
      </p>`;
  }
}

// ============================================
// UPDATE STATS
// ============================================

async function updateStats() {

  const today =
    new Date().toISOString().split('T')[0];

  const upcoming =
    allAdminEvents.filter(
      e => e.date >= today
    ).length;

  document.getElementById('statEvents')
    .textContent = allAdminEvents.length;

  document.getElementById('statUpcoming')
    .textContent = upcoming;

  try {

    const { count } =
      await API.getRegistrationCount();

    document.getElementById('statRegs')
      .textContent = count;

  } catch {

    document.getElementById('statRegs')
      .textContent = '—';
  }
}

// ============================================
// RENDER EVENTS
// ============================================
function renderAdminEvents(events) {

  const container =
    document.getElementById('adminEventsContainer');

  document.getElementById('adminEventCount')
    .textContent = `${events.length} events`;

  if (events.length === 0) {

    container.innerHTML =
      `<p class="admin-empty">
        No events yet.
      </p>`;

    return;
  }

  container.innerHTML = events.map(event => `

    <div class="admin-event-item">

      <div class="admin-event-info">

        <div class="admin-event-title">
          ${escapeHtml(event.title)}
        </div>

        <div class="admin-event-meta">

          📅 ${formatDate(event.date)}

          &nbsp;·&nbsp;

          📍 ${escapeHtml(event.venue)}

          &nbsp;·&nbsp;

          👥 ${event.registration_count || 0} Registrations

        </div>

      </div>

      <div class="admin-event-actions">

        <button
          class="action-btn edit"
          onclick="startEdit(${event.id})"
        >
          Edit
        </button>

        <button
          class="action-btn delete"
          onclick="startDelete(${event.id})"
        >
          Delete
        </button>

      </div>

    </div>

  `).join('');
}

// ============================================
// FORM SUBMIT
// ============================================

async function handleFormSubmit(e) {

  e.preventDefault();

  if (!validateEventForm()) return;

  const editingId =
    document.getElementById('editingId').value;

  const btn =
    document.getElementById('submitBtn');

  const data = {

    title:
      document.getElementById('evTitle').value.trim(),

    description:
      document.getElementById('evDesc').value.trim(),

    date:
      document.getElementById('evDate').value,

    time:
      document.getElementById('evTime').value,

    venue:
      document.getElementById('evVenue').value.trim(),

    image_url:
      document.getElementById('evImage').value.trim() || null
  };

  btn.textContent =
    editingId ? 'Saving…' : 'Adding…';

  btn.disabled = true;

  try {

    if (editingId) {

      await API.updateEvent(editingId, data);

    } else {

      await API.createEvent(data);
    }

    resetForm();

    await loadDashboard();

  } catch (err) {

    alert(`Error: ${err.message}`);

  } finally {

    btn.disabled = false;
  }
}

// ============================================
// EDIT EVENT
// ============================================

function startEdit(id) {

  const event =
    allAdminEvents.find(e => e.id === id);

  if (!event) return;

  document.getElementById('editingId').value =
    event.id;

  document.getElementById('evTitle').value =
    event.title;

  document.getElementById('evDesc').value =
    event.description;

  document.getElementById('evDate').value =
    event.date;

  document.getElementById('evTime').value =
    event.time;

  document.getElementById('evVenue').value =
    event.venue;

  document.getElementById('evImage').value =
    event.image_url || '';

  document.getElementById('formTitle').textContent =
    'Edit Event';

  document.getElementById('submitBtn').textContent =
    'Save Changes →';

  document.getElementById('cancelEdit').style.display =
    'inline-flex';

  document.querySelector('.admin-form-section')
    .scrollIntoView({
      behavior: 'smooth'
    });
}

// ============================================
// RESET FORM
// ============================================

function resetForm() {

  document.getElementById('eventForm').reset();

  document.getElementById('editingId').value = '';

  document.getElementById('formTitle').textContent =
    'Add New Event';

  document.getElementById('submitBtn').textContent =
    'Add Event →';

  document.getElementById('cancelEdit').style.display =
    'none';

  clearFormErrors();
}

// ============================================
// DELETE
// ============================================

function startDelete(id) {

  deleteTargetId = id;

  document.getElementById('deleteModal').style.display =
    'flex';
}

function closeDeleteModal() {

  deleteTargetId = null;

  document.getElementById('deleteModal').style.display =
    'none';
}

async function confirmDelete() {

  if (!deleteTargetId) return;

  const btn =
    document.getElementById('confirmDelete');

  btn.textContent = 'Deleting…';

  btn.disabled = true;

  try {

    await API.deleteEvent(deleteTargetId);

    closeDeleteModal();

    await loadDashboard();

  } catch (err) {

    alert(`Delete failed: ${err.message}`);

  } finally {

    btn.textContent = 'Yes, Delete';

    btn.disabled = false;
  }
}

// ============================================
// VALIDATION
// ============================================

function validateEventForm() {

  let valid = true;

  clearFormErrors();

  const fields = [

    {
      id: 'evTitle',
      errId: 'titleError',
      msg: 'Event title is required'
    },

    {
      id: 'evDesc',
      errId: 'descError',
      msg: 'Description is required'
    },

    {
      id: 'evDate',
      errId: 'dateError',
      msg: 'Date is required'
    },

    {
      id: 'evTime',
      errId: 'timeError',
      msg: 'Time is required'
    },

    {
      id: 'evVenue',
      errId: 'venueError',
      msg: 'Venue is required'
    }
  ];

  fields.forEach(f => {

    const val =
      document.getElementById(f.id).value.trim();

    if (!val) {

      document.getElementById(f.errId).textContent =
        f.msg;

      document.getElementById(f.id)
        .classList.add('error');

      valid = false;
    }
  });

  return valid;
}

function clearFormErrors() {

  [
    'titleError',
    'descError',
    'dateError',
    'timeError',
    'venueError'
  ].forEach(id => {

    const el = document.getElementById(id);

    if (el) el.textContent = '';
  });

  [
    'evTitle',
    'evDesc',
    'evDate',
    'evTime',
    'evVenue'
  ].forEach(id => {

    document.getElementById(id)
      ?.classList.remove('error');
  });
}

// ============================================
// LOGOUT
// ============================================

function logout() {

  clearAdmin();

  window.location.href = 'admin-login.html';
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