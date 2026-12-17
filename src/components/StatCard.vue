<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: { type: String, required: true },
  value: { type: [Number, String], default: 0 },
  suffix: { type: String, default: '' },
  badge: { type: String, default: '+0%' },
  icon: { type: [Object, Function], required: true },
  variant: {
    type: String,
    default: 'bars', // bars | line | wave | dots
  },
  activeDots: { type: Number, default: 2 },
  loading: { type: Boolean, default: false },
})

const formattedValue = computed(() => {
  if (typeof props.value === 'string') return props.value
  const n = Number(props.value) || 0
  if (n >= 0 && n < 10) return `0${n}`
  return n.toLocaleString('id-ID')
})
</script>

<template>
  <div class="card-surface flex flex-col justify-between p-[18px] transition-colors hover:border-ink-muted/30">
    <!-- Top row -->
    <div class="flex items-center gap-2">
      <component :is="icon" class="h-4 w-4 shrink-0 text-ink-primary" :stroke-width="1.9" />
      <span class="truncate text-[13px] font-medium text-ink-primary">{{ label }}</span>
      <span
        v-if="!loading && badge"
        class="ml-0.5 inline-flex shrink-0 items-center rounded-md bg-success-bg px-1.5 py-0.5 text-[11px] font-semibold text-success-text tabular-nums"
      >
        {{ badge }}
      </span>
    </div>

    <!-- Bottom row -->
    <div class="mt-4 flex items-end justify-between gap-3">
      <div v-if="loading" class="h-8 w-16 animate-pulse rounded-lg bg-border" />
      <div v-else class="flex items-baseline gap-1.5">
        <span class="text-[30px] font-bold leading-none tracking-tight text-ink-primary tabular-nums">
          {{ formattedValue }}
        </span>
        <span v-if="suffix" class="text-[12px] font-medium text-ink-muted">
          {{ suffix }}
        </span>
      </div>

      <!-- Mini orange visualization -->
      <div class="shrink-0" aria-hidden="true">
        <!-- Variant 1: Ascending orange bars -->
        <svg v-if="variant === 'bars'" width="46" height="30" viewBox="0 0 46 30" fill="none">
          <rect x="2" y="20" width="4.5" height="10" rx="1.5" fill="#FDBA74" />
          <rect x="9.5" y="16" width="4.5" height="14" rx="1.5" fill="#FB923C" />
          <rect x="17" y="12" width="4.5" height="18" rx="1.5" fill="#FB923C" />
          <rect x="24.5" y="9" width="4.5" height="21" rx="1.5" fill="#F97316" />
          <rect x="32" y="5" width="4.5" height="25" rx="1.5" fill="#F97316" />
          <rect x="39.5" y="2" width="4.5" height="28" rx="1.5" fill="#EA580C" />
        </svg>

        <!-- Variant 2: Ascending line -->
        <svg v-else-if="variant === 'line'" width="60" height="30" viewBox="0 0 60 30" fill="none">
          <path
            d="M3 26L14 21L24 22L36 12L46 13L57 4"
            stroke="#F97316"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <circle cx="57" cy="4" r="2.2" fill="#F97316" />
        </svg>

        <!-- Variant 3: Wave inside subtle axes -->
        <svg v-else-if="variant === 'wave'" width="42" height="30" viewBox="0 0 42 30" fill="none">
          <path d="M5 3V27H39" stroke="#F97316" stroke-width="1.4" stroke-linecap="round" />
          <line x1="8" y1="15" x2="36" y2="15" stroke="#FDBA74" stroke-width="1.1" stroke-dasharray="2 2" />
          <path
            d="M8 14C13 4 19 4 23 15C27 25 32 25 36 16"
            stroke="#F97316"
            stroke-width="1.8"
            stroke-linecap="round"
          />
        </svg>

        <!-- Variant 4: Orange streak dots -->
        <div v-else class="flex items-center gap-1 pb-1">
          <span
            v-for="idx in 4"
            :key="idx"
            :class="[
              'flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-bold',
              idx <= activeDots
                ? 'border-accent-orange bg-accent-orange text-white'
                : 'border-accent-amber/70 bg-transparent text-accent-amber',
            ]"
          >
            {{ idx <= activeDots ? '✦' : '·' }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

