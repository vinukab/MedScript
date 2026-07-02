// Centralized runtime config for the frontend
// Uses Vite environment variables. To configure the backend URL, set VITE_API_BASE in your .env file

// Relative base path — same-origin via reverse proxy (ADR-21): Vite dev proxy locally,
// edge rewrite in production. Override with VITE_API_BASE only for special setups.
export const API_BASE: string = (import.meta.env.VITE_API_BASE as string) || '/api'

export const IS_PRODUCTION = import.meta.env.MODE === 'production'

export default {
  API_BASE,
  IS_PRODUCTION
}
