<script setup>
import { AlertTriangle, Loader2 } from 'lucide-vue-next'
import ModalForm from '@/components/ModalForm.vue'

defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: 'Konfirmasi Hapus' },
  message: { type: String, default: 'Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan.' },
  confirmText: { type: String, default: 'Ya, Hapus' },
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['close', 'confirm'])
</script>

<template>
  <ModalForm :open="open" :title="title" max-width="max-w-md" @close="!loading && emit('close')">
    <div class="flex items-start gap-3.5">
      <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-danger-bg text-danger">
        <AlertTriangle class="h-5 w-5" />
      </div>
      <p class="text-[13.5px] leading-relaxed text-ink-secondary">
        {{ message }}
      </p>
    </div>

    <template #footer>
      <button
        type="button"
        :disabled="loading"
        class="rounded-xl border border-border bg-surface px-4 py-2 text-[13px] font-medium text-ink-primary transition hover:bg-surface-subtle disabled:opacity-60"
        @click="emit('close')"
      >
        Batal
      </button>
      <button
        type="button"
        :disabled="loading"
        class="inline-flex items-center gap-2 rounded-xl bg-danger px-4 py-2 text-[13px] font-medium text-white transition hover:bg-red-600 disabled:opacity-60"
        @click="emit('confirm')"
      >
        <Loader2 v-if="loading" class="h-4 w-4 animate-spin" />
        {{ confirmText }}
      </button>
    </template>
  </ModalForm>
</template>

