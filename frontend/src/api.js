// Toate cererile HTTP stau aici; componentele nu apelează fetch direct.
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";
const TOKEN_KEY = "restaurant_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// AuthProvider înregistrează aici o funcție de ieșire din cont, pentru 401
let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

// Funcție comună: trimite JSON, adaugă token-ul și aruncă eroare dacă răspunsul nu este 2xx
async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    // Token expirat sau invalid pe o rută protejată: ieșire din cont
    if (res.status === 401 && token && !path.startsWith("/auth/")) {
      onUnauthorized();
    }
    throw new Error(body.error || `Eroare server: ${res.status}`);
  }

  return res.status === 204 ? null : res.json();
}

// Autentificare
export function login(email, parola) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, parola }),
  });
}

export function register(nume, email, parola, rol) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ nume, email, parola, rol }),
  });
}

export function fetchMe() {
  return request("/auth/me");
}

// Manager: gestionarea cererilor de acces pentru angajați noi
export function getCereri() {
  return request("/auth/cereri");
}

export function updateCerereStatus(id, status) {
  return request(`/auth/cereri/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

// Comenzi & categorii
export function getComenzi() {
  return request("/comenzi");
}

export function getComanda(id) {
  return request(`/comenzi/${id}`);
}

export function getCategorii() {
  return request("/categorii");
}

export function createComanda(payload) {
  return request("/comenzi", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateComanda(id, payload) {
  return request(`/comenzi/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteComanda(id) {
  return request(`/comenzi/${id}`, {
    method: "DELETE",
  });
}
