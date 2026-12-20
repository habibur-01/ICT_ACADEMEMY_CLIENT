// api/client.js

import axios from "axios";

import {
  LOGIN_ENDPOINT,
  REGISTER_ENDPOINT,
  LOGOUT_ENDPOINT,
  REFRESH_TOKEN_ENDPOINT,
} from "../endpoint/index.js";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export const SESSION_FLAG_KEY = "hasSession";

const hasSession = () => {
  try {
    return localStorage.getItem(SESSION_FLAG_KEY) === "1";
  } catch {
    return false;
  }
};

const clearSession = () => {
  try {
    localStorage.removeItem(SESSION_FLAG_KEY);
  } catch { }
  window.dispatchEvent(new Event("auth:expired"));
};

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

let refreshPromise = null;

const refreshAccessToken = async () => {
  if (!refreshPromise) {
    refreshPromise = axios
      .post(
        `${API_BASE_URL}${REFRESH_TOKEN_ENDPOINT}`,
        {},
        { withCredentials: true }
      )
      .then(() => true)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      hasSession() &&
      !originalRequest.url?.includes(LOGIN_ENDPOINT) &&
      !originalRequest.url?.includes(REGISTER_ENDPOINT) &&
      !originalRequest.url?.includes(REFRESH_TOKEN_ENDPOINT) &&
      !originalRequest.url?.includes(LOGOUT_ENDPOINT)
    ) {
      originalRequest._retry = true;

      const refreshed = await refreshAccessToken();

      if (refreshed) {
        return api(originalRequest);
      }

      clearSession();
    }

    return Promise.reject(error);
  }
);

export default api;
