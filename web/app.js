async function api(path, options = {}) {
  // API_BASE is required when you deploy API as a separate LoadBalancer.
  // Set it once at /set-api.html (stored in localStorage).
  const base = localStorage.getItem("API_BASE") || "";
  const url = base ? (base.replace(/\/$/, "") + path) : path;

  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json();
}

function qs(name) {
  const u = new URL(window.location.href);
  return u.searchParams.get(name);
}

function splitPeople(s) {
  return (s || "")
    .split(",")
    .map(x => x.trim())
    .filter(Boolean);
}

function escapeHtml(s) {
  return String(s || "").replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;"
  })[c]);
}

function apiBaseNoticeHtml() {
  const base = localStorage.getItem("API_BASE") || "";
  if (base) return "";
  return `
    <div class="notice" style="margin: 10px 0;">
      <strong>API base URL not set.</strong>
      <div class="muted">Because you're using <code>LoadBalancer</code> for the API, the frontend needs the API URL.</div>
      <div style="margin-top:6px;"><a href="set-api.html">Click here to set API URL</a></div>
    </div>
  `;
}
