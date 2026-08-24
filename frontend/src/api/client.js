const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL;
const API_BASE_URL = (configuredApiBaseUrl || (import.meta.env.DEV ? 'http://localhost:3000/api' : '')).replace(/\/$/, '');
const TOKEN_KEY = 'ajaia.token';
export class ApiError extends Error { constructor(message, { status = 0, code = 'NETWORK_ERROR' } = {}) { super(message); this.name = 'ApiError'; this.status = status; this.code = code; } }
export function getToken() { return localStorage.getItem(TOKEN_KEY); }
export function setToken(token) { localStorage.setItem(TOKEN_KEY, token); }
export function clearToken() { localStorage.removeItem(TOKEN_KEY); }
async function request(path, { method = 'GET', body, token = getToken(), multipart = false } = {}) {
  if (!API_BASE_URL) throw new ApiError('Ajaia is not configured with an API URL. Contact the site administrator.');
  const headers = {}; if (token) headers.Authorization = `Bearer ${token}`; if (body !== undefined && !multipart) headers['Content-Type'] = 'application/json';
  let response; try { response = await fetch(`${API_BASE_URL}${path}`, { method, headers, body: body === undefined ? undefined : (multipart ? body : JSON.stringify(body)) }); } catch { throw new ApiError('Unable to reach Ajaia. Check your connection and try again.'); }
  const payload = await response.json().catch(() => null); if (!response.ok) { if (response.status === 401) { clearToken(); window.dispatchEvent(new Event('ajaia:session-expired')); } throw new ApiError(payload?.error?.message || `Request failed (${response.status}).`, { status: response.status, code: payload?.error?.code || 'REQUEST_FAILED' }); } return payload;
}
export const api = {
  demoLogin: (email) => request('/auth/demo-login', { method: 'POST', body: { email }, token: null }), getCurrentUser: () => request('/auth/me'), listDocuments: () => request('/documents'),
  createDocument: (data) => request('/documents', { method: 'POST', body: data }), getDocument: (id) => request(`/documents/${id}`), updateDocument: (id, data) => request(`/documents/${id}`, { method: 'PATCH', body: data }),
  importDocument: (file, title) => { const form = new FormData(); form.append('file', file); if (title) form.append('title', title); return request('/documents/import', { method: 'POST', body: form, multipart: true }); },
  listShares: (id) => request(`/documents/${id}/shares`), shareDocument: (id, email) => request(`/documents/${id}/shares`, { method: 'POST', body: { email } }),
};
