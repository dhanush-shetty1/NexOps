const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || payload.success === false) {
    const message = payload?.error?.message || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.details = payload?.error?.details || null;
    throw err;
  }
  return payload.data;
}

export const api = {
  getDashboard: (range = '30d') => request(`/dashboard/summary?range=${encodeURIComponent(range)}`),

  listServices: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    ).toString();
    return request(`/services${qs ? `?${qs}` : ''}`);
  },
  createService: (body) => request('/services', { method: 'POST', body: JSON.stringify(body) }),
  updateService: (id, body) =>
    request(`/services/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteService: (id) => request(`/services/${id}`, { method: 'DELETE' }),

  listDeployments: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    ).toString();
    return request(`/deployments${qs ? `?${qs}` : ''}`);
  },
  createDeployment: (body) =>
    request('/deployments', { method: 'POST', body: JSON.stringify(body) }),
  deleteDeployment: (id) => request(`/deployments/${id}`, { method: 'DELETE' }),

  listIncidents: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    ).toString();
    return request(`/incidents${qs ? `?${qs}` : ''}`);
  },
  getIncident: (id) => request(`/incidents/${id}`),
  createIncident: (body) => request('/incidents', { method: 'POST', body: JSON.stringify(body) }),
  updateIncident: (id, body) =>
    request(`/incidents/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  addIncidentNote: (id, message) =>
    request(`/incidents/${id}/notes`, { method: 'POST', body: JSON.stringify({ message }) }),
  deleteIncident: (id) => request(`/incidents/${id}`, { method: 'DELETE' }),
};
