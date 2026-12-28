import axios from "axios";
import { getAdminToken, setAdminToken } from "./auth";

const instance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor: route /api/... to /api/admin/... (unless already /api/bot/ or /api/admin/)
// and attach the shared CeyRaa Admin JWT Bearer token
instance.interceptors.request.use(
  (config) => {
    if (
      config.url &&
      config.url.startsWith("/api/") &&
      !config.url.startsWith("/api/admin/") &&
      !config.url.startsWith("/api/bot/")
    ) {
      config.url = config.url.replace(/^\/api\//, "/api/admin/");
    }

    const token = getAdminToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

instance.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (
      error.response?.status === 401 &&
      typeof window !== "undefined" &&
      !String(error.config?.url || "").includes("/auth/login")
    ) {
      setAdminToken(null);
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      "An unexpected error occurred";
    const customError = new Error(message) as any;
    customError.details = error.response?.data?.details || null;
    customError.status = error.response?.status || null;
    return Promise.reject(customError);
  }
);

const apiClient = {
  get: <T = any>(url: string, config?: any): Promise<T> => instance.get(url, config) as any,
  post: <T = any>(url: string, data?: any, config?: any): Promise<T> => instance.post(url, data, config) as any,
  put: <T = any>(url: string, data?: any, config?: any): Promise<T> => instance.put(url, data, config) as any,
  delete: <T = any>(url: string, config?: any): Promise<T> => instance.delete(url, config) as any,
};

export default apiClient;
