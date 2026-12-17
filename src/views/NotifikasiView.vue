<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Bell, RefreshCw, GraduationCap, BookOpenCheck, BriefcaseBusiness, ArrowUpRight } from 'lucide-vue-next'
import StatusBadge from '@/components/StatusBadge.vue'
import { api } from '@/services/api'
import { useToast } from '@/composables/useToast'
import { formatDateTimeID, formatRelativeID } from '@/utils/format'

const router = useRouter()
const toast = useToast()

const items = ref([])
const loading = ref(true)
const filter = ref('all')

const filteredItems = computed(() => {
  if (filter.value === 'all') return items.value
  return items.value.filter((i) => i.kategori.toLowerCase() === filter.value)
})

function metaFor(kat) {
  if (kat === 'Mahasiswa') return { icon: GraduationCap, bg: 'bg-accent-orange/12 text-accent-orange', route: '/mahasiswa' }
  if (kat === 'Dosen') return { icon: BookOpenCheck, bg: 'bg-accent-blue/12 text-accent-blue', route: '/dosen' }
  return { icon: BriefcaseBusiness, bg: 'bg-accent-pink/12 text-accent-pink', route: '/staf' }
}

async function load() {
  loading.value = true
  try {
    const res = await api.dashboard.summary()
    items.value = res.data?.recent || []
  } catch (err) {
    toast.error(err.message || 'Gagal memuat aktivitas terbaru.')
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <section class="card-surface p-5">
    <div class="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex items-center gap-2.5">
        <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-orange/12 text-accent-orange">
          <Bell class="h-4.5 w-4.5" />
        </div>
        <div>
          <h2 class="text-[18px] font-semibold tracking-tight text-ink-primary">Notifikasi &amp; Aktivitas</h2>
          <p class="text-[13px] text-ink-secondary">Log 20 data terbaru yang tercatat di database SIM-Akademik.</p>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <select
          v-model="filter"
          aria-label="Filter kategori notifikasi"
          class="h-9 rounded-xl border border-border bg-surface px-3 text-[13px] text-ink-primary outline-none focus:border-accent-orange"
        >
          <option value="all">Semua Kategori</option>
          <option value="mahasiswa">Mahasiswa</option>
          <option value="dosen">Dosen</option>
          <option value="staf">Staf</option>
        </select>
        <button
          type="button"
          class="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-[13px] font-medium text-ink-primary hover:bg-surface-subtle"
          @click="load"
        >
          <RefreshCw :class="['h-3.5 w-3.5', loading ? 'animate-spin' : '']" />
          Muat Ulang
        </button>
      </div>
    </div>

    <div v-if="loading" class="space-y-3">
      <div v-for="n in 6" :key="n" class="h-16 animate-pulse rounded-xl bg-surface-subtle" />
    </div>

    <div v-else-if="filteredItems.length === 0" class="rounded-xl border border-border py-12 text-center text-[13.5px] text-ink-muted">
      Belum ada aktivitas untuk kategori ini.
    </div>

    <ul v-else class="divide-y divide-border overflow-hidden rounded-xl border border-border">
      <li
        v-for="entry in filteredItems"
        :key="`${entry.kategori}-${entry.id}`"
        class="flex flex-col gap-3 bg-surface px-4 py-3.5 transition hover:bg-surface-subtle/60 sm:flex-row sm:items-center sm:justify-between"
      >
        <div class="flex items-start gap-3">
          <span :class="['mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', metaFor(entry.kategori).bg]">
            <component :is="metaFor(entry.kategori).icon" class="h-4 w-4" />
          </span>
          <div class="min-w-0">
            <p class="text-[13.5px] font-medium text-ink-primary">
              {{ entry.kategori }} baru: <span class="font-semibold">{{ entry.nama }}</span>
            </p>
            <p class="mt-0.5 text-[12px] text-ink-secondary">
              Kode {{ entry.kode }} · {{ entry.keterangan }}
            </p>
            <p class="mt-0.5 text-[11px] text-ink-muted">
              {{ formatRelativeID(entry.created_at) }} · {{ formatDateTimeID(entry.created_at) }}
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2.5 self-end sm:self-center">
          <StatusBadge :status="entry.status" />
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-[12px] font-medium text-ink-primary hover:bg-surface-subtle"
            @click="router.push({ path: metaFor(entry.kategori).route, query: { search: entry.kode } })"
          >
            Lihat
            <ArrowUpRight class="h-3.5 w-3.5" />
          </button>
        </div>
      </li>
    </ul>
  </section>
</template>

