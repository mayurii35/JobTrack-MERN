const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const err = new Error(data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.errors = data?.errors || [];
    throw err;
  }

  return data;
}

export const applicationApi = {
  list({ search = '', status = '', sort = 'newest', page = 1, limit = 20 } = {}) {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (status) params.set('status', status);
    if (sort) params.set('sort', sort);
    params.set('page', String(page));
    params.set('limit', String(limit));
    return request(`/applications?${params.toString()}`);
  },

  getById(id) {
    return request(`/applications/${encodeURIComponent(id)}`);
  },

  getStats() {
    return request('/applications/stats/summary');
  },

  create(payload) {
    return request('/applications', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update(id, payload) {
    return request(`/applications/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  updateStatus(id, status) {
    return request(`/applications/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  remove(id) {
    return request(`/applications/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
