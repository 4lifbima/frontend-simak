<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import {
  Menu,
  MessageSquare,
  Bell,
  Search,
  MoreHorizontal,
  X,
  UserPlus,
  BookOpenCheck,
  BriefcaseBusiness,
  Settings,
  LogOut,
  Loader2,
} from 'lucide-vue-next'
import { useAuth } from '@/composables/useAuth'
import { useToast } from '@/composables/useToast'
import { api } from '@/services/api'
import StatusBadge from '@/components/StatusBadge.vue'

defineProps({
  subtitle: {
    type: String,
    default: 'Pantau dan kelola data akademik secara real-time — tetap rapi!',
  },
})

const emit = defineEmits(['open-mobile'])

const router = useRouter()
const toast = useToast()
const { firstName, notificationCount, logout } = useAuth()

const searchQuery = ref('')
const searchResults = ref([])
const searchLoading = ref(false)
const searchOpen = ref(false)
const menuOpen = ref(false)
const searchBoxRef = ref(null)
const menuBoxRef = ref(null)
let searchTimer = null

function handleSearchInput() {
  const q = searchQuery.value.trim()
  if (searchTimer) window.clearTimeout(searchTimer)
  if (!q) {
    searchResults.value = []
    searchOpen.value = false
    return
  }
  searchOpen.value = true
  searchLoading.value = true
  searchTimer = window.setTimeout(async () => {
    try {
      const res = await api.search(q)
      searchResults.value = res.data || []
    } catch {
      searchResults.value = []
    } finally {
      searchLoading.value = false
    }
  }, 260)
}

function clearSearch() {
  searchQuery.value = ''
  searchResults.value = []
  searchOpen.value = false
}

function selectResult(item) {
  clearSearch()
  router.push({ path: item.route, query: { search: item.nama } })
}

function dotColor(kategori) {
  if (kategori === 'Mahasiswa') return 'bg-accent-orange'
  if (kategori === 'Dosen') return 'bg-accent-blue'
  return 'bg-accent-pink'
}

function navigateQuick(path, query = {}) {
  menuOpen.value = false
  router.push({ path, query })
}

async function handleLogout() {
  menuOpen.value = false
  await logout()
  toast.info('Anda telah keluar dari sistem.')
  router.replace('/login')
}

function handleClickOutside(e) {
  if (searchBoxRef.value && !searchBoxRef.value.contains(e.target)) {
    searchOpen.value = false
  }
  if (menuBoxRef.value && !menuBoxRef.value.contains(e.target)) {
    menuOpen.value = false
  }
}

onMounted(() => document.addEventListener('click', handleClickOutside))
onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
  if (searchTimer) window.clearTimeout(searchTimer)
})
</script>

<template>
  <header class="flex flex-col gap-4 pb-5 sm:flex-row sm:items-center sm:justify-between">
    <div class="flex items-start gap-3">
      <button
        type="button"
        class="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-ink-primary shadow-[var(--shadow-nav)] lg:hidden"
        aria-label="Buka menu navigasi"
        @click="emit('open-mobile')"
      >
        <Menu class="h-5 w-5" />
      </button>
      <div class="min-w-0">
        <h1 class="truncate text-[22px] font-semibold tracking-tight text-ink-primary sm:text-[24px]">
          Selamat Datang, {{ firstName }}!
        </h1>
        <p class="mt-0.5 text-[13px] text-ink-secondary">
          {{ subtitle }}
        </p>
      </div>
    </div>

    <div class="flex items-center gap-2.5">
      <!-- Activity button -->
      <RouterLink
        to="/notifikasi"
        title="Aktivitas terbaru"
        class="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-ink-secondary transition hover:text-ink-primary shadow-[var(--shadow-nav)]"
      >
        <MessageSquare class="h-[17px] w-[17px]" :stroke-width="1.75" />
        <span
          v-if="notificationCount > 0"
          class="absolute -right-1 -top-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-canvas"
        >
          {{ notificationCount > 9 ? '9+' : notificationCount }}
        </span>
      </RouterLink>

      <!-- Bell button -->
      <RouterLink
        to="/notifikasi"
        title="Notifikasi"
        class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-ink-secondary transition hover:text-ink-primary shadow-[var(--shadow-nav)]"
      >
        <Bell class="h-[17px] w-[17px]" :stroke-width="1.75" />
      </RouterLink>

      <!-- Global Search -->
      <div ref="searchBoxRef" class="relative flex-1 sm:w-[250px] md:w-[280px] sm:flex-none">
        <Search class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Cari mahasiswa, dosen, staf..."
          class="h-10 w-full rounded-full border border-border bg-surface pl-10 pr-8 text-[13px] text-ink-primary placeholder:text-ink-muted outline-none transition focus:border-accent-orange focus:ring-3 focus:ring-accent-orange/15 shadow-[var(--shadow-nav)]"
          @input="handleSearchInput"
          @focus="searchQuery.trim() && (searchOpen = true)"
        />
        <button
          v-if="searchQuery"
          type="button"
          class="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-muted hover:text-ink-primary"
          aria-label="Hapus pencarian"
          @click="clearSearch"
        >
          <X class="h-3.5 w-3.5" />
        </button>

        <!-- Search results dropdown -->
        <div
          v-if="searchOpen"
          class="absolute right-0 top-12 z-50 w-full min-w-[290px] overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-popover)]"
        >
          <div v-if="searchLoading" class="flex items-center justify-center gap-2 py-6 text-[13px] text-ink-secondary">
            <Loader2 class="h-4 w-4 animate-spin text-accent-orange" />
            Mencari data...
          </div>
          <div v-else-if="searchResults.length === 0" class="px-4 py-6 text-center text-[13px] text-ink-muted">
            Tidak ada hasil untuk "{{ searchQuery }}".
          </div>
          <ul v-else class="max-h-72 divide-y divide-border overflow-y-auto">
            <li v-for="item in searchResults" :key="`${item.kategori}-${item.id}`">
              <button
                type="button"
                class="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-surface-subtle"
                @click="selectResult(item)"
              >
                <span :class="['h-2 w-2 shrink-0 rounded-full', dotColor(item.kategori)]" />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-[13px] font-medium text-ink-primary">{{ item.nama }}</p>
                  <p class="truncate text-[11px] text-ink-muted">
                    {{ item.kategori }} · {{ item.kode }} · {{ item.subtitle }}
                  </p>
                </div>
                <StatusBadge :status="item.status" />
              </button>
            </li>
          </ul>
        </div>
      </div>

      <!-- Overflow menu -->
      <div ref="menuBoxRef" class="relative">
        <button
          type="button"
          class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-ink-secondary transition hover:text-ink-primary shadow-[var(--shadow-nav)]"
          aria-label="Menu lainnya"
          @click="menuOpen = !menuOpen"
        >
          <MoreHorizontal class="h-[18px] w-[18px]" />
        </button>

        <div
          v-if="menuOpen"
          class="absolute right-0 top-12 z-50 w-52 overflow-hidden rounded-2xl border border-border bg-surface p-1.5 shadow-[var(--shadow-popover)]"
        >
          <button
            type="button"
            class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-ink-primary hover:bg-surface-subtle"
            @click="navigateQuick('/mahasiswa', { action: 'add' })"
          >
            <UserPlus class="h-4 w-4 text-accent-orange" />
            Tambah Mahasiswa
          </button>
          <button
            type="button"
            class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-ink-primary hover:bg-surface-subtle"
            @click="navigateQuick('/dosen', { action: 'add' })"
          >
            <BookOpenCheck class="h-4 w-4 text-accent-blue" />
            Tambah Dosen
          </button>
          <button
            type="button"
            class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-ink-primary hover:bg-surface-subtle"
            @click="navigateQuick('/staf', { action: 'add' })"
          >
            <BriefcaseBusiness class="h-4 w-4 text-accent-pink" />
            Tambah Staf
          </button>
          <div class="my-1 border-t border-border" />
          <button
            type="button"
            class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-ink-primary hover:bg-surface-subtle"
            @click="navigateQuick('/pengaturan')"
          >
            <Settings class="h-4 w-4 text-ink-secondary" />
            Pengaturan Akun
          </button>
          <button
            type="button"
            class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-danger hover:bg-danger-bg"
            @click="handleLogout"
          >
            <LogOut class="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

