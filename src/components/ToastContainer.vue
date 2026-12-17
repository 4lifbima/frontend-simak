<script setup>
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-vue-next'
import { useToast } from '@/composables/useToast'

const { toasts, remove } = useToast()

const iconMap = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
}

const colorMap = {
  success: 'text-success-text bg-success-bg',
  error: 'text-danger bg-danger-bg',
  info: 'text-info-text bg-info-bg',
  warning: 'text-warning-text bg-warning-bg',
}
</script>

<template>
  <div
    class="pointer-events-none fixed right-5 top-5 z-[100] flex w-full max-w-sm flex-col gap-2.5"
    aria-live="polite"
  >
    <TransitionGroup
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-y-2 opacity-0 scale-95"
      enter-to-class="translate-y-0 opacity-100 scale-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="translate-y-0 opacity-100 scale-100"
      leave-to-class="translate-x-4 opacity-0"
    >
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto flex items-start gap-3 rounded-2xl border border-border bg-surface p-3.5 shadow-[var(--shadow-popover)]"
      >
        <span :class="['mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full', colorMap[toast.type] || colorMap.info]">
          <component :is="iconMap[toast.type] || Info" class="h-3.5 w-3.5" />
        </span>
        <p class="flex-1 text-[13px] font-medium leading-5 text-ink-primary">
          {{ toast.message }}
        </p>
        <button
          type="button"
          class="rounded-lg p-1 text-ink-muted hover:bg-surface-subtle hover:text-ink-primary"
          aria-label="Tutup notifikasi"
          @click="remove(toast.id)"
        >
          <X class="h-3.5 w-3.5" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

