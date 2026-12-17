import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { initTheme } from './composables/useTheme'
import { useAuth } from './composables/useAuth'
import { setUnauthorizedHandler } from './services/api'
import './assets/main.css'

initTheme()

const { resetSession } = useAuth()
setUnauthorizedHandler(() => {
  resetSession()
  if (router.currentRoute.value.name !== 'login') {
    router.replace({ name: 'login' })
  }
})

createApp(App).use(router).mount('#app')

