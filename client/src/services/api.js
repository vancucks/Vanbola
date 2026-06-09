const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3333/api";

export function getStoredSession() {
  const token = localStorage.getItem("bolao_token");
  const rawUser = localStorage.getItem("bolao_user");
  return {
    token,
    user: rawUser ? JSON.parse(rawUser) : null
  };
}

export function storeSession({ token, user }) {
  localStorage.setItem("bolao_token", token);
  localStorage.setItem("bolao_user", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("bolao_token");
  localStorage.removeItem("bolao_user");
}

export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem("bolao_token");
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Algo deu errado.");
  }

  return data;
}
