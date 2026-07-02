// Centralized runtime config for the frontend
// Uses Vite environment variables. To configure the backend URL, set VITE_API_BASE in your .env file

export const API_BASE: string = (import.meta.env.VITE_API_BASE as string) || 'http://localhost:4000'

export const IS_PRODUCTION = import.meta.env.MODE === 'production'

export default {
  API_BASE,
  IS_PRODUCTION
}
