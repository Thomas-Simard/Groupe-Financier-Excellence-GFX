const TOKEN_KEY = 'local_access_token';

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function apiFetch(path, options = {}) {
  const token = getToken();
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  const data = isJson ? await res.json().catch(() => ({})) : null;
  if (!res.ok) {
    const error = new Error(data?.message || `Erreur ${res.status}`);
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}

// ---- Real-time entity change subscriptions (Server-Sent Events) ----
let eventSource = null;
const subscribers = new Map(); // entity -> Set<callback>

function ensureEventSource() {
  if (eventSource) return eventSource;
  eventSource = new EventSource('/api/events');
  eventSource.addEventListener('change', (e) => {
    try {
      const { entity } = JSON.parse(e.data);
      const callbacks = subscribers.get(entity);
      if (callbacks) callbacks.forEach((cb) => cb());
    } catch {
      // ignore malformed events
    }
  });
  return eventSource;
}

function subscribeToEntity(entity, callback) {
  ensureEventSource();
  if (!subscribers.has(entity)) subscribers.set(entity, new Set());
  subscribers.get(entity).add(callback);
  return () => subscribers.get(entity)?.delete(callback);
}

function makeEntityClient(entityName) {
  return {
    list: (sort) => apiFetch(`/entities/${entityName}${sort ? `?sort=${encodeURIComponent(sort)}` : ''}`),
    create: (data) => apiFetch(`/entities/${entityName}`, { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => apiFetch(`/entities/${entityName}/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => apiFetch(`/entities/${entityName}/${id}`, { method: 'DELETE' }),
    subscribe: (callback) => subscribeToEntity(entityName, callback),
  };
}

const ENTITY_NAMES = ['InsuranceDeal', 'InvestmentDeal', 'Lead', 'Clause', 'SalesCode', 'CalendarEvent', 'Task'];

export const base44 = {
  auth: {
    async loginViaEmailPassword(email, password) {
      const { access_token } = await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      setToken(access_token);
    },
    async register({ email, password }) {
      return apiFetch('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) });
    },
    async verifyOtp({ email, otpCode }) {
      return apiFetch('/auth/verify-otp', { method: 'POST', body: JSON.stringify({ email, otpCode }) });
    },
    async resendOtp(email) {
      return apiFetch('/auth/resend-otp', { method: 'POST', body: JSON.stringify({ email }) });
    },
    setToken(token) {
      setToken(token);
    },
    async me() {
      return apiFetch('/auth/me');
    },
    logout() {
      setToken(null);
      window.location.href = '/login';
    },
    redirectToLogin() {
      window.location.href = '/login';
    },
    loginWithProvider() {
      window.alert("La connexion via Google n'est pas disponible dans cette version locale. Utilisez votre courriel et mot de passe.");
    },
    async resetPasswordRequest(email) {
      return apiFetch('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
    },
    async resetPassword({ resetToken, newPassword }) {
      return apiFetch('/auth/reset-password', { method: 'POST', body: JSON.stringify({ resetToken, newPassword }) });
    },
  },
  entities: Object.fromEntries(ENTITY_NAMES.map((name) => [name, makeEntityClient(name)])),
};
