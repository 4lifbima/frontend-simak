<script setup>
import { reactive, ref, watch } from 'vue'
import { Loader2, User, Lock, CheckCircle2 } from 'lucide-vue-next'
import { useAuth } from '@/composables/useAuth'
import { useTheme } from '@/composables/useTheme'
import { useToast } from '@/composables/useToast'
import { api } from '@/services/api'

const { user, initials, updateLocalUser } = useAuth()
const { isDark, toggleTheme } = useTheme()
const toast = useToast()

const profileForm = reactive({
  nama: user.value?.nama || '',
  email: user.value?.email || '',
})
const savingProfile = ref(false)

watch(
  user,
  (u) => {
    if (u) {
      profileForm.nama = u.nama
      profileForm.email = u.email
    }
  },
  { immediate: true },
)

const passwordForm = reactive({
  current_password: '',
  new_password: '',
  confirm_password: '',
})
const savingPassword = ref(false)

async function saveProfile() {
  if (profileForm.nama.trim().length < 2 || !profileForm.email.trim()) {
    toast.error('Nama minimal 2 karakter dan email wajib diisi.')
    return
  }
  savingProfile.value = true
  try {
    const res = await api.auth.updateProfile({
      nama: profileForm.nama.trim(),
      email: profileForm.email.trim(),
    })
    updateLocalUser(res.data)
    toast.success('Profil akun berhasil diperbarui.')
  } catch (err) {
    toast.error(err.message || 'Gagal memperbarui profil.')
  } finally {
    savingProfile.value = false
  }
}

async function savePassword() {
  if (!passwordForm.current_password || passwordForm.new_password.length < 6) {
    toast.error('Isi password saat ini dan password baru minimal 6 karakter.')
    return
  }
  if (passwordForm.new_password !== passwordForm.confirm_password) {
    toast.error('Konfirmasi password baru tidak cocok.')
    return
  }
  savingPassword.value = true
  try {
    await api.auth.updatePassword({ ...passwordForm })
    passwordForm.current_password = ''
    passwordForm.new_password = ''
    passwordForm.confirm_password = ''
    toast.success('Password berhasil diperbarui.')
  } catch (err) {
    toast.error(err.message || 'Gagal memperbarui password.')
  } finally {
    savingPassword.value = false
  }
}
</script>

<template>
  <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
    <!-- Profile card -->
    <section class="card-surface p-5 lg:col-span-2">
      <div class="mb-5 flex items-center gap-3">
        <div class="flex h-12 w-12 items-center justify-center rounded-full bg-accent-orange/12 text-[15px] font-semibold text-accent-orange">
          {{ initials }}
        </div>
        <div>
          <h2 class="text-[17px] font-semibold text-ink-primary">Profil Pengguna</h2>
          <p class="text-[12.5px] text-ink-secondary">Perbarui nama lengkap dan alamat email akun Anda.</p>
        </div>
      </div>

      <form class="space-y-4" @submit.prevent="saveProfile">
        <div>
          <label for="prof-nama" class="mb-1.5 flex items-center gap-1.5 text-[13px] font-medium text-ink-primary">
            <User class="h-3.5 w-3.5 text-ink-secondary" />
            Nama Lengkap
          </label>
          <input id="prof-nama" v-model="profileForm.nama" type="text" required class="input-field" />
        </div>

        <div>
          <label for="prof-email" class="mb-1.5 block text-[13px] font-medium text-ink-primary">
            Alamat Email
          </label>
          <input id="prof-email" v-model="profileForm.email" type="email" required class="input-field" />
        </div>

        <div class="flex justify-end pt-1">
          <button
            type="submit"
            :disabled="savingProfile"
            class="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-medium"
          >
            <Loader2 v-if="savingProfile" class="h-4 w-4 animate-spin" />
            <CheckCircle2 v-else class="h-4 w-4" />
            Simpan Profil
          </button>
        </div>
      </form>
    </section>

    <!-- Appearance & account info -->
    <section class="card-surface flex flex-col justify-between p-5">
      <div>
        <h2 class="text-[17px] font-semibold text-ink-primary">Preferensi Tampilan</h2>
        <p class="mt-0.5 text-[12.5px] text-ink-secondary">Sesuaikan tema aplikasi dengan kenyamanan mata Anda.</p>

        <div class="mt-5 flex items-center justify-between rounded-xl border border-border bg-surface-subtle p-3.5">
          <div>
            <p class="text-[13.5px] font-medium text-ink-primary">Mode Gelap</p>
            <p class="text-[11.5px] text-ink-muted">{{ isDark ? 'Aktif' : 'Non-aktif (default terang)' }}</p>
          </div>
          <button
            type="button"
            :class="[
              'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
              isDark ? 'bg-accent-orange' : 'bg-border',
            ]"
            aria-label="Ubah mode gelap"
            @click="toggleTheme"
          >
            <span
              :class="[
                'inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform',
                isDark ? 'translate-x-5.5' : 'translate-x-1',
              ]"
            />
          </button>
        </div>
      </div>

      <div class="mt-5 rounded-xl border border-border bg-surface-subtle/60 p-3.5 text-[12px] text-ink-secondary">
        <p>Peran akun: <span class="font-semibold capitalize text-ink-primary">{{ user?.role || 'admin' }}</span></p>
        <p class="mt-1">Sesi autentikasi dilindungi dengan token JWT dan hash bcrypt.</p>
      </div>
    </section>

    <!-- Password form -->
    <section class="card-surface p-5 lg:col-span-2">
      <div class="mb-4 flex items-center gap-2">
        <Lock class="h-4.5 w-4.5 text-ink-primary" />
        <h2 class="text-[17px] font-semibold text-ink-primary">Ubah Password</h2>
      </div>

      <form class="grid grid-cols-1 gap-4 sm:grid-cols-2" @submit.prevent="savePassword">
        <div class="sm:col-span-2">
          <label for="pwd-current" class="mb-1.5 block text-[13px] font-medium text-ink-primary">Password Saat Ini</label>
          <input id="pwd-current" v-model="passwordForm.current_password" type="password" required class="input-field" />
        </div>
        <div>
          <label for="pwd-new" class="mb-1.5 block text-[13px] font-medium text-ink-primary">Password Baru</label>
          <input id="pwd-new" v-model="passwordForm.new_password" type="password" minlength="6" required placeholder="Minimal 6 karakter" class="input-field" />
        </div>
        <div>
          <label for="pwd-confirm" class="mb-1.5 block text-[13px] font-medium text-ink-primary">Konfirmasi Password Baru</label>
          <input id="pwd-confirm" v-model="passwordForm.confirm_password" type="password" minlength="6" required placeholder="Ulangi password baru" class="input-field" />
        </div>
        <div class="flex justify-end pt-1 sm:col-span-2">
          <button
            type="submit"
            :disabled="savingPassword"
            class="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-medium"
          >
            <Loader2 v-if="savingPassword" class="h-4 w-4 animate-spin" />
            Perbarui Password
          </button>
        </div>
      </form>
    </section>
  </div>
</template>

