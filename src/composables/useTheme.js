import { ref } from 'vue'

const THEME_KEY = 'sim_akademik_theme'
const isDark = ref(false)

function applyTheme(dark) {
  isDark.value = dark
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', dark)
  }
  try {
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light')
  } catch {
    // Ignore storage errors
  }
}

export function initTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    applyTheme(saved === 'dark')
  } catch {
    applyTheme(false)
  }
}

export function useTheme() {
  function toggleTheme() {
    applyTheme(!isDark.value)
  }

  return { isDark, toggleTheme, setDark: applyTheme }
}

