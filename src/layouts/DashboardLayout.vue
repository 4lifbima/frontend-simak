<script setup>
import { ref, onMounted } from 'vue'
import Sidebar from '@/components/Sidebar.vue'
import Topbar from '@/components/Topbar.vue'
import { useAuth } from '@/composables/useAuth'
import { api } from '@/services/api'

const collapsed = ref(false)
const mobileOpen = ref(false)
const { fetchMe, setSidebarStats } = useAuth()

onMounted(async () => {
  await fetchMe()
  try {
    const res = await api.dashboard.summary()
    const kpi = res.data?.kpi
    if (kpi) {
      setSidebarStats(kpi.recent_added_count ?? 0, kpi.aktif_percentage ?? 0)
    }
  } catch {
    // Non-blocking sidebar stat hydration
  }
})
</script>

<template>
  <div class="flex min-h-screen bg-canvas text-ink-primary">
    <Sidebar
      :collapsed="collapsed"
      :mobile-open="mobileOpen"
      @toggle-collapse="collapsed = !collapsed"
      @close-mobile="mobileOpen = false"
    />

    <div class="flex min-w-0 flex-1 flex-col">
      <main class="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 lg:px-7 lg:py-6">
        <Topbar @open-mobile="mobileOpen = true" />
        <RouterView />
      </main>
    </div>
  </div>
</template>

