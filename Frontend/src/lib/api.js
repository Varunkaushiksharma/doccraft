import axios from "axios";

// Which backend to call. Set VITE_API_URL to override (.env.local locally, Vercel settings in production).
// Without it: npm run dev uses your local backend, a production build uses the live one.
const BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:8080/api" : "https://doccraft-lu3q.onrender.com/api");
const TOKEN_KEY = "doccraft_token";

const api = axios.create({ baseURL: BASE_URL, timeout: 120000 });

// Send the login token with every request, if there is one.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired login sends the user back to the login page.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** Get a readable message out of an axios error (including blob responses). */
export async function errorMessage(err, fallback = "Something went wrong. Please try again.") {
  if (!err.response) return "Cannot reach the server. Check your connection and try again.";
  let data = err.response.data;
  // File downloads use responseType "blob", so error bodies arrive as a Blob too.
  if (data instanceof Blob) {
    try { data = JSON.parse(await data.text()); } catch { data = null; }
  }
  return data?.message || data?.error || fallback;
}

/** Upload file(s) to /convert/<endpoint> and return the converted file as a blob. */
export async function convertFile(endpoint, files, params = {}, onUploadProgress) {
  const form = new FormData();
  if (Array.isArray(files)) files.forEach((f) => form.append("files", f));
  else form.append("file", files);
  Object.entries(params).forEach(([key, value]) => form.append(key, value));

  const res = await api.post(`/convert/${endpoint}`, form, {
    responseType: "blob",
    onUploadProgress: (e) => e.total && onUploadProgress?.(Math.round((e.loaded * 100) / e.total)),
  });

  const disposition = res.headers["content-disposition"] ?? "";
  const filename = disposition.match(/filename="?([^";]+)"?/)?.[1];
  return { blob: res.data, filename };
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export const authAPI = {
  login: (email, password) => api.post("/auth/login", { email, password }),
  register: (name, email, password) => api.post("/auth/register", { name, email, password }),
  logout: () => api.post("/auth/logout"),
  me: () => api.get("/auth/me"),
};

export const historyAPI = {
  list: (page = 0, size = 10) => api.get(`/history?page=${page}&size=${size}`),
  remove: (id) => api.delete(`/history/${id}`),
};
