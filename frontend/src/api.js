import axios from "axios";

const API = axios.create({
  baseURL: (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, ""),
  timeout: 15000,
});

export function clearSession() {
  for (const key of ["token", "role", "email"]) localStorage.removeItem(key);
}

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && config.url !== "/auth/login") config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && error.config?.url !== "/auth/login") {
      clearSession();
      window.location.replace("/login");
    }
    return Promise.reject(error);
  }
);

export default API;
