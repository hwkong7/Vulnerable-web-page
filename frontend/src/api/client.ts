import axios from 'axios'

// Default to "" so requests go to the same origin (nginx proxies /api -> backend,
// and the Vite dev server proxies /api as well). Override with VITE_API_BASE.
const baseURL = (import.meta.env.VITE_API_BASE as string | undefined) ?? ''

export const client = axios.create({
  baseURL,
  withCredentials: true, // send/receive the `session` cookie
  headers: { 'Content-Type': 'application/json' },
})

export default client
