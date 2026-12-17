<script setup>
defineProps({
  collapsed: { type: Boolean, default: false },
  size: { type: String, default: 'md' },
})
</script>

<template>
  <div class="inline-flex items-center gap-2.5 select-none">
    <svg
      :class="size === 'lg' ? 'h-8 w-10' : 'h-6 w-8'"
      viewBox="0 0 36 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M5.5 22L12.5 2H17.5L10.5 22H5.5Z" fill="#FED7AA" />
      <path d="M12.5 22L19.5 2H24.5L17.5 22H12.5Z" fill="#FB923C" />
      <path d="M19.5 22L26.5 2H31.5L24.5 22H19.5Z" fill="#F97316" />
    </svg>
    <span
      v-if="!collapsed"
      :class="[
        'font-semibold tracking-tight text-ink-primary whitespace-nowrap',
        size === 'lg' ? 'text-xl' : 'text-[17px]',
      ]"
    >
      SIM-Akademik
    </span>
  </div>
</template>

