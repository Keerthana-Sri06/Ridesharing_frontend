import axios from "axios";

// Base URL for backend (Spring Boot). Set VITE_API_BASE_URL in .env to change it.
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

// ✅ Create a reusable axios instance
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  // No cookies/sessions: authentication uses the JWT in the Authorization header.
});

// The backend answers register/login with { token, tokenType, expiresInSeconds, user }.
// Keep the JWT under "token" and hand the pages the plain user object they already expect
// (they read id / name / email and store it under "session", "admin" or "driverId").
const storeTokenAndGetUser = (data) => {
  localStorage.setItem("token", data.token);
  return data.user;
};

// ---------------- USER (PASSENGER) ENDPOINTS ---------------- //

// ✅ Register a new passenger (also logs them in, as before)
export const registerUser = async (userData) => {
  const res = await api.post("/auth/register/passenger", userData);
  return { ...res, data: storeTokenAndGetUser(res.data) };
};

// ✅ Login passenger: credentials = { email, password }
export const loginUser = async (credentials) => {
  const res = await api.post("/auth/login", { ...credentials, role: "PASSENGER" });
  return { ...res, data: storeTokenAndGetUser(res.data) };
};

// ---------------- DRIVER ENDPOINTS ---------------- //

// ✅ Register a new driver (the driver then logs in, as before)
export const registerDriverAccount = async (driverData) => {
  return api.post("/auth/register/driver", driverData);
};

// ✅ Login driver. Returns the driver profile (id = user id, driverId = driver profile id)
export const loginDriverAccount = async ({ email, password }) => {
  const res = await api.post("/auth/login", { email, password, role: "DRIVER" });
  return storeTokenAndGetUser(res.data);
};

// ---------------- ADMIN ENDPOINTS ---------------- //

// ✅ Login admin. Returns the admin profile
export const loginAdminAccount = async ({ email, password }) => {
  const res = await api.post("/auth/login", { email, password, role: "ADMIN" });
  return storeTokenAndGetUser(res.data);
};

// ---------------- LOGOUT ---------------- //

// ✅ Ask the server to invalidate the current token (best effort - never throws)
export const revokeSession = async () => {
  const token = localStorage.getItem("token"); // read now: callers usually clear storage right after
  if (!token) return;
  try {
    await api.post("/auth/logout", null, { headers: { Authorization: `Bearer ${token}` } });
  } catch {
    // The token also expires on its own; nothing else to do.
  }
};

// ✅ Clear session from localStorage
export const logout = () => {
  revokeSession();
  localStorage.removeItem("token");
  localStorage.removeItem("session");
};
