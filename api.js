const BASE = import.meta.env.VITE_API_BASE_URL || ''
const DEMO = import.meta.env.VITE_DEMO_MODE !== 'false'

export async function apiRequest(path, options = {}) {
  if (DEMO) throw new Error('Demo mode is enabled')
  if (!BASE) throw new Error('Set VITE_API_BASE_URL in your .env file')
  const response = await fetch(`${BASE.replace(/\/$/, '')}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  })
  if (!response.ok) throw new Error(`API request failed: ${response.status}`)
  return response.json()
}