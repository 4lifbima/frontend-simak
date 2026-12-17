<script setup>
import { computed } from 'vue'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from 'chart.js'
import { ChevronDown } from 'lucide-vue-next'
import { useTheme } from '@/composables/useTheme'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip)

const props = defineProps({
  trend: {
    type: Object,
    default: () => ({ labels: [], values: [], cumulative: [] }),
  },
  months: {
    type: Array,
    default: () => [],
  },
  category: { type: String, default: 'all' },
  month: { type: String, default: '6m' },
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['update:category', 'update:month'])

const { isDark } = useTheme()

const chartData = computed(() => {
  const labels = props.trend?.labels || []
  const cumulative = props.trend?.cumulative || []
  return {
    labels,
    datasets: [
      {
        label: 'Total Data',
        data: cumulative,
        borderColor: '#F97316',
        borderWidth: 2,
        tension: 0.25,
        fill: true,
        backgroundColor: (context) => {
          const { ctx, chartArea } = context.chart
          if (!chartArea) return 'rgba(249, 115, 22, 0.2)'
          const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
          gradient.addColorStop(0, 'rgba(249, 115, 22, 0.42)')
          gradient.addColorStop(0.55, 'rgba(251, 146, 60, 0.16)')
          gradient.addColorStop(1, 'rgba(251, 146, 60, 0.0)')
          return gradient
        },
        pointRadius: 3.5,
        pointHoverRadius: 6,
        pointBackgroundColor: '#FFFFFF',
        pointBorderColor: '#F97316',
        pointBorderWidth: 2,
        pointHoverBackgroundColor: '#F97316',
        pointHoverBorderColor: '#FFFFFF',
        pointHoverBorderWidth: 2.5,
      },
    ],
  }
})

const chartOptions = computed(() => {
  const gridColor = isDark.value ? 'rgba(255,255,255,0.06)' : '#F1F1F4'
  const tickColor = isDark.value ? '#9CA3AF' : '#6B7280'
  const maxVal = Math.max(4, ...(props.trend?.cumulative || [0]))

  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: true,
        backgroundColor: isDark.value ? '#1F2430' : '#FFFFFF',
        titleColor: isDark.value ? '#F3F4F6' : '#111827',
        bodyColor: isDark.value ? '#D1D5DB' : '#4B5563',
        borderColor: isDark.value ? '#2E3545' : '#ECECEF',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 12,
        displayColors: false,
        titleFont: { family: 'Inter, sans-serif', size: 12, weight: '600' },
        bodyFont: { family: 'Inter, sans-serif', size: 12, weight: '500' },
        callbacks: {
          title: (items) => (items[0] ? `Periode: ${items[0].label}` : ''),
          label: (ctx) => {
            const idx = ctx.dataIndex
            const total = ctx.parsed.y ?? 0
            const added = props.trend?.values?.[idx] ?? 0
            const pct = maxVal > 0 ? Math.round((total / maxVal) * 100) : 0
            return [`Total kumulatif: ${total} data`, `Penambahan: +${added} (${pct}%)`]
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: tickColor,
          font: { size: 11.5, family: 'Inter, sans-serif' },
          padding: 8,
        },
      },
      y: {
        beginAtZero: true,
        suggestedMax: Math.ceil(maxVal * 1.15),
        border: { display: false },
        grid: {
          color: gridColor,
          drawTicks: false,
        },
        ticks: {
          color: tickColor,
          precision: 0,
          maxTicksLimit: 5,
          padding: 10,
          font: { size: 11.5, family: 'Inter, sans-serif' },
        },
      },
    },
  }
})
</script>

<template>
  <section class="card-surface flex flex-col p-5">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h2 class="text-[16px] font-semibold tracking-tight text-ink-primary">
          Statistik Data
        </h2>
        <p class="mt-0.5 text-[12.5px] text-ink-secondary">
          Tren pertumbuhan data akademik dan administrasi.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div class="relative">
          <select
            :value="category"
            aria-label="Filter kategori grafik"
            class="h-9 appearance-none rounded-xl border border-border bg-surface pl-3 pr-8 text-[12.5px] font-medium text-ink-primary outline-none transition focus:border-accent-orange"
            @change="emit('update:category', $event.target.value)"
          >
            <option value="all">Semua Kategori</option>
            <option value="mahasiswa">Mahasiswa</option>
            <option value="dosen">Dosen</option>
            <option value="staf">Staf Admin</option>
          </select>
          <ChevronDown class="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-secondary" />
        </div>

        <div class="relative">
          <select
            :value="month"
            aria-label="Filter periode grafik"
            class="h-9 appearance-none rounded-xl border border-border bg-surface pl-3 pr-8 text-[12.5px] font-medium text-ink-primary outline-none transition focus:border-accent-orange"
            @change="emit('update:month', $event.target.value)"
          >
            <option v-if="months.length === 0" value="6m">6 Bulan Terakhir</option>
            <option v-for="m in months" :key="m.value" :value="m.value">
              {{ m.label }}
            </option>
          </select>
          <ChevronDown class="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-secondary" />
        </div>
      </div>
    </div>

    <div class="relative mt-5 h-[250px] w-full">
      <div
        v-if="loading && (!trend?.labels || trend.labels.length === 0)"
        class="h-full w-full animate-pulse rounded-xl bg-surface-subtle"
      />
      <Line v-else :data="chartData" :options="chartOptions" />
    </div>
  </section>
</template>
