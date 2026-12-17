<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Eye, EyeOff, Loader2, ArrowRight, AlertCircle } from 'lucide-vue-next'
import { useAuth } from '@/composables/useAuth'
import { useToast } from '@/composables/useToast'

const router = useRouter()
const { register, loading } = useAuth()
const toast = useToast()

const form = reactive({
  nama: '',
  email: '',
  password: '',
  confirm_password: '',
})
const showPassword = ref(false)
const errorMsg = ref('')

async function handleSubmit() {
  errorMsg.value = ''
  if (form.nama.trim().length < 2) {
    errorMsg.value = 'Nama lengkap minimal 2 karakter.'
    return
  }
  if (!form.email.trim()) {
    errorMsg.value = 'Alamat email wajib diisi.'
    return
  }
  if (form.password.length < 6) {
    errorMsg.value = 'Password minimal terdiri dari 6 karakter.'
    return
  }
  if (form.password !== form.confirm_password) {
    errorMsg.value = 'Konfirmasi password tidak cocok.'
    return
  }

  try {
    await register({
      nama: form.nama.trim(),
      email: form.email.trim(),
      password: form.password,
      confirm_password: form.confirm_password,
    })
    toast.success('Akun berhasil dibuat! Mengalihkan ke dashboard...')
    router.replace('/dashboard')
  } catch (err) {
    errorMsg.value = err.message || 'Registrasi gagal. Silakan coba lagi.'
  }
}
</script>

<template>
  <div>
    <h1 class="text-[20px] font-semibold tracking-tight text-ink-primary">
      Buat Akun Baru
    </h1>
    <p class="mt-1 text-[13px] text-ink-secondary">
      Lengkapi data di bawah ini untuk mulai menggunakan SIM-Akademik.
    </p>

    <div
      v-if="errorMsg"
      class="mt-4 flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger-bg px-3.5 py-2.5 text-[13px] text-danger"
      role="alert"
    >
      <AlertCircle class="mt-0.5 h-4 w-4 shrink-0" />
      <span>{{ errorMsg }}</span>
    </div>

    <form class="mt-5 space-y-4" @submit.prevent="handleSubmit" novalidate>
      <div>
        <label for="reg-nama" class="mb-1.5 block text-[13px] font-medium text-ink-primary">
          Nama Lengkap
        </label>
        <input
          id="reg-nama"
          v-model="form.nama"
          type="text"
          autocomplete="name"
          required
          placeholder="Contoh: Budi Santoso"
          class="input-field"
        />
      </div>

      <div>
        <label for="reg-email" class="mb-1.5 block text-[13px] font-medium text-ink-primary">
          Alamat Email
        </label>
        <input
          id="reg-email"
          v-model="form.email"
          type="email"
          autocomplete="email"
          required
          placeholder="nama@kampus.ac.id"
          class="input-field"
        />
      </div>

      <div>
        <label for="reg-password" class="mb-1.5 block text-[13px] font-medium text-ink-primary">
          Password
        </label>
        <div class="relative">
          <input
            id="reg-password"
            v-model="form.password"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="new-password"
            required
            placeholder="Minimal 6 karakter"
            class="input-field pr-10"
          />
          <button
            type="button"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-muted hover:text-ink-primary"
            :aria-label="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
            @click="showPassword = !showPassword"
          >
            <EyeOff v-if="showPassword" class="h-4 w-4" />
            <Eye v-else class="h-4 w-4" />
          </button>
        </div>
      </div>

      <div>
        <label for="reg-confirm" class="mb-1.5 block text-[13px] font-medium text-ink-primary">
          Konfirmasi Password
        </label>
        <input
          id="reg-confirm"
          v-model="form.confirm_password"
          :type="showPassword ? 'text' : 'password'"
          autocomplete="new-password"
          required
          placeholder="Ulangi password"
          class="input-field"
        />
      </div>

      <button
        type="submit"
        :disabled="loading"
        class="btn-primary mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[14px] font-medium"
      >
        <Loader2 v-if="loading" class="h-4 w-4 animate-spin" />
        <span>{{ loading ? 'Mendaftarkan...' : 'Daftar Akun' }}</span>
        <ArrowRight v-if="!loading" class="h-4 w-4" />
      </button>
    </form>

    <p class="mt-6 text-center text-[13px] text-ink-secondary">
      Sudah memiliki akun?
      <RouterLink to="/login" class="font-semibold text-accent-orange hover:underline">
        Masuk di sini
      </RouterLink>
    </p>
  </div>
</template>

