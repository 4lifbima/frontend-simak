<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  Loader2,
  AlertCircle,
  X,
} from 'lucide-vue-next'
import DataTable from '@/components/DataTable.vue'
import ModalForm from '@/components/ModalForm.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'
import DetailModal from '@/components/DetailModal.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { api } from '@/services/api'
import { useToast } from '@/composables/useToast'
import { formatDateTimeID } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const columns = [
  { key: 'nama', label: 'Mahasiswa' },
  { key: 'nim', label: 'NIM' },
  { key: 'jurusan', label: 'Jurusan' },
  { key: 'angkatan', label: 'Angkatan' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Aksi', class: 'text-right w-[128px]', headerClass: 'text-right' },
]

const rows = ref([])
const loading = ref(true)
const pagination = ref({ page: 1, limit: 8, total: 0, total_pages: 1 })
const search = ref('')
const statusFilter = ref('')
const sort = ref('newest')
let searchTimer = null

// Form modal
const formOpen = ref(false)
const editingId = ref(null)
const saving = ref(false)
const formError = ref('')
const currentYear = new Date().getFullYear()
const form = reactive({
  nim: '',
  nama: '',
  email: '',
  jurusan: '',
  angkatan: currentYear,
  status: 'Aktif',
})

// Detail modal
const detailOpen = ref(false)
const selectedItem = ref(null)
const detailFields = computed(() => {
  const m = selectedItem.value
  if (!m) return []
  return [
    { label: 'NIM', value: m.nim },
    { label: 'Status', value: m.status, isStatus: true },
    { label: 'Nama Lengkap', value: m.nama, full: true },
    { label: 'Email', value: m.email, full: true },
    { label: 'Jurusan', value: m.jurusan },
    { label: 'Angkatan', value: m.angkatan },
    { label: 'Dibuat Pada', value: formatDateTimeID(m.created_at) },
    { label: 'Diperbarui Pada', value: formatDateTimeID(m.updated_at) },
  ]
})

// Delete modal
const confirmOpen = ref(false)
const deletingItem = ref(null)
const deleting = ref(false)

async function fetchList(page = 1) {
  loading.value = true
  try {
    const res = await api.mahasiswa.list({
      page,
      limit: pagination.value.limit,
      search: search.value.trim(),
      status: statusFilter.value,
      sort: sort.value,
    })
    rows.value = res.data.items || []
    pagination.value = res.data.pagination
  } catch (err) {
    toast.error(err.message || 'Gagal memuat data mahasiswa.')
  } finally {
    loading.value = false
  }
}

function onSearchInput() {
  if (searchTimer) window.clearTimeout(searchTimer)
  searchTimer = window.setTimeout(() => fetchList(1), 280)
}

function resetFilters() {
  search.value = ''
  statusFilter.value = ''
  sort.value = 'newest'
  fetchList(1)
}

function openCreate() {
  editingId.value = null
  formError.value = ''
  Object.assign(form, {
    nim: '',
    nama: '',
    email: '',
    jurusan: '',
    angkatan: currentYear,
    status: 'Aktif',
  })
  formOpen.value = true
}

function openEdit(item) {
  editingId.value = item.id
  formError.value = ''
  Object.assign(form, {
    nim: item.nim,
    nama: item.nama,
    email: item.email,
    jurusan: item.jurusan,
    angkatan: Number(item.angkatan),
    status: item.status,
  })
  detailOpen.value = false
  formOpen.value = true
}

function openDetail(item) {
  selectedItem.value = item
  detailOpen.value = true
}

function openDelete(item) {
  deletingItem.value = item
  confirmOpen.value = true
}

async function handleSubmit() {
  formError.value = ''
  if (!form.nim.trim() || !form.nama.trim() || !form.email.trim() || !form.jurusan.trim()) {
    formError.value = 'Semua field wajib diisi.'
    return
  }
  const angkatanNum = Number(form.angkatan)
  if (!Number.isInteger(angkatanNum) || angkatanNum < 1990 || angkatanNum > currentYear + 1) {
    formError.value = `Angkatan harus berupa tahun antara 1990 dan ${currentYear + 1}.`
    return
  }

  saving.value = true
  const payload = {
    nim: form.nim.trim(),
    nama: form.nama.trim(),
    email: form.email.trim(),
    jurusan: form.jurusan.trim(),
    angkatan: angkatanNum,
    status: form.status,
  }

  try {
    if (editingId.value) {
      await api.mahasiswa.update(editingId.value, payload)
      toast.success('Data mahasiswa berhasil diperbarui.')
    } else {
      await api.mahasiswa.create(payload)
      toast.success('Data mahasiswa berhasil ditambahkan.')
    }
    formOpen.value = false
    await fetchList(editingId.value ? pagination.value.page : 1)
  } catch (err) {
    formError.value = err.message || 'Gagal menyimpan data mahasiswa.'
  } finally {
    saving.value = false
  }
}

async function handleDelete() {
  if (!deletingItem.value) return
  deleting.value = true
  try {
    await api.mahasiswa.remove(deletingItem.value.id)
    toast.success(`Mahasiswa "${deletingItem.value.nama}" berhasil dihapus.`)
    confirmOpen.value = false
    const nextPage = rows.value.length === 1 && pagination.value.page > 1 ? pagination.value.page - 1 : pagination.value.page
    await fetchList(nextPage)
  } catch (err) {
    toast.error(err.message || 'Gagal menghapus data mahasiswa.')
  } finally {
    deleting.value = false
  }
}

function applyRouteQuery() {
  if (typeof route.query.search === 'string') {
    search.value = route.query.search
  }
  if (route.query.action === 'add') {
    openCreate()
    const nextQuery = { ...route.query }
    delete nextQuery.action
    router.replace({ path: route.path, query: nextQuery })
  }
}

watch(
  () => [route.query.search, route.query.action],
  ([newSearch, newAction]) => {
    let changed = false
    if (typeof newSearch === 'string' && newSearch !== search.value) {
      search.value = newSearch
      changed = true
    }
    if (newAction === 'add') {
      openCreate()
      const nextQuery = { ...route.query }
      delete nextQuery.action
      router.replace({ path: route.path, query: nextQuery })
    }
    if (changed) fetchList(1)
  },
)

onMounted(() => {
  applyRouteQuery()
  fetchList(1)
})
</script>

<template>
  <section class="card-surface p-5">
    <!-- Header toolbar -->
    <div class="mb-5 flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h2 class="text-[18px] font-semibold tracking-tight text-ink-primary">
          Data Mahasiswa
        </h2>
        <p class="mt-0.5 text-[13px] text-ink-secondary">
          Kelola daftar mahasiswa aktif, cuti, dan lulus beserta program studinya.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <div class="relative min-w-[210px] flex-1 sm:flex-none">
          <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            v-model="search"
            type="text"
            placeholder="Cari NIM, nama, jurusan..."
            class="h-10 w-full rounded-xl border border-border bg-surface pl-9 pr-8 text-[13px] text-ink-primary placeholder:text-ink-muted outline-none transition focus:border-accent-orange focus:ring-3 focus:ring-accent-orange/15"
            @input="onSearchInput"
          />
          <button
            v-if="search"
            type="button"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary"
            aria-label="Hapus pencarian"
            @click="resetFilters"
          >
            <X class="h-3.5 w-3.5" />
          </button>
        </div>

        <select
          v-model="statusFilter"
          aria-label="Filter status mahasiswa"
          class="h-10 rounded-xl border border-border bg-surface px-3 text-[13px] text-ink-primary outline-none focus:border-accent-orange"
          @change="fetchList(1)"
        >
          <option value="">Semua Status</option>
          <option value="Aktif">Aktif</option>
          <option value="Cuti">Cuti</option>
          <option value="Lulus">Lulus</option>
        </select>

        <select
          v-model="sort"
          aria-label="Urutkan mahasiswa"
          class="h-10 rounded-xl border border-border bg-surface px-3 text-[13px] text-ink-primary outline-none focus:border-accent-orange"
          @change="fetchList(1)"
        >
          <option value="newest">Terbaru</option>
          <option value="oldest">Terlama</option>
          <option value="nama_asc">Nama A–Z</option>
          <option value="nama_desc">Nama Z–A</option>
          <option value="nim_asc">NIM A–Z</option>
          <option value="angkatan_desc">Angkatan Terbaru</option>
        </select>

        <button
          type="button"
          class="btn-primary inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[13px] font-medium whitespace-nowrap"
          @click="openCreate"
        >
          <Plus class="h-4 w-4" />
          Tambah Data
        </button>
      </div>
    </div>

    <DataTable
      :columns="columns"
      :rows="rows"
      :loading="loading"
      :pagination="pagination"
      empty-text="Belum ada data mahasiswa yang ditemukan."
      @page-change="fetchList"
    >
      <template #cell-nama="{ row }">
        <div class="flex items-center gap-2.5">
          <span class="h-2 w-2 shrink-0 rounded-full bg-accent-orange" />
          <div class="min-w-0">
            <p class="truncate font-medium text-ink-primary">{{ row.nama }}</p>
            <p class="truncate text-[12px] text-ink-muted">{{ row.email }}</p>
          </div>
        </div>
      </template>

      <template #cell-nim="{ value }">
        <span class="font-medium tabular-nums text-ink-secondary">{{ value }}</span>
      </template>

      <template #cell-angkatan="{ value }">
        <span class="tabular-nums text-ink-secondary">{{ value }}</span>
      </template>

      <template #cell-status="{ value }">
        <StatusBadge :status="value" />
      </template>

      <template #cell-actions="{ row }">
        <div class="inline-flex items-center justify-end gap-1">
          <button
            type="button"
            title="Lihat detail"
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary transition hover:bg-surface-subtle hover:text-ink-primary"
            @click="openDetail(row)"
          >
            <Eye class="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Edit data"
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary transition hover:bg-surface-subtle hover:text-accent-orange"
            @click="openEdit(row)"
          >
            <Pencil class="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Hapus data"
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary transition hover:bg-danger-bg hover:text-danger"
            @click="openDelete(row)"
          >
            <Trash2 class="h-4 w-4" />
          </button>
        </div>
      </template>
    </DataTable>

    <!-- Create/Edit Modal -->
    <ModalForm
      :open="formOpen"
      :title="editingId ? 'Edit Data Mahasiswa' : 'Tambah Data Mahasiswa'"
      subtitle="Pastikan NIM bersifat unik dan format email valid."
      @close="!saving && (formOpen = false)"
    >
      <div
        v-if="formError"
        class="mb-4 flex items-start gap-2 rounded-xl border border-danger/25 bg-danger-bg px-3.5 py-2.5 text-[13px] text-danger"
      >
        <AlertCircle class="mt-0.5 h-4 w-4 shrink-0" />
        <span>{{ formError }}</span>
      </div>

      <form id="mahasiswa-form" class="grid grid-cols-1 gap-4 sm:grid-cols-2" @submit.prevent="handleSubmit">
        <div>
          <label for="mhs-nim" class="mb-1.5 block text-[13px] font-medium text-ink-primary">NIM</label>
          <input id="mhs-nim" v-model="form.nim" type="text" maxlength="20" required placeholder="202501016" class="input-field" />
        </div>

        <div>
          <label for="mhs-angkatan" class="mb-1.5 block text-[13px] font-medium text-ink-primary">Angkatan</label>
          <input
            id="mhs-angkatan"
            v-model.number="form.angkatan"
            type="number"
            min="1990"
            :max="currentYear + 1"
            required
            class="input-field"
          />
        </div>

        <div class="sm:col-span-2">
          <label for="mhs-nama" class="mb-1.5 block text-[13px] font-medium text-ink-primary">Nama Lengkap</label>
          <input id="mhs-nama" v-model="form.nama" type="text" maxlength="100" required placeholder="Nama lengkap mahasiswa" class="input-field" />
        </div>

        <div class="sm:col-span-2">
          <label for="mhs-email" class="mb-1.5 block text-[13px] font-medium text-ink-primary">Email</label>
          <input id="mhs-email" v-model="form.email" type="email" maxlength="100" required placeholder="nama@kampus.ac.id" class="input-field" />
        </div>

        <div>
          <label for="mhs-jurusan" class="mb-1.5 block text-[13px] font-medium text-ink-primary">Jurusan / Prodi</label>
          <input id="mhs-jurusan" v-model="form.jurusan" type="text" maxlength="100" required placeholder="Teknik Informatika" class="input-field" />
        </div>

        <div>
          <label for="mhs-status" class="mb-1.5 block text-[13px] font-medium text-ink-primary">Status</label>
          <select id="mhs-status" v-model="form.status" class="input-field">
            <option value="Aktif">Aktif</option>
            <option value="Cuti">Cuti</option>
            <option value="Lulus">Lulus</option>
          </select>
        </div>
      </form>

      <template #footer>
        <button
          type="button"
          :disabled="saving"
          class="rounded-xl border border-border bg-surface px-4 py-2 text-[13px] font-medium text-ink-primary hover:bg-surface-subtle disabled:opacity-60"
          @click="formOpen = false"
        >
          Batal
        </button>
        <button
          type="submit"
          form="mahasiswa-form"
          :disabled="saving"
          class="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-medium"
        >
          <Loader2 v-if="saving" class="h-4 w-4 animate-spin" />
          {{ saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Data' }}
        </button>
      </template>
    </ModalForm>

    <!-- Detail Modal -->
    <DetailModal
      :open="detailOpen"
      title="Detail Mahasiswa"
      :subtitle="selectedItem ? `NIM ${selectedItem.nim}` : ''"
      :fields="detailFields"
      @close="detailOpen = false"
      @edit="selectedItem && openEdit(selectedItem)"
    />

    <!-- Confirm Delete Modal -->
    <ConfirmModal
      :open="confirmOpen"
      title="Hapus Data Mahasiswa"
      :message="deletingItem ? `Apakah Anda yakin ingin menghapus data mahasiswa ${deletingItem.nama} (NIM ${deletingItem.nim})? Tindakan ini tidak dapat dibatalkan.` : ''"
      :loading="deleting"
      @close="confirmOpen = false"
      @confirm="handleDelete"
    />
  </section>
</template>

