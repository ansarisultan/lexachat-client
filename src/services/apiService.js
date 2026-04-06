import axios from "axios";
import { safeLocalStorageGet } from "../utils/safeStorage";

const DESKTOP_REMOTE_FALLBACK = "https://lexachat-server.onrender.com/api";

const normalizeApiBase = (value) => {
  if (!value) return value;
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!trimmed) return "/api";
  return trimmed.endsWith("/api") ? trimmed : `${trimmed}/api`;
};

const isDesktopRuntime = () => {
  if (typeof window === "undefined") return false;

  const isElectron =
    typeof navigator !== "undefined" && navigator.userAgent.includes("Electron");

  return (
    window.location.protocol === "file:" ||
    isElectron ||
    Boolean(window.desktop?.isElectron)
  );
};

const getDesktopApiCandidates = () => {
  const candidates = [];
  const localDesktopBase = normalizeApiBase(window.desktop?.apiBaseUrl);
  const remoteDesktopBase =
    normalizeApiBase(window.desktop?.remoteApiBaseUrl) ||
    normalizeApiBase(DESKTOP_REMOTE_FALLBACK);

  // Remote backend (deployed, fully configured) is the PRIMARY for desktop.
  // Local backend is only a fallback (useful if developer runs with .env).
  if (remoteDesktopBase) {
    candidates.push(remoteDesktopBase);
  }

  if (localDesktopBase && !candidates.includes(localDesktopBase)) {
    candidates.push(localDesktopBase);
  } else if (!localDesktopBase && !candidates.includes("http://127.0.0.1:5000/api")) {
    candidates.push("http://127.0.0.1:5000/api");
  }

  return candidates;
};

const getApiBaseUrl = () => {
  if (typeof window === "undefined") return "/api";

  if (isDesktopRuntime()) {
    return getDesktopApiCandidates()[0];
  }

  const envBaseUrl = normalizeApiBase(import.meta.env?.VITE_API_BASE_URL);
  if (envBaseUrl) {
    return envBaseUrl;
  }

  const host = window.location.hostname;
  const isLocal = host === "localhost" || host === "127.0.0.1" || host === "::1";

  if (isLocal) {
    return "http://localhost:5000/api";
  }

  return "/api";
};

const desktopApiCandidates =
  typeof window !== "undefined" && isDesktopRuntime() ? getDesktopApiCandidates() : [];

const baseURL = getApiBaseUrl();

const client = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

const storedToken = safeLocalStorageGet("token", "");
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

const buildAbsoluteUrl = (apiBase, url) => {
  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  const normalizedPath = url.startsWith("/") ? url : `/${url}`;
  return `${apiBase}${normalizedPath}`;
};

const shouldTryDesktopFallback = (error, attemptedBaseUrl, requestUrl) => {
  if (!isDesktopRuntime()) return false;
  if (!desktopApiCandidates.length || desktopApiCandidates.length < 2) return false;
  if (!attemptedBaseUrl || attemptedBaseUrl !== desktopApiCandidates[0]) return false;
  if (/^https?:\/\//i.test(requestUrl || "")) return false;

  const status = error?.response?.status;
  if (!status) return true;

  return status >= 500 || status === 503;
};

const request = async (method, url, dataOrConfig, maybeConfig) => {
  const isBodyMethod = method === "post" || method === "put" || method === "patch";
  const config = isBodyMethod ? { ...(maybeConfig || {}) } : { ...(dataOrConfig || {}) };
  const data = isBodyMethod ? dataOrConfig : undefined;
  const attemptedBaseUrl = config.baseURL || client.defaults.baseURL;

  try {
    return await client.request({
      method,
      url,
      data,
      ...config,
    });
  } catch (error) {
    if (!shouldTryDesktopFallback(error, attemptedBaseUrl, url)) {
      throw error;
    }

    const fallbackBaseUrl = desktopApiCandidates[1];
    return client.request({
      method,
      url: buildAbsoluteUrl(fallbackBaseUrl, url),
      data,
      ...config,
      baseURL: undefined,
    });
  }
};

const apiService = {
  setToken,
  baseURL,
  desktopApiCandidates,

  get: (url, config) => request("get", url, config),
  post: (url, data, config) => request("post", url, data, config),
  patch: (url, data, config) => request("patch", url, data, config),
  put: (url, data, config) => request("put", url, data, config),
  delete: (url, config) => request("delete", url, config),
};

export default apiService;
