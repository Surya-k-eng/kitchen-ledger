// One small wrapper so every page handles errors the same way.
const BASE = import.meta.env.VITE_API_URL || "";

async function request(path, method = "GET", body) {
  const res = await fetch(`${BASE}/api${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || "Request failed");
    err.details = data.details;
    throw err;
  }
  return data;
}

export const api = {
  get: (p) => request(p),
  post: (p, b) => request(p, "POST", b),
  patch: (p, b) => request(p, "PATCH", b),
  del: (p) => request(p, "DELETE"),
};

export const money = (n) => `₹${Number(n || 0).toFixed(2)}`;
