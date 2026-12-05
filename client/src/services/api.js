const TOKEN_KEY = 'signbridge_jwt_token';
const GUEST_HISTORY_KEY = 'signbridge_guest_history';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const authToken = token !== undefined ? token : getStoredToken();
  const headers = { 'Content-Type': 'application/json' };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function getGuestHistory() {
  try {
    const raw = localStorage.getItem(GUEST_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveGuestHistoryItem(item) {
  const existing = getGuestHistory();
  const entry = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    text: item.text,
    signs: item.signs || [],
    mode: item.mode || 'phrases',
    confidence: item.confidence ?? 0.9,
    source: item.source || 'webcam',
    isFavorite: false,
    createdAt: new Date().toISOString(),
  };
  const updated = [entry, ...existing].slice(0, 100);
  localStorage.setItem(GUEST_HISTORY_KEY, JSON.stringify(updated));
  return entry;
}

export function updateGuestHistoryList(items) {
  localStorage.setItem(GUEST_HISTORY_KEY, JSON.stringify(items));
}
