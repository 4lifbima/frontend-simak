<script setup>
import BrandLogo from '@/components/BrandLogo.vue'
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-10">
    <div class="w-full max-w-[430px]">
      <div class="mb-7 flex flex-col items-center text-center">
        <BrandLogo size="lg" />
        <p class="mt-2 text-[13px] text-ink-secondary">
          Sistem Informasi Akademik &amp; Manajemen Pengguna
        </p>
      </div>

      <div class="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
        <RouterView />
      </div>

      <p class="mt-6 text-center text-[12px] text-ink-muted">
        &copy; {{ new Date().getFullYear() }} SIM-Akademik · Dibangun dengan Go &amp; Vue 3
      </p>
    </div>
  </div>
</template>

