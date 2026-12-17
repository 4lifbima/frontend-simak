import { ref, computed } from 'vue'
import {
  api,
  clearStoredAuth,
  getStoredToken,
  getStoredUser,
  setStoredAuth,
  setStoredUser,
} from '@/services/api'

const token = ref(getStoredToken())
const user = ref(getStoredUser())
const loading = ref(false)
const notificationCount = ref(0)
const activePercentage = ref(0)

export function useAuth() {
  const isAuthenticated = computed(() => Boolean(token.value))
  const firstName = computed(() => {
    const nama = user.value?.nama?.trim() || 'Pengguna'
    return nama.split(/\s+/)[0]
  })
  const initials = computed(() => {
    const nama = user.value?.nama?.trim() || 'SA'
    const parts = nama.split(/\s+/).slice(0, 2)
    return parts.map((p) => p[0]?.toUpperCase() || '').join('') || 'SA'
  })

  async function login(credentials) {
    loading.value = true
    try {
      const res = await api.auth.login(credentials)
      token.value = res.data.token
      user.value = res.data.user
      setStoredAuth(res.data.token, res.data.user)
      return res
    } finally {
      loading.value = false
    }
  }

  async function register(payload) {
    loading.value = true
    try {
      const res = await api.auth.register(payload)
      token.value = res.data.token
      user.value = res.data.user
      setStoredAuth(res.data.token, res.data.user)
      return res
    } finally {
      loading.value = false
    }
  }

  async function fetchMe() {
    if (!token.value) return null
    try {
      const res = await api.auth.me()
      user.value = res.data
      setStoredUser(res.data)
      return res.data
    } catch {
      return null
    }
  }

  function updateLocalUser(nextUser) {
    user.value = nextUser
    setStoredUser(nextUser)
  }

  function resetSession() {
    token.value = ''
    user.value = null
    clearStoredAuth()
  }

  async function logout() {
    try {
      if (token.value) {
        await api.auth.logout()
      }
    } catch {
      // Ignore network/401 on logout so local session is always cleared cleanly.
    } finally {
      resetSession()
    }
  }

  function setSidebarStats(count, pct) {
    if (typeof count === 'number') notificationCount.value = count
    if (typeof pct === 'number') activePercentage.value = pct
  }

  return {
    token,
    user,
    loading,
    isAuthenticated,
    firstName,
    initials,
    notificationCount,
    activePercentage,
    login,
    register,
    fetchMe,
    updateLocalUser,
    resetSession,
    logout,
    setSidebarStats,
  }
}

