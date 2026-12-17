<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: { type: String, required: true },
})

const styleClass = computed(() => {
  switch (props.status) {
    case 'Aktif':
      return 'bg-success-bg text-success-text'
    case 'Cuti':
    case 'Pending':
      return 'bg-warning-bg text-warning-text'
    case 'Lulus':
      return 'bg-info-bg text-info-text'
    case 'Pensiun':
      return 'bg-surface-subtle text-ink-secondary border border-border'
    case 'Non-Aktif':
      return 'bg-danger-bg text-danger'
    default:
      return 'bg-surface-subtle text-ink-secondary'
  }
})
</script>

<template>
  <span
    :class="[
      'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium leading-5 whitespace-nowrap',
      styleClass,
    ]"
  >
    {{ status }}
  </span>
</template>

