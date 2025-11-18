import axios from "axios";

// Read Vite env var `VITE_API_BASE_URL` in dev/prod. Example values:
// - development: "http://localhost:8000/api/v1"
// - production: "" (or "/api/v1" to use the same origin)
const VITE_API_BASE_URL =
  (import.meta as any).env?.VITE_API_BASE_URL ?? "/api/v1";

// Derive an API host (without /api/v1) to build absolute URLs for uploaded files.
const API_HOST_FALLBACK = VITE_API_BASE_URL.startsWith("http")
  ? VITE_API_BASE_URL.replace(/\/api\/v1\/?$/, "")
  : "";

export const API_HOST =
  (import.meta as any).env?.VITE_API_HOST ?? API_HOST_FALLBACK;

const api = axios.create({
  baseURL: VITE_API_BASE_URL,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response, // если успех
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);
export default api;
