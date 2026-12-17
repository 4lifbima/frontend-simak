<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  RefreshCw,
  GraduationCap,
  BookOpenCheck,
  BriefcaseBusiness,
  Flame,
  Hourglass,
  Search,
  ArrowUpDown,
  SlidersHorizontal,
  ArrowRight,
  UserPlus,
  Bell,
  Settings,
  Users,
  X,
} from 'lucide-vue-next'
import StatCard from '@/components/StatCard.vue'
import ProgressChart from '@/components/ProgressChart.vue'
import DistributionChart from '@/components/DistributionChart.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { api } from '@/services/api'
import { useAuth } from '@/composables/useAuth'
import { useToast } from '@/composables/useToast'
import { formatDateISO } from '@/utils/format'

const router = useRouter()
const toast = useToast()
const { setSidebarStats } = useAuth()

const loading = ref(true)
const refreshing = ref(false)
const category = ref('all')
const month = ref('6m')

const summary = ref({
  kpi: {
    total_mahasiswa: 0,
    total_dosen: 0,
    total_staf: 0,
    total_users: 0,
    total_aktif: 0,
    mahasiswa_growth: '+0%',
    dosen_growth: '+0%',
    staf_growth: '+0%',
    aktif_percentage: 0,
    recent_added_count: 0,
  },
  trend: { labels: [], values: [], cumulative: [] },
  distribution: { total: 0, items: [] },
  recent: [],
  months: [],
})

// Recent table controls
const showTableSearch = ref(false)
const tableSearch = ref('')
const tableStatus = ref('')
const tableSort = ref('newest') // newest | oldest | nama
const quickSearch = ref('')
const selectedQuick = ref('mahasiswa')

const quickTargets = [
  {
    key: 'mahasiswa',
    label: 'Mahasiswa',
    icon: GraduationCap,
    color: 'text-accent-orange',
    listPath: '/mahasiswa',
    addPath: '/mahasiswa',
    canAdd: true,
  },
  {
    key: 'dosen',
    label: 'Dosen',
    icon: BookOpenCheck,
    color: 'text-accent-blue',
    listPath: '/dosen',
    addPath: '/dosen',
    canAdd: true,
  },
  {
    key: 'staf',
    label: 'Staf',
    icon: BriefcaseBusiness,
    color: 'text-accent-pink',
    listPath: '/staf',
    addPath: '/staf',
    canAdd: true,
  },
  {
    key: 'notifikasi',
    label: 'Notifikasi',
    icon: Bell,
    color: 'text-accent-indigo',
    listPath: '/notifikasi',
    addPath: '/notifikasi',
    canAdd: false,
  },
  {
    key: 'pengaturan',
    label: 'Pengaturan',
    icon: Settings,
    color: 'text-ink-primary',
    listPath: '/pengaturan',
    addPath: '/pengaturan',
    canAdd: false,
  },
]

const currentQuick = computed(
  () => quickTargets.find((t) => t.key === selectedQuick.value) || quickTargets[0],
)

const activeDotsCount = computed(() => {
  const pct = summary.value.kpi.aktif_percentage || 0
  if (pct >= 85) return 4
  if (pct >= 60) return 3
  if (pct >= 30) return 2
  if (pct > 0) return 1
  return 0
})

const filteredRecent = computed(() => {
  let rows = [...(summary.value.recent || [])]
  const q = tableSearch.value.trim().toLowerCase()
  if (q) {
    rows = rows.filter(
      (r) =>
        r.nama.toLowerCase().includes(q) ||
        r.kode.toLowerCase().includes(q) ||
        r.kategori.toLowerCase().includes(q) ||
        r.keterangan.toLowerCase().includes(q),
    )
  }
  if (tableStatus.value) {
    rows = rows.filter((r) => r.status === tableStatus.value)
  }
  if (tableSort.value === 'oldest') {
    rows.sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
  } else if (tableSort.value === 'nama') {
    rows.sort((a, b) => a.nama.localeCompare(b.nama, 'id'))
  } else {
    rows.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  }
  return rows.slice(0, 6)
})

function cycleSort() {
  if (tableSort.value === 'newest') tableSort.value = 'oldest'
  else if (tableSort.value === 'oldest') tableSort.value = 'nama'
  else tableSort.value = 'newest'
}

const sortLabel = computed(() => {
  if (tableSort.value === 'oldest') return 'Terlama'
  if (tableSort.value === 'nama') return 'A–Z'
  return 'Sort'
})

function categoryDot(kat) {
  if (kat === 'Mahasiswa') return 'bg-accent-orange'
  if (kat === 'Dosen') return 'bg-accent-blue'
  return 'bg-accent-pink'
}

function openEntry(entry) {
  const map = { Mahasiswa: '/mahasiswa', Dosen: '/dosen', Staf: '/staf' }
  const target = map[entry.kategori] || '/mahasiswa'
  router.push({ path: target, query: { search: entry.kode } })
}

function handleQuickView() {
  const q = quickSearch.value.trim()
  router.push({
    path: currentQuick.value.listPath,
    query: q ? { search: q } : {},
  })
}

function handleQuickPrimary() {
  if (currentQuick.value.canAdd) {
    router.push({ path: currentQuick.value.addPath, query: { action: 'add' } })
  } else {
    router.push(currentQuick.value.listPath)
  }
}

async function fetchSummary(isManual = false) {
  if (isManual) refreshing.value = true
  else loading.value = true
  try {
    const res = await api.dashboard.summary({
      category: category.value,
      month: month.value,
    })
    summary.value = res.data
    const kpi = res.data?.kpi
    if (kpi) {
      setSidebarStats(kpi.recent_added_count ?? 0, kpi.aktif_percentage ?? 0)
    }
    if (isManual) toast.success('Data dashboard diperbarui.')
  } catch (err) {
    toast.error(err.message || 'Gagal memuat ringkasan dashboard.')
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

function onCategoryChange(val) {
  category.value = val
  fetchSummary(false)
}

function onMonthChange(val) {
  month.value = val
  fetchSummary(false)
}

onMounted(() => fetchSummary(false))
</script>

<template>
  <div class="space-y-5">
    <!-- Row 1: Highlights -->
    <section>
      <div class="mb-3.5 flex items-center justify-between gap-3">
        <h2 class="text-[16px] font-semibold tracking-tight text-ink-primary sm:text-[17px]">
          Highlights
        </h2>
        <button
          type="button"
          :disabled="refreshing"
          class="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-[12px] font-medium text-ink-primary transition hover:bg-surface-subtle disabled:opacity-60 shadow-[var(--shadow-nav)]"
          @click="fetchSummary(true)"
        >
          <RefreshCw :class="['h-3.5 w-3.5 text-ink-secondary', refreshing ? 'animate-spin' : '']" />
          Refresh Data
        </button>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Mahasiswa"
          :value="summary.kpi.total_mahasiswa"
          :badge="summary.kpi.mahasiswa_growth"
          :icon="GraduationCap"
          variant="bars"
          :loading="loading"
        />
        <StatCard
          label="Total Dosen"
          :value="summary.kpi.total_dosen"
          :badge="summary.kpi.dosen_growth"
          :icon="BookOpenCheck"
          variant="line"
          :loading="loading"
        />
        <StatCard
          label="Staf Administrasi"
          :value="summary.kpi.total_staf"
          :badge="summary.kpi.staf_growth"
          :icon="BriefcaseBusiness"
          variant="wave"
          :loading="loading"
        />
        <StatCard
          label="Pengguna Aktif"
          :value="summary.kpi.total_aktif"
          suffix="Aktif"
          :badge="`${summary.kpi.aktif_percentage}%`"
          :icon="Flame"
          variant="dots"
          :active-dots="activeDotsCount"
          :loading="loading"
        />
      </div>
    </section>

    <!-- Row 2: Visualizations -->
    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <ProgressChart
        class="lg:col-span-2"
        :trend="summary.trend"
        :months="summary.months"
        :category="category"
        :month="month"
        :loading="loading"
        @update:category="onCategoryChange"
        @update:month="onMonthChange"
      />
      <DistributionChart
        class="lg:col-span-1"
        :distribution="summary.distribution"
        :loading="loading"
      />
    </div>

    <!-- Row 3: Recent Table & Quick Actions -->
    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <!-- Recent entries table -->
      <section class="card-surface flex flex-col p-5 lg:col-span-2">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-2.5">
          <div class="flex items-center gap-2">
            <Hourglass class="h-4 w-4 text-ink-primary" :stroke-width="1.9" />
            <h2 class="text-[16px] font-semibold tracking-tight text-ink-primary">
              Data Terbaru
            </h2>
          </div>

          <div class="flex flex-wrap items-center gap-1.5">
            <div v-if="showTableSearch" class="relative">
              <input
                v-model="tableSearch"
                type="text"
                placeholder="Cari entri..."
                class="h-8 w-40 rounded-lg border border-border bg-surface-subtle pl-2.5 pr-7 text-[12px] text-ink-primary outline-none focus:border-accent-orange"
              />
              <button
                type="button"
                class="absolute right-1.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary"
                aria-label="Tutup pencarian tabel"
                @click="tableSearch = ''; showTableSearch = false"
              >
                <X class="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              v-else
              type="button"
              title="Cari data terbaru"
              class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-ink-secondary transition hover:bg-surface-subtle hover:text-ink-primary"
              @click="showTableSearch = true"
            >
              <Search class="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-[12px] font-medium text-ink-secondary transition hover:bg-surface-subtle hover:text-ink-primary"
              @click="cycleSort"
            >
              <ArrowUpDown class="h-3.5 w-3.5" />
              {{ sortLabel }}
            </button>

            <div class="relative inline-flex items-center">
              <SlidersHorizontal class="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-ink-secondary" />
              <select
                v-model="tableStatus"
                aria-label="Filter status data terbaru"
                class="h-8 appearance-none rounded-lg border border-border bg-surface pl-7 pr-3 text-[12px] font-medium text-ink-secondary outline-none transition hover:bg-surface-subtle hover:text-ink-primary focus:border-accent-orange"
              >
                <option value="">Filter</option>
                <option value="Aktif">Aktif</option>
                <option value="Cuti">Cuti</option>
                <option value="Lulus">Lulus</option>
                <option value="Pensiun">Pensiun</option>
                <option value="Non-Aktif">Non-Aktif</option>
              </select>
            </div>
          </div>
        </div>

        <div class="overflow-hidden rounded-xl border border-border">
          <div class="overflow-x-auto">
            <table class="w-full min-w-[560px] border-collapse text-left">
              <thead>
                <tr class="border-b border-border bg-surface-subtle text-[12px] font-medium text-ink-secondary">
                  <th class="px-4 py-2.5">Nama</th>
                  <th class="px-4 py-2.5">Tanggal</th>
                  <th class="px-4 py-2.5">Kategori</th>
                  <th class="px-4 py-2.5">Status</th>
                  <th class="px-4 py-2.5">Keterangan</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border bg-surface text-[13px]">
                <template v-if="loading && filteredRecent.length === 0">
                  <tr v-for="n in 4" :key="`rsk-${n}`">
                    <td v-for="c in 5" :key="`${n}-${c}`" class="px-4 py-3">
                      <div class="h-3.5 w-24 animate-pulse rounded bg-surface-subtle" />
                    </td>
                  </tr>
                </template>
                <tr v-else-if="filteredRecent.length === 0">
                  <td colspan="5" class="px-4 py-8 text-center text-[13px] text-ink-muted">
                    Tidak ada data terbaru yang cocok dengan filter.
                  </td>
                </tr>
                <tr
                  v-for="entry in filteredRecent"
                  :key="`${entry.kategori}-${entry.id}`"
                  class="cursor-pointer transition-colors hover:bg-surface-subtle/70"
                  @click="openEntry(entry)"
                >
                  <td class="px-4 py-3 font-medium text-ink-primary">
                    <div class="flex items-center gap-2.5">
                      <span :class="['h-2 w-2 shrink-0 rounded-full', categoryDot(entry.kategori)]" />
                      <span class="truncate max-w-[190px]">{{ entry.nama }}</span>
                    </div>
                  </td>
                  <td class="px-4 py-3 text-ink-secondary tabular-nums whitespace-nowrap">
                    {{ formatDateISO(entry.created_at) }}
                  </td>
                  <td class="px-4 py-3 text-ink-secondary whitespace-nowrap">
                    {{ entry.kategori }}
                  </td>
                  <td class="px-4 py-3">
                    <StatusBadge :status="entry.status" />
                  </td>
                  <td class="px-4 py-3 text-ink-secondary truncate max-w-[160px]">
                    {{ entry.keterangan }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- Quick action panel -->
      <section class="card-surface flex flex-col justify-between p-5 lg:col-span-1">
        <div>
          <h2 class="text-[16px] font-semibold tracking-tight text-ink-primary">
            Aksi Cepat
          </h2>
          <p class="mt-0.5 text-[12.5px] text-ink-secondary">
            Tambah atau cari data akademik dalam sekejap!
          </p>

          <form class="relative mt-4" @submit.prevent="handleQuickView">
            <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              v-model="quickSearch"
              type="text"
              :placeholder="`Cari di ${currentQuick.label}...`"
              class="h-10 w-full rounded-xl border border-border bg-surface-subtle pl-9 pr-3 text-[13px] text-ink-primary placeholder:text-ink-muted outline-none transition focus:border-accent-orange focus:bg-surface"
            />
          </form>

          <p class="mt-2.5 text-[11.5px] text-ink-muted">
            Dipilih:
            <span class="font-medium text-ink-primary">{{ currentQuick.label }}</span>
            <span class="mx-1">·</span>
            <Users class="inline h-3 w-3 align-[-1px]" />
            {{ summary.kpi.total_users }} akun
          </p>

          <!-- Circular icon buttons -->
          <div class="mt-4 flex items-center justify-between gap-2">
            <button
              v-for="target in quickTargets"
              :key="target.key"
              type="button"
              :title="target.label"
              :class="[
                'flex h-11 w-11 items-center justify-center rounded-full border transition-all',
                selectedQuick === target.key
                  ? 'border-accent-orange bg-accent-orange/10 ring-3 ring-accent-orange/15'
                  : 'border-border bg-surface-subtle hover:border-ink-muted/40 hover:bg-surface',
              ]"
              @click="selectedQuick = target.key"
            >
              <component :is="target.icon" :class="['h-[18px] w-[18px]', target.color]" :stroke-width="1.85" />
            </button>
          </div>
        </div>

        <div class="mt-6 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            class="rounded-xl border border-border bg-surface-subtle px-3 py-2.5 text-[13px] font-medium text-ink-primary transition hover:bg-border/60"
            @click="handleQuickView"
          >
            Lihat Data
          </button>
          <button
            type="button"
            class="btn-primary inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-[13px] font-medium"
            @click="handleQuickPrimary"
          >
            <UserPlus v-if="currentQuick.canAdd" class="h-3.5 w-3.5" />
            <span>{{ currentQuick.canAdd ? 'Tambah' : 'Buka' }}</span>
            <ArrowRight class="h-3.5 w-3.5" />
          </button>
        </div>
      </section>
    </div>
  </div>
</template>

