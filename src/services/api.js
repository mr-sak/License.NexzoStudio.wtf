
const BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
const DEMO = import.meta.env.VITE_DEMO_MODE !== 'false'

export async function apiRequest(path, options = {}) {
  if (DEMO) {
    throw new Error('Demo mode is enabled')
  }

  if (!BASE) {
    throw new Error('VITE_API_BASE_URL is not configured')
  }

  try {
    const response = await fetch(`${BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      const detail =
        data?.detail ||
        data?.message ||
        `API request failed: ${response.status}`

      throw new Error(
        typeof detail === 'string'
          ? detail
          : JSON.stringify(detail)
      )
    }

    return data
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Cannot connect to Nexzo Studio License API')
    }

    throw error
  }
}

// API functions

export const getHealth = () =>
  apiRequest('/health')

export const getAdminStatus = () =>
  apiRequest('/admin/status')

export const getLicenses = () =>
  apiRequest('/admin/licenses')

export const createLicense = (payload) =>
  apiRequest('/admin/licenses', {
    method: 'POST',
    body: JSON.stringify(payload)
  })

export const revokeLicense = (payload) =>
  apiRequest('/admin/licenses/revoke', {
    method: 'POST',
    body: JSON.stringify(payload)
  })

export const verifyLicense = (payload) =>
  apiRequest('/license/verify', {
    method: 'POST',
    body: JSON.stringify(payload)
  })
