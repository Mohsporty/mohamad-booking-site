const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '');
const TOKEN_KEY = 'sam_admin_token';

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

export function isLoggedIn() {
  return Boolean(getToken());
}

class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('تعذّر الاتصال بالخادم. تحقق من الشبكة.', 0, 'NETWORK');
  }

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    if (res.status === 401 && auth) setToken(null);
    throw new ApiError((data && data.error) || 'حدث خطأ غير متوقع', res.status, data && data.code);
  }
  return data;
}

/* ----------------------------- Public ----------------------------- */

export const api = {
  getConfig: () => request('/api/config'),
  getAvailability: (date) => request(`/api/availability?date=${encodeURIComponent(date)}`),
  getAvailabilityRange: (from, to) =>
    request(`/api/availability/range?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`),
  getToday: () => request('/api/availability/today'),
  createBooking: (payload) => request('/api/bookings', { method: 'POST', body: payload }),

  /* ----------------------------- Auth ----------------------------- */
  login: async (email, password) => {
    const data = await request('/api/auth/login', { method: 'POST', body: { email, password } });
    setToken(data.token);
    return data;
  },
  logout: () => setToken(null),

  /* ----------------------------- Admin ----------------------------- */
  adminListBookings: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/api/admin/bookings${q ? `?${q}` : ''}`, { auth: true });
  },
  adminUpdateStatus: (id, status) =>
    request(`/api/admin/bookings/${id}/status`, { method: 'PATCH', body: { status }, auth: true }),
  adminDeleteBooking: (id) => request(`/api/admin/bookings/${id}`, { method: 'DELETE', auth: true }),
  adminGetSettings: () => request('/api/admin/settings', { auth: true }),
  adminUpdateSettings: (settings) =>
    request('/api/admin/settings', { method: 'PUT', body: settings, auth: true }),
  adminGetSchedule: () => request('/api/admin/schedule', { auth: true }),
  adminUpdateSchedule: (rules) =>
    request('/api/admin/schedule', { method: 'PUT', body: { rules }, auth: true }),
  adminGetBlackouts: () => request('/api/admin/blackouts', { auth: true }),
  adminUpdateBlackouts: (dates) =>
    request('/api/admin/blackouts', { method: 'PUT', body: { dates }, auth: true }),
  adminImport: (data) => request('/api/admin/import', { method: 'POST', body: data, auth: true }),
  adminExport: () => request('/api/admin/export', { auth: true }),
};

export { ApiError };