import axios from "axios";

// Automatically detect environment
const getApiBaseUrl = () => {
  if (typeof window === "undefined") return "/api";

  const host = window.location.hostname;
  const isLocal =
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1";

  // Local development → backend on port 5000
  if (isLocal) {
    return "http://localhost:5000/api";
  }

  // Production → use relative path (proxy or same domain)
  return "/api";
};

// ⚠️ Always prefer automatic detection over env override
const baseURL = getApiBaseUrl();

const client = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Attach token if exists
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
