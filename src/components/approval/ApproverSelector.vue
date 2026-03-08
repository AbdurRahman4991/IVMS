<template>
  <el-select
    v-model="internalValue"
    :placeholder="placeholder"
    filterable
    :loading="loading"
    clearable
  >
    <el-option
      v-for="item in options"
      :key="item.value"
      :label="item.label"
      :value="item.value"
    />
  </el-select>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
// In a real app, importing services: import userService from '@/services/userService', etc.

const props = defineProps<{
  modelValue: string | number | null
  type: string
}>()

const emit = defineEmits(['update:modelValue'])

const internalValue = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const options = ref<any[]>([])
const loading = ref(false)

const placeholder = computed(() => {
  if (props.type === 'user') return 'Select User'
  if (props.type === 'role') return 'Select Role'
  if (props.type === 'designation') return 'Select Designation'
  if (props.type === 'manager') return 'Select Manager Type'
  return 'Select Approver'
})

watch(() => props.type, () => {
  fetchOptions()
})

onMounted(() => {
  fetchOptions()
})

async function fetchOptions() {
  loading.value = true
  options.value = []
  
  try {
    // Mock data fetching based on type
    if (props.type === 'user') {
      options.value = [
        { label: 'Admin User', value: 'user-1' },
        { label: 'John Doe', value: 'user-2' },
      ]
    } else if (props.type === 'role') {
      options.value = [
        { label: 'Manager', value: 'role-manager' },
        { label: 'Finance', value: 'role-finance' },
        { label: 'Director', value: 'role-director' }
      ]
    } else if (props.type === 'designation') {
      options.value = [
        { label: 'Sr. Engineer', value: 'desig-sr-eng' },
        { label: 'Team Lead', value: 'desig-lead' }
      ]
    } else if (props.type === 'manager') {
      options.value = [
        { label: 'Direct Manager', value: 'direct-manager' },
        { label: 'Department Head', value: 'dept-head' }
      ]
    }
  } catch (error) {
    console.error('Error fetching approver options', error)
  } finally {
    loading.value = false
  }
}
</script>
