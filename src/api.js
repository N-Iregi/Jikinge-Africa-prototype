// src/api.js — All API calls to the Jikinge Africa backend

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// ── Token helpers ─────────────────────────────────────────────────────────────
export const getToken  = ()         => localStorage.getItem("jikinge_token");
export const setToken  = (token)    => localStorage.setItem("jikinge_token", token);
export const clearToken = ()        => localStorage.removeItem("jikinge_token");

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const api = {
  auth: {
    register:  (body) => request("POST", "/auth/register", body),
    login:     (body) => request("POST", "/auth/login", body),
    verifyMfa: (body) => request("POST", "/auth/verify-mfa", body),
    me:        ()     => request("GET",  "/auth/me"),
  },

  // ── Modules ────────────────────────────────────────────────────────────────
  modules: {
    list:       ()       => request("GET",    "/modules"),
    get:        (id)     => request("GET",    `/modules/${id}`),
    create:     (body)   => request("POST",   "/modules", body),
    update:     (id, b)  => request("PUT",    `/modules/${id}`, b),
    deactivate: (id)     => request("DELETE", `/modules/${id}`),
  },

  // ── Progress ───────────────────────────────────────────────────────────────
  progress: {
    get:  ()          => request("GET",  "/progress"),
    save: (moduleId, body) => request("POST", `/progress/${moduleId}`, body),
  },

  // ── Incidents ──────────────────────────────────────────────────────────────
  incidents: {
    list:         ()         => request("GET",    "/incidents"),
    stats:        ()         => request("GET",    "/incidents/stats"),
    report:       (body)     => request("POST",   "/incidents", body),
    updateStatus: (id, status) => request("PATCH", `/incidents/${id}/status`, { status }),
    delete:       (id)       => request("DELETE", `/incidents/${id}`),
  },

  // ── Admin ──────────────────────────────────────────────────────────────────
  admin: {
    users:     ()         => request("GET",   "/admin/users"),
    analytics: ()         => request("GET",   "/admin/analytics"),
    auditLog:  ()         => request("GET",   "/admin/audit-log"),
    setRole:   (id, role) => request("PATCH", `/admin/users/${id}/role`, { role }),
  },
};
