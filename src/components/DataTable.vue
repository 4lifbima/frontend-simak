<script setup>
import { ChevronLeft, ChevronRight, Inbox } from 'lucide-vue-next'

defineProps({
  columns: { type: Array, required: true }, // [{ key, label, class? }]
  rows: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  emptyText: { type: String, default: 'Belum ada data yang tersedia.' },
  pagination: {
    type: Object,
    default: null, // { page, limit, total, total_pages }
  },
  rowKey: { type: String, default: 'id' },
})

const emit = defineEmits(['page-change'])
</script>

<template>
  <div class="overflow-hidden rounded-xl border border-border">
    <div class="overflow-x-auto">
      <table class="w-full min-w-[680px] border-collapse text-left">
        <thead>
          <tr class="border-b border-border bg-surface-subtle">
            <th
              v-for="col in columns"
              :key="col.key"
              :class="[
                'px-4 py-3 text-[12px] font-medium text-ink-secondary whitespace-nowrap',
                col.headerClass || col.class || '',
              ]"
            >
              {{ col.label }}
            </th>
          </tr>
        </thead>

        <tbody class="divide-y divide-border bg-surface text-[13.5px]">
          <template v-if="loading">
            <tr v-for="n in 5" :key="`sk-${n}`">
              <td v-for="col in columns" :key="`${n}-${col.key}`" class="px-4 py-3.5">
                <div class="h-4 w-full max-w-[140px] animate-pulse rounded bg-surface-subtle" />
              </td>
            </tr>
          </template>

          <tr v-else-if="rows.length === 0">
            <td :colspan="columns.length" class="px-4 py-12 text-center">
              <div class="mx-auto flex flex-col items-center justify-center gap-2 text-ink-muted">
                <Inbox class="h-8 w-8 stroke-[1.5]" />
                <p class="text-[13.5px]">{{ emptyText }}</p>
              </div>
            </td>
          </tr>

          <template v-else>
            <tr
              v-for="row in rows"
              :key="row[rowKey]"
              class="transition-colors hover:bg-surface-subtle/60"
            >
              <td
                v-for="col in columns"
                :key="`${row[rowKey]}-${col.key}`"
                :class="['px-4 py-3.5 align-middle text-ink-primary', col.class || '']"
              >
                <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">
                  {{ row[col.key] }}
                </slot>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <!-- Pagination footer -->
    <div
      v-if="pagination && pagination.total > 0"
      class="flex flex-col items-center justify-between gap-3 border-t border-border bg-surface px-4 py-3 text-[12.5px] text-ink-secondary sm:flex-row"
    >
      <p class="tabular-nums">
        Menampilkan
        <span class="font-semibold text-ink-primary">
          {{ (pagination.page - 1) * pagination.limit + 1 }}–{{ Math.min(pagination.page * pagination.limit, pagination.total) }}
        </span>
        dari
        <span class="font-semibold text-ink-primary">{{ pagination.total }}</span>
        data
      </p>

      <div class="flex items-center gap-1.5">
        <button
          type="button"
          :disabled="pagination.page <= 1 || loading"
          class="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-surface px-2.5 text-[12px] font-medium text-ink-primary transition hover:bg-surface-subtle disabled:opacity-45"
          @click="emit('page-change', pagination.page - 1)"
        >
          <ChevronLeft class="h-3.5 w-3.5" />
          Sebelumnya
        </button>

        <span class="px-2 text-[12px] font-medium text-ink-primary tabular-nums">
          {{ pagination.page }} / {{ pagination.total_pages }}
        </span>

        <button
          type="button"
          :disabled="pagination.page >= pagination.total_pages || loading"
          class="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-surface px-2.5 text-[12px] font-medium text-ink-primary transition hover:bg-surface-subtle disabled:opacity-45"
          @click="emit('page-change', pagination.page + 1)"
        >
          Berikutnya
          <ChevronRight class="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  </div>
</template>

