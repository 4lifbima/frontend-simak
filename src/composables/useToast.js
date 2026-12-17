import { ref } from 'vue'

const toasts = ref([])
let nextId = 1

export function useToast() {
  function remove(id) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  function push(message, type = 'success', duration = 3500) {
    const id = nextId++
    toasts.value.push({ id, message, type })
    if (duration > 0) {
      window.setTimeout(() => remove(id), duration)
    }
    return id
  }

  return {
    toasts,
    remove,
    success: (msg, dur) => push(msg, 'success', dur),
    error: (msg, dur = 4500) => push(msg, 'error', dur),
    info: (msg, dur) => push(msg, 'info', dur),
    warning: (msg, dur) => push(msg, 'warning', dur),
  }
}

