import axios from "axios";
import { API_BASE } from "../config";

// Create a shared axios instance configured with the API base URL.
// Import this from anywhere in the app: `import api from 'src/lib/api'`
const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true, // Always send cookies for refresh tokens
  timeout: 30000, // 30 second timeout
});

// Add request interceptor for debugging (optional)
api.interceptors.request.use(
  (config) => {
    // Optionally log requests in development
    if (import.meta.env.DEV) {
      console.log(
        `Making ${config.method?.toUpperCase()} request to ${config.url}`,
      );
      console.log('Authorization header:', config.headers.Authorization);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

export default api;
