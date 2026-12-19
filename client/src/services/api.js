const API_BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'creators_app_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Request failed');
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  checkIdentifier: (type, value) =>
    request('/auth/check-identifier', {
      method: 'POST',
      body: JSON.stringify({ type, value }),
    }),

  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (email, password) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  verifyOtp: (phone, code) =>
    request('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, code }),
    }),

  oauthLogin: (provider) =>
    request('/auth/oauth', {
      method: 'POST',
      body: JSON.stringify({ provider }),
    }),

  sendOtp: (phone) =>
    request('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    }),

  forgotPassword: (email) =>
    request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  resetPassword: (email, token, password) =>
    request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, token, password }),
    }),

  checkUsername: (username, excludeId) =>
    request(
      `/auth/check-username?username=${encodeURIComponent(username)}${
        excludeId ? `&excludeId=${encodeURIComponent(excludeId)}` : ''
      }`
    ),

  updateProfile: (payload) =>
    request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  updateWebsite: (payload) =>
    request('/auth/website', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getMe: () => request('/auth/me'),

  getBookings: () => request('/bookings'),

  acceptBooking: (id) => request(`/bookings/${id}/accept`, { method: 'POST' }),

  declineBooking: (id, payload) =>
    request(`/bookings/${id}/decline`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  undoDeclineBooking: (id) => request(`/bookings/${id}/undo-decline`, { method: 'POST' }),

  cancelBooking: (id) => request(`/bookings/${id}/cancel`, { method: 'POST' }),

  cancelAllBookings: () => request('/bookings/cancel-all', { method: 'POST' }),

  saveAvailability: (payload) =>
    request('/bookings/availability', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  savePricing: (pricing) =>
    request('/bookings/pricing', {
      method: 'PUT',
      body: JSON.stringify({ pricing }),
    }),

  createBrandCall: (payload) =>
    request('/bookings/brand-call', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  resetDemo: (mode) =>
    request('/bookings/reset-demo', {
      method: 'POST',
      body: JSON.stringify({ mode }),
    }),

  getPublicCreator: (slug) => request(`/public/${encodeURIComponent(slug)}`),

  submitPublicBooking: (slug, payload) =>
    request(`/public/${encodeURIComponent(slug)}/book`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
