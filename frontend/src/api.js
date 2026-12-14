const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Eroare server (${response.status})`;
    try {
      const data = await response.json();
      if (data?.error) message = data.error;
    } catch {
      // răspuns fără corp JSON
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}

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