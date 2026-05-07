// ============================================
// admin-login.js — Admin Login Logic
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  // If already logged in, go straight to dashboard
  if (isAdmin()) {
    window.location.href = 'admin-dashboard.html';
    return;
  }

  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('loginUser').value.trim();
    const password = document.getElementById('loginPass').value;
    const errorEl  = document.getElementById('loginError');
    const btn      = e.target.querySelector('button[type="submit"]');

    errorEl.style.display = 'none';
    btn.textContent = 'Logging in…';
    btn.disabled = true;

    try {
      await API.login(username, password);
      setAdmin();                                    // Mark as logged in
      window.location.href = 'admin-dashboard.html'; // Redirect
    } catch {
      errorEl.style.display = 'block';
      btn.textContent = 'Login →';
      btn.disabled = false;
    }
  });
});
