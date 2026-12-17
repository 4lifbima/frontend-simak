<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Home,
  GraduationCap,
  BookOpenCheck,
  BriefcaseBusiness,
  Bell,
  PanelLeftClose,
  PanelLeftOpen,
  Moon,
  Settings,
  LogOut,
  MoreHorizontal,
  Sparkles,
  X,
} from 'lucide-vue-next'
import BrandLogo from '@/components/BrandLogo.vue'
import { useAuth } from '@/composables/useAuth'
import { useTheme } from '@/composables/useTheme'
import { useToast } from '@/composables/useToast'

const props = defineProps({
  collapsed: { type: Boolean, default: false },
  mobileOpen: { type: Boolean, default: false },
})

const emit = defineEmits(['toggle-collapse', 'close-mobile'])

const route = useRoute()
const router = useRouter()
const { user, initials, notificationCount, activePercentage, logout } = useAuth()
const { isDark, toggleTheme } = useTheme()
const toast = useToast()

const navItems = computed(() => [
  { label: 'Dashboard', to: '/dashboard', icon: Home },
  { label: 'Data Mahasiswa', to: '/mahasiswa', icon: GraduationCap },
  { label: 'Data Dosen', to: '/dosen', icon: BookOpenCheck },
  { label: 'Staf Administrasi', to: '/staf', icon: BriefcaseBusiness },
  {
    label: 'Notifikasi',
    to: '/notifikasi',
    icon: Bell,
    badge: notificationCount.value > 0 ? (notificationCount.value > 9 ? '9+' : String(notificationCount.value)) : '',
  },
])

const isActive = (path) => route.path === path

async function handleLogout() {
  await logout()
  toast.info('Anda telah keluar dari sistem.')
  emit('close-mobile')
  router.replace('/login')
}

function goQuickAdd() {
  emit('close-mobile')
  router.push({ path: '/mahasiswa', query: { action: 'add' } })
}
</script>

<template>
  <!-- Mobile backdrop -->
  <Transition
    enter-active-class="transition-opacity duration-200"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition-opacity duration-150"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="mobileOpen"
      class="fixed inset-0 z-40 bg-black/30 backdrop-blur-[1px] lg:hidden"
      @click="emit('close-mobile')"
    />
  </Transition>

  <aside
    :class="[
      'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-sidebar transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
      collapsed ? 'w-[78px]' : 'w-[248px]',
      mobileOpen ? 'translate-x-0' : '-translate-x-full',
    ]"
  >
    <!-- Brand header -->
    <div class="flex h-[68px] shrink-0 items-center justify-between px-4">
      <RouterLink
        to="/dashboard"
        class="flex min-w-0 items-center overflow-hidden"
        @click="emit('close-mobile')"
      >
        <BrandLogo :collapsed="collapsed" />
      </RouterLink>

      <button
        type="button"
        class="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-secondary transition hover:bg-surface hover:text-ink-primary lg:inline-flex"
        :title="collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'"
        @click="emit('toggle-collapse')"
      >
        <PanelLeftOpen v-if="collapsed" class="h-4 w-4" />
        <PanelLeftClose v-else class="h-4 w-4" />
      </button>

      <button
        type="button"
        class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-secondary hover:bg-surface hover:text-ink-primary lg:hidden"
        aria-label="Tutup menu"
        @click="emit('close-mobile')"
      >
        <X class="h-4 w-4" />
      </button>
    </div>

    <!-- Primary nav -->
    <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-2" aria-label="Navigasi utama">
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        :title="collapsed ? item.label : undefined"
        :class="[
          'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-all',
          collapsed ? 'justify-center px-2' : '',
          isActive(item.to)
            ? 'border border-border bg-surface text-ink-primary shadow-[var(--shadow-nav)]'
            : 'border border-transparent text-ink-secondary hover:bg-surface/70 hover:text-ink-primary',
        ]"
        @click="emit('close-mobile')"
      >
        <component
          :is="item.icon"
          :class="[
            'h-[18px] w-[18px] shrink-0 transition-colors',
            isActive(item.to) ? 'text-ink-primary' : 'text-ink-secondary group-hover:text-ink-primary',
          ]"
          :stroke-width="isActive(item.to) ? 2.1 : 1.75"
        />
        <span v-if="!collapsed" class="flex-1 truncate">{{ item.label }}</span>
        <span
          v-if="!collapsed && item.badge"
          class="inline-flex min-w-[20px] items-center justify-center rounded-full bg-danger px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white"
        >
          {{ item.badge }}
        </span>
      </RouterLink>
    </nav>

    <!-- Bottom section -->
    <div class="shrink-0 space-y-3 px-3 pb-3.5 pt-2">
      <!-- Compact info card -->
      <div
        v-if="!collapsed"
        class="rounded-2xl border border-border bg-surface p-3.5 shadow-[var(--shadow-nav)]"
      >
        <div class="flex items-center gap-1.5">
          <Sparkles class="h-3.5 w-3.5 text-accent-orange" />
          <span class="text-[12.5px] font-semibold text-ink-primary">Status Akademik</span>
          <span class="ml-auto rounded-md bg-accent-orange px-1.5 py-0.5 text-[10px] font-semibold text-white">
            Aktif
          </span>
        </div>
        <div class="mt-2.5 flex items-center gap-2">
          <span class="text-[11px] font-medium text-ink-secondary whitespace-nowrap tabular-nums">
            {{ activePercentage }}% aktif
          </span>
          <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-border">
            <div
              class="h-full rounded-full bg-ink-primary transition-all duration-300"
              :style="{ width: `${Math.min(100, Math.max(0, activePercentage))}%` }"
            />
          </div>
        </div>
        <p class="mt-2 text-[11px] leading-relaxed text-ink-muted">
          Data mahasiswa, dosen, dan staf tersimpan aman di MySQL secara real-time.
        </p>
        <button
          type="button"
          class="btn-primary mt-3 w-full rounded-lg px-3 py-2 text-[12px] font-medium"
          @click="goQuickAdd"
        >
          Tambah Data Baru
        </button>
      </div>

      <!-- Utility links -->
      <div class="space-y-0.5 border-t border-border pt-2.5">
        <button
          type="button"
          :title="collapsed ? 'Mode Gelap' : undefined"
          :class="[
            'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium text-ink-secondary transition hover:bg-surface/70 hover:text-ink-primary',
            collapsed ? 'justify-center px-2' : '',
          ]"
          @click="toggleTheme"
        >
          <Moon class="h-[17px] w-[17px] shrink-0" :stroke-width="1.75" />
          <span v-if="!collapsed" class="flex-1 text-left">Dark Mode</span>
          <span
            v-if="!collapsed"
            :class="[
              'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors',
              isDark ? 'bg-accent-orange' : 'bg-border',
            ]"
          >
            <span
              :class="[
                'inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform',
                isDark ? 'translate-x-4.5' : 'translate-x-1',
              ]"
            />
          </span>
        </button>

        <RouterLink
          to="/pengaturan"
          :title="collapsed ? 'Pengaturan' : undefined"
          :class="[
            'flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition',
            collapsed ? 'justify-center px-2' : '',
            isActive('/pengaturan')
              ? 'bg-surface text-ink-primary border border-border shadow-[var(--shadow-nav)]'
              : 'border border-transparent text-ink-secondary hover:bg-surface/70 hover:text-ink-primary',
          ]"
          @click="emit('close-mobile')"
        >
          <Settings class="h-[17px] w-[17px] shrink-0" :stroke-width="1.75" />
          <span v-if="!collapsed" class="truncate">Pengaturan</span>
        </RouterLink>

        <button
          type="button"
          :title="collapsed ? 'Logout' : undefined"
          :class="[
            'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium text-ink-secondary transition hover:bg-danger-bg hover:text-danger',
            collapsed ? 'justify-center px-2' : '',
          ]"
          @click="handleLogout"
        >
          <LogOut class="h-[17px] w-[17px] shrink-0" :stroke-width="1.75" />
          <span v-if="!collapsed" class="truncate">Logout</span>
        </button>
      </div>

      <!-- Profile card -->
      <RouterLink
        to="/pengaturan"
        :title="collapsed ? (user?.nama || 'Profil') : undefined"
        :class="[
          'flex items-center gap-2.5 rounded-2xl border border-border bg-surface p-2 transition hover:border-ink-muted/40 shadow-[var(--shadow-nav)]',
          collapsed ? 'justify-center' : '',
        ]"
        @click="emit('close-mobile')"
      >
        <div
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-orange/12 text-[12px] font-semibold text-accent-orange"
        >
          {{ initials }}
        </div>
        <div v-if="!collapsed" class="min-w-0 flex-1">
          <p class="truncate text-[13px] font-semibold text-ink-primary leading-tight">
            {{ user?.nama || 'Pengguna' }}
          </p>
          <p class="truncate text-[11px] text-ink-muted capitalize">
            {{ user?.role || 'admin' }}
          </p>
        </div>
        <MoreHorizontal v-if="!collapsed" class="h-4 w-4 shrink-0 text-ink-muted" />
      </RouterLink>
    </div>
  </aside>
</template>

