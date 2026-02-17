import axios from "axios";

const normalizeApiBase = (value) => {
  if (!value) return value;
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!trimmed) return "/api";
  return trimmed.endsWith("/api") ? trimmed : `${trimmed}/api`;
};

const getApiBaseUrl = () => {
  const envBaseUrl = normalizeApiBase(import.meta.env?.VITE_API_BASE_URL);
  if (envBaseUrl) {
    return envBaseUrl;
  }

  if (typeof window === "undefined") return "/api";

  const host = window.location.hostname;
  const isLocal = host === "localhost" || host === "127.0.0.1" || host === "::1";

  if (isLocal) {
    return "http://localhost:5000/api";
  }

  // Production fallback to hosted backend when no frontend env var is provided.
  return "https://lexachat-server.onrender.com/api";
};

const baseURL = getApiBaseUrl();

const client = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

const storedToken = localStorage.getItem("token");
if (storedToken) {
  client.defaults.headers.common["Authorization"] = `Bearer ${storedToken}`;
}

const setToken = (token) => {
  if (token) {
    client.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete client.defaults.headers.common["Authorization"];
  }
};

const apiService = {
  setToken,
  baseURL,

  get: (url, config) => client.get(url, config),
  post: (url, data, config) => client.post(url, data, config),
  patch: (url, data, config) => client.patch(url, data, config),
  put: (url, data, config) => client.put(url, data, config),
  delete: (url, config) => client.delete(url, config),
};

export default apiService;
