import axios from "axios";

/**
 * Shob API call ei instance diye jabe.
 * - baseURL "/api": dev e Vite proxy backend e pathay.
 *   Production e frontend/backend alada domain hole .env e VITE_API_URL=https://api.yoursite.com/api
 * - withCredentials: cookie (accessToken/refreshToken) shob request e jabe.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
});

// Ei URL gulo te 401 ashle refresh chesta korbo na
const NO_REFRESH = ["/auth/login", "/auth/register", "/auth/refresh", "/auth/logout"];

let refreshing = null; // ek shathe onek request 401 pele refresh ekbar-i hobe

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const isAuthError = error.response?.status === 401;
    const skip = !original || original._retry || NO_REFRESH.some((p) => original.url?.includes(p));

    if (!isAuthError || skip) return Promise.reject(error);

    original._retry = true;
    try {
      refreshing ??= api.post("/auth/refresh").finally(() => {
        refreshing = null;
      });
      await refreshing;
      return api(original); // notun cookie diye abar pathai
    } catch {
      // Refresh o fail: session shesh. Auth store eta shune user null kore dey.
      window.dispatchEvent(new Event("auth:expired"));
      return Promise.reject(error);
    }
  }
);

// Backend er error: { success: false, message, errors?: [{ field, message }] }
export const getErrorMessage = (err) =>
  err.response?.data?.message || "Server er sathe connect hocche na, abar chesta korun";

// Form er field-wise error: { phone: "Valid number din", ... }
export const getFieldErrors = (err) =>
  Object.fromEntries((err.response?.data?.errors || []).map((e) => [e.field, e.message]));

export default api;