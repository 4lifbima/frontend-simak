<script setup>
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Eye, EyeOff, Loader2, ArrowRight, AlertCircle } from 'lucide-vue-next'
import { useAuth } from '@/composables/useAuth'
import { useToast } from '@/composables/useToast'

const router = useRouter()
const route = useRoute()
const { login, loading } = useAuth()
const toast = useToast()

const form = reactive({
  email: '',
  password: '',
})
const showPassword = ref(false)
const errorMsg = ref('')

async function handleSubmit() {
  errorMsg.value = ''
  if (!form.email.trim() || !form.password) {
    errorMsg.value = 'Email dan password wajib diisi.'
    return
  }

  try {
    const res = await login({
      email: form.email.trim(),
      password: form.password,
    })
    toast.success(`Selamat datang kembali, ${res.data.user.nama}!`)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
    router.replace(redirect.startsWith('/') ? redirect : '/dashboard')
  } catch (err) {
    errorMsg.value = err.message || 'Gagal masuk. Periksa kembali email dan password Anda.'
  }
}
</script>

<template>
  <div>
    <h1 class="text-[20px] font-semibold tracking-tight text-ink-primary">
      Masuk ke Akun
    </h1>
    <p class="mt-1 text-[13px] text-ink-secondary">
      Masukkan email dan password Anda untuk mengakses dashboard.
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
        <label for="login-email" class="mb-1.5 block text-[13px] font-medium text-ink-primary">
          Alamat Email
        </label>
        <input
          id="login-email"
          v-model="form.email"
          type="email"
          autocomplete="email"
          required
          placeholder="admin@simakademik.ac.id"
          class="input-field"
        />
      </div>

      <div>
        <label for="login-password" class="mb-1.5 block text-[13px] font-medium text-ink-primary">
          Password
        </label>
        <div class="relative">
          <input
            id="login-password"
            v-model="form.password"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="current-password"
            required
            placeholder="Masukkan password"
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

      <button
        type="submit"
        :disabled="loading"
        class="btn-primary mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[14px] font-medium"
      >
        <Loader2 v-if="loading" class="h-4 w-4 animate-spin" />
        <span>{{ loading ? 'Memverifikasi...' : 'Masuk' }}</span>
        <ArrowRight v-if="!loading" class="h-4 w-4" />
      </button>
    </form>

    <p class="mt-6 text-center text-[13px] text-ink-secondary">
      Belum punya akun?
      <RouterLink to="/register" class="font-semibold text-accent-orange hover:underline">
        Daftar sekarang
      </RouterLink>
    </p>
  </div>
</template>

