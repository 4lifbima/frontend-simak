const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api').replace(/\/+$/, '')

const TOKEN_KEY = 'sim_akademik_token'
const USER_KEY = 'sim_akademik_user'

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}

export function setStoredAuth(token, user) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function setStoredUser(user) {
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export class ApiError extends Error {
  constructor(message, status = 0, payload = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

let onUnauthorizedCallback = null
export function setUnauthorizedHandler(fn) {
  onUnauthorizedCallback = fn
}

export async function request(path, options = {}) {
  const { method = 'GET', body, params, skipAuthRedirect = false } = options
  let url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`

  if (params) {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        qs.set(key, String(val))
      }
    })
    const queryStr = qs.toString()
    if (queryStr) url += `?${queryStr}`
  }

  const headers = { Accept: 'application/json' }
  const token = getStoredToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  let response
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('Tidak dapat terhubung ke server backend. Pastikan API Golang sedang berjalan.', 0)
  }

  let payload = null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    try {
      payload = await response.json()
    } catch {
      payload = null
    }
  }

  if (response.status === 401 && !skipAuthRedirect && typeof onUnauthorizedCallback === 'function') {
    onUnauthorizedCallback()
  }

  if (!response.ok || (payload && payload.success === false)) {
    const msg = payload?.message || `Permintaan gagal dengan status ${response.status}.`
    throw new ApiError(msg, response.status, payload)
  }

  return payload
}

export const api = {
  auth: {
    register: (data) => request('/auth/register', { method: 'POST', body: data, skipAuthRedirect: true }),
    login: (data) => request('/auth/login', { method: 'POST', body: data, skipAuthRedirect: true }),
    logout: () => request('/auth/logout', { method: 'POST', skipAuthRedirect: true }),
    me: () => request('/auth/me'),
    updateProfile: (data) => request('/auth/profile', { method: 'PUT', body: data }),
    updatePassword: (data) => request('/auth/password', { method: 'PUT', body: data }),
  },
  dashboard: {
    summary: (params) => request('/dashboard/summary', { params }),
  },
  search: (q) => request('/search', { params: { q } }),
  mahasiswa: {
    list: (params) => request('/mahasiswa', { params }),
    get: (id) => request(`/mahasiswa/${id}`),
    create: (data) => request('/mahasiswa', { method: 'POST', body: data }),
    update: (id, data) => request(`/mahasiswa/${id}`, { method: 'PUT', body: data }),
    remove: (id) => request(`/mahasiswa/${id}`, { method: 'DELETE' }),
  },
  dosen: {
    list: (params) => request('/dosen', { params }),
    get: (id) => request(`/dosen/${id}`),
    create: (data) => request('/dosen', { method: 'POST', body: data }),
    update: (id, data) => request(`/dosen/${id}`, { method: 'PUT', body: data }),
    remove: (id) => request(`/dosen/${id}`, { method: 'DELETE' }),
  },
  staf: {
    list: (params) => request('/staf', { params }),
    get: (id) => request(`/staf/${id}`),
    create: (data) => request('/staf', { method: 'POST', body: data }),
    update: (id, data) => request(`/staf/${id}`, { method: 'PUT', body: data }),
    remove: (id) => request(`/staf/${id}`, { method: 'DELETE' }),
  },
}

