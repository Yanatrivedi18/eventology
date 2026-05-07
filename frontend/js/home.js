// ============================================
// home.js — Home Page Logic
// Loads events, renders cards, handles search & filter
// ============================================

let allEvents = []; // Store all fetched events

// ---- Run when page loads ----
document.addEventListener('DOMContentLoaded', async () => {
  await loadEvents();
  setupFilters();
});

// ---- Load events from backend ----
async function loadEvents() {
  try {
    allEvents = await API.getEvents();
    renderEvents(allEvents);
  } catch (err) {
    console.error(err);
    // Show error in grid
    document.getElementById('eventsGrid').innerHTML = `
      <div class="empty-state" style="grid-column:1/-1;">
        <div class="empty-icon">⚠️</div>
        <h3>Couldn't load events</h3>
        <p>Make sure the backend server is running on port 3000.</p>
      </div>
    `;
    document.getElementById('eventCount').textContent = '0 events';
  }
}

// ---- Render event cards into the grid ----
function renderEvents(events) {
  const grid = document.getElementById('eventsGrid');
  const countEl = document.getElementById('eventCount');
  const emptyState = document.getElementById('emptyState');

  countEl.textContent = `${events.length} event${events.length !== 1 ? 's' : ''}`;

  if (events.length === 0) {
    grid.innerHTML = '';
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';

  // Build HTML for each card
  grid.innerHTML = events.map(event => `
    <div class="event-card" onclick="openEvent(${event.id})">
      <div class="card-img-wrap">
        ${event.image_url
          ? `<img src="${event.image_url}" alt="${event.title}" onerror="this.parentElement.innerHTML='<div class=card-img-placeholder>🎉</div>'" />`
          : `<div class="card-img-placeholder">🎉</div>`
        }
      </div>
      <div class="card-body">
        <div class="card-date-badge">📅 ${formatDate(event.date)}</div>
        <h3 class="card-title">${escapeHtml(event.title)}</h3>
        <p class="card-desc">${escapeHtml(event.description)}</p>
        <div class="card-meta">
          <span>🕐 ${formatTime(event.time)}</span>
          <span>📍 ${escapeHtml(event.venue)}</span>
        </div>
      </div>
    </div>
  `).join('');
}

// ---- Navigate to event detail page ----
function openEvent(id) {
  window.location.href = `event-detail.html?id=${id}`;
}

// ---- Search and Date Filter ----
function setupFilters() {
  const searchInput = document.getElementById('searchInput');
  const dateFilter  = document.getElementById('dateFilter');
  const clearBtn    = document.getElementById('clearFilter');

  // Filter on every keystroke
  searchInput.addEventListener('input', applyFilters);
  dateFilter.addEventListener('change', applyFilters);

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    dateFilter.value  = '';
    renderEvents(allEvents);
  });
}

function applyFilters() {
  const query = document.getElementById('searchInput').value.toLowerCase().trim();
  const date  = document.getElementById('dateFilter').value;

  let filtered = allEvents;

  // Filter by search text
  if (query) {
    filtered = filtered.filter(e =>
      e.title.toLowerCase().includes(query) ||
      e.venue.toLowerCase().includes(query) ||
      e.description.toLowerCase().includes(query)
    );
  }

  // Filter by specific date
  if (date) {
    filtered = filtered.filter(e => e.date === date);
  }

  renderEvents(filtered);
}

// ---- Security: escape HTML to prevent XSS ----
function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
