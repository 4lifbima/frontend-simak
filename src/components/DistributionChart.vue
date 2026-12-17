<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Doughnut } from 'vue-chartjs'
import { Chart as ChartJS, ArcElement, Tooltip } from 'chart.js'
import { PieChart, Search, ChevronRight } from 'lucide-vue-next'
import { useTheme } from '@/composables/useTheme'

ChartJS.register(ArcElement, Tooltip)

const props = defineProps({
  distribution: {
    type: Object,
    default: () => ({ total: 0, items: [] }),
  },
  loading: { type: Boolean, default: false },
})

const router = useRouter()
const { isDark } = useTheme()

const items = computed(() => props.distribution?.items || [])
const total = computed(() => props.distribution?.total || 0)

const chartData = computed(() => {
  const hasData = items.value.some((i) => i.count > 0)
  if (!hasData) {
    return {
      labels: ['Belum ada data'],
      datasets: [
        {
          data: [1],
          backgroundColor: [isDark.value ? '#2A303C' : '#ECECEF'],
          borderWidth: 0,
        },
      ],
    }
  }
  return {
    labels: items.value.map((i) => i.label),
    datasets: [
      {
        data: items.value.map((i) => i.count),
        backgroundColor: items.value.map((i) => i.color),
        borderColor: isDark.value ? '#1A1E26' : '#FFFFFF',
        borderWidth: 4,
        hoverOffset: 4,
      },
    ],
  }
})

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '72%',
  rotation: -45,
  plugins: {
    legend: { display: false },
    tooltip: {
      enabled: items.value.some((i) => i.count > 0),
      backgroundColor: isDark.value ? '#1F2430' : '#FFFFFF',
      titleColor: isDark.value ? '#F3F4F6' : '#111827',
      bodyColor: isDark.value ? '#D1D5DB' : '#4B5563',
      borderColor: isDark.value ? '#2E3545' : '#ECECEF',
      borderWidth: 1,
      padding: 10,
      cornerRadius: 10,
      callbacks: {
        label: (ctx) => {
          const item = items.value[ctx.dataIndex]
          if (!item) return ''
          return ` ${item.label}: ${item.count} (${item.percentage}%)`
        },
      },
    },
  },
}))
</script>

<template>
  <section class="card-surface flex flex-col justify-between p-5">
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <PieChart class="h-4 w-4 text-ink-primary" :stroke-width="1.9" />
        <h2 class="text-[16px] font-semibold tracking-tight text-ink-primary">
          Distribusi Data
        </h2>
      </div>
      <div class="flex items-center gap-1.5">
        <button
          type="button"
          title="Lihat data mahasiswa"
          class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-ink-secondary transition hover:bg-surface-subtle hover:text-ink-primary"
          @click="router.push('/mahasiswa')"
        >
          <Search class="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          title="Buka halaman data"
          class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-ink-secondary transition hover:bg-surface-subtle hover:text-ink-primary"
          @click="router.push('/dosen')"
        >
          <ChevronRight class="h-3.5 w-3.5" />
        </button>
      </div>
    </div>

    <!-- Donut container -->
    <div class="relative mx-auto my-4 h-[176px] w-[176px]">
      <div
        v-if="loading && items.length === 0"
        class="h-full w-full animate-pulse rounded-full border-[18px] border-surface-subtle"
      />
      <template v-else>
        <Doughnut :data="chartData" :options="chartOptions" />
        <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span class="text-[11.5px] font-medium text-ink-secondary">Total Data</span>
          <span class="mt-0.5 text-[28px] font-bold leading-none tracking-tight text-ink-primary tabular-nums">
            {{ total.toLocaleString('id-ID') }}
          </span>
        </div>
      </template>
    </div>

    <!-- 2x2 legend -->
    <div class="grid grid-cols-2 gap-x-3 gap-y-2.5 rounded-xl bg-surface-subtle px-3.5 py-3">
      <div
        v-for="item in items"
        :key="item.key"
        class="flex items-center gap-2 text-[11.5px]"
      >
        <span
          class="h-2 w-2 shrink-0 rounded-full"
          :style="{ backgroundColor: item.color }"
        />
        <span class="truncate text-ink-secondary">{{ item.label }}:</span>
        <span class="ml-auto font-semibold text-ink-primary tabular-nums">{{ item.percentage }}%</span>
      </div>
    </div>
  </section>
</template>

