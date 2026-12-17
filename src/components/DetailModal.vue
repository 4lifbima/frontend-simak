<script setup>
import ModalForm from '@/components/ModalForm.vue'
import StatusBadge from '@/components/StatusBadge.vue'

defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: 'Detail Data' },
  subtitle: { type: String, default: '' },
  fields: {
    type: Array,
    default: () => [], // [{ label, value, isStatus }]
  },
})

const emit = defineEmits(['close', 'edit'])
</script>

<template>
  <ModalForm :open="open" :title="title" :subtitle="subtitle" max-width="max-w-lg" @close="emit('close')">
    <dl class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div
        v-for="field in fields"
        :key="field.label"
        :class="field.full ? 'sm:col-span-2' : ''"
        class="rounded-xl border border-border bg-surface-subtle/60 px-3.5 py-2.5"
      >
        <dt class="text-[11px] font-medium uppercase tracking-wide text-ink-muted">
          {{ field.label }}
        </dt>
        <dd class="mt-1 text-[13.5px] font-medium text-ink-primary break-words">
          <StatusBadge v-if="field.isStatus" :status="String(field.value || '')" />
          <span v-else>{{ field.value ?? '—' }}</span>
        </dd>
      </div>
    </dl>

    <template #footer>
      <button
        type="button"
        class="rounded-xl border border-border bg-surface px-4 py-2 text-[13px] font-medium text-ink-primary hover:bg-surface-subtle"
        @click="emit('close')"
      >
        Tutup
      </button>
      <button
        type="button"
        class="btn-primary rounded-xl px-4 py-2 text-[13px] font-medium"
        @click="emit('edit')"
      >
        Edit Data
      </button>
    </template>
  </ModalForm>
</template>

