<template>
  <span
    :class="[
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
      badgeClass
    ]"
  >
    {{ statusText }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  status: string | number
}>()

const statusText = computed(() => {
  if (typeof props.status === 'string') return props.status
  // Add mapping if status is numeric or different
  return String(props.status)
})

const badgeClass = computed(() => {
  const s = statusText.value.toLowerCase()
  if (s === 'pending') return 'bg-yellow-100 text-yellow-800'
  if (s === 'in progress' || s === 'in-progress') return 'bg-blue-100 text-blue-800'
  if (s === 'approved' || s === 'active') return 'bg-green-100 text-green-800'
  if (s === 'rejected' || s === 'inactive') return 'bg-red-100 text-red-800'
  if (s === 'sent back') return 'bg-indigo-100 text-indigo-800'
  return 'bg-gray-100 text-gray-800'
})
</script>
