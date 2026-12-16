const API_BASE = import.meta.env.VITE_API_URL || '';

export function getStoredToken() {
  return localStorage.getItem('pulseops_token');
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('pulseops_token', token);
  } else {
    localStorage.removeItem('pulseops_token');
  }
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detailMsg = Array.isArray(data.details)
      ? data.details.map((d) => `${d.field}: ${d.message}`).join(', ')
      : '';
    const message = detailMsg ? `${data.error} (${detailMsg})` : data.error || 'Request failed';
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return data;
}

export const api = {
  // Auth
  register: (payload) => apiRequest('/api/auth/register', { method: 'POST', body: payload }),
  login: (payload) => apiRequest('/api/auth/login', { method: 'POST', body: payload }),
  getMe: () => apiRequest('/api/auth/me'),

  // Dashboard
  getDashboardStats: () => apiRequest('/api/dashboard/stats'),

  // Incidents
  listIncidents: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    ).toString();
    return apiRequest(`/api/incidents${query ? `?${query}` : ''}`);
  },
  getIncident: (id) => apiRequest(`/api/incidents/${id}`),
  createIncident: (payload) => apiRequest('/api/incidents', { method: 'POST', body: payload }),
  updateIncident: (id, payload) =>
    apiRequest(`/api/incidents/${id}`, { method: 'PATCH', body: payload }),
  deleteIncident: (id) => apiRequest(`/api/incidents/${id}`, { method: 'DELETE' }),
  addTimelineEntry: (id, payload) =>
    apiRequest(`/api/incidents/${id}/timeline`, { method: 'POST', body: payload }),

  // Runbooks
  listRunbooks: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    ).toString();
    return apiRequest(`/api/runbooks${query ? `?${query}` : ''}`);
  },
  createRunbook: (payload) => apiRequest('/api/runbooks', { method: 'POST', body: payload }),
  updateRunbook: (id, payload) =>
    apiRequest(`/api/runbooks/${id}`, { method: 'PATCH', body: payload }),
  deleteRunbook: (id) => apiRequest(`/api/runbooks/${id}`, { method: 'DELETE' }),
};
