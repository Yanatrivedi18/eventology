// ============================================
// api.js
// ============================================

const API_BASE = 'http://localhost:3000';

const API = {

  // ============================================
  // GET EVENTS WITH COUNTS
  // ============================================

  async getEventsWithCounts() {

    const res =
      await fetch(`${API_BASE}/events-with-counts`);

    if (!res.ok) {
      throw new Error('Failed to fetch events');
    }

    return await res.json();
  },

  // ============================================
  // GET ALL EVENTS
  // ============================================

  async getEvents() {

    const res =
      await fetch(`${API_BASE}/events`);

    if (!res.ok) {
      throw new Error('Failed to fetch events');
    }

    return await res.json();
  },

  // ============================================
  // GET SINGLE EVENT
  // ============================================

  async getEvent(id) {

    const res =
      await fetch(`${API_BASE}/events/${id}`);

    if (!res.ok) {
      throw new Error('Event not found');
    }

    return await res.json();
  },

  // ============================================
  // CREATE EVENT
  // ============================================

  async createEvent(data) {

    const res =
      await fetch(`${API_BASE}/events`, {

        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify(data)
      });

    if (!res.ok) {
      throw new Error('Failed to create event');
    }

    return await res.json();
  },

  // ============================================
  // UPDATE EVENT
  // ============================================

  async updateEvent(id, data) {

    const res =
      await fetch(`${API_BASE}/events/${id}`, {

        method: 'PUT',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify(data)
      });

    if (!res.ok) {
      throw new Error('Failed to update event');
    }

    return await res.json();
  },

  // ============================================
  // DELETE EVENT
  // ============================================

  async deleteEvent(id) {

    const res =
      await fetch(`${API_BASE}/events/${id}`, {
        method: 'DELETE'
      });

    if (!res.ok) {
      throw new Error('Failed to delete event');
    }

    return await res.json();
  },

  // ============================================
  // REGISTER USER
  // ============================================

  async register(data) {

    const res =
      await fetch(`${API_BASE}/register`, {

        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify(data)
      });

    if (!res.ok) {

      const err = await res.json();

      throw new Error(
        err.message || 'Registration failed'
      );
    }

    return await res.json();
  },

  // ============================================
  // TOTAL REGISTRATION COUNT
  // ============================================

  async getRegistrationCount() {

    const res =
      await fetch(`${API_BASE}/registrations/count`);

    if (!res.ok) {
      return { count: 0 };
    }

    return await res.json();
  },

  // ============================================
  // ADMIN LOGIN
  // ============================================

  async login(username, password) {

    const res =
      await fetch(`${API_BASE}/admin/login`, {

        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          username,
          password
        })
      });

    if (!res.ok) {
      throw new Error('Invalid credentials');
    }

    return await res.json();
  }
};

// ============================================
// AUTH HELPERS
// ============================================

function isAdmin() {

  return sessionStorage.getItem(
    'eventology_admin'
  ) === 'true';
}

function setAdmin() {

  sessionStorage.setItem(
    'eventology_admin',
    'true'
  );
}

function clearAdmin() {

  sessionStorage.removeItem(
    'eventology_admin'
  );
}

// ============================================
// DATE HELPERS
// ============================================

function formatDate(dateStr) {

  if (!dateStr) return '';

  const d = new Date(dateStr);

  return d.toLocaleDateString('en-IN', {

    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function formatTime(timeStr) {

  if (!timeStr) return '';

  const [h, m] = timeStr.split(':');

  const hour = parseInt(h);

  const ampm =
    hour >= 12 ? 'PM' : 'AM';

  const hour12 =
    hour % 12 || 12;

  return `${hour12}:${m} ${ampm}`;
}