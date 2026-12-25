import axios from "axios";

// Attaches the stored JWT ("token" in localStorage) to every axios request that targets our
// own backend, so existing pages that call axios directly keep working without changes.
// The token is never sent to other hosts (e.g. third-party services).
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";
const API_ORIGIN = new URL(API_BASE).origin;

axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  const url = config.url || "";
  if (token && url.startsWith(API_ORIGIN) && !config.headers?.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
