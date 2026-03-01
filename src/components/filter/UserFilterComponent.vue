<template>
  <div
    class="flex flex-col sm:flex-row sm:items-center sm:justify-end border border-blue-400 rounded-md overflow-hidden w-full sm:w-[600px]"
  >
    <!-- Category select -->
    <el-select
      v-model="selectedCategory"
      placeholder="Select Category"
      class="!border-0 !rounded-none w-full sm:w-[160px]"
    >
      <el-option label="User" value="user" />
      <el-option label="Login User" value="login_user" />
      <el-option label="Assign Company map" value="assign_company_map" />
      <el-option label="Assign Role" value="assign_role" />
      <!-- <el-option label="Status" value="status" /> -->
    </el-select>

    <!-- Divider for desktop only -->
    <div class="hidden sm:block w-px bg-orange-400"></div>

    <!-- Dynamic second select -->
    <el-select
      v-model="selectedItem"
      :placeholder="`Select ${selectedCategory}`"
      filterable
      clearable
      remote
      reserve-keyword
      :loading="territoryUserStore.loading"
      :remote-method="searchItem"
      class="w-full !border-0"
      v-on:change="onCategoryChange"
    >
      <el-option v-for="item in options" :key="item.id" :label="item.name" :value="item.id" />
    </el-select>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'

import { useTerritoryUserStore } from '@/stores/territoryUserMappingStore'
import { storeToRefs } from 'pinia'

// Props & emits
const emit = defineEmits(['update:selected'])

const territoryUserStore = useTerritoryUserStore()
const { filterUsers, filterRoles } = storeToRefs(territoryUserStore)

const loginStatus = ref([
  { id: 'login', name: 'Login User' },
  { id: 'not_login', name: 'Not Login User' },
])
const assignTerritorys = ref([
  { id: 'assign', name: 'Assign Territory' },
  { id: 'not_assign', name: 'Not Assign Territory' },
])
const assignusers = ref([
  { id: 'assign', name: 'Assign User' },
  { id: 'not_assign', name: 'Not Assign User' },
])

// Selected category and item
const selectedCategory = ref('user')
const selectedItem = ref('')

// Options for second dropdown based on selectedCategory
const options = computed(() => {
  switch (selectedCategory.value) {
    case 'login_user':
      return loginStatus.value
    case 'user':
      return filterUsers.value
    case 'assign_company_map':
      return assignTerritorys.value

    case 'assign_role':
      return filterRoles.value
    default:
      return []
  }
})

const reset = () => {
  selectedCategory.value = 'user'
  selectedItem.value = ''
  emit('update:selected', { category: null, id: null })
}

defineExpose({ reset })
// Fetch initial data
onMounted(async () => {
  await territoryUserStore.fetchUserFilter()
})

// When the selected category changes, reset the selectedItem and fetch data if needed
watch(selectedCategory, async (newCategory) => {
  selectedItem.value = ''
  switch (newCategory) {
    case 'user':
      await territoryUserStore.fetchUserFilter()
      break
    case 'login_user':
      break
    case 'assign_company_map':
      break
   
    case 'assign_role':
      await territoryUserStore.fetchRoleFilter()
      break
  }
})

// Handle selection (optional: you can fetch child hierarchy if needed)
const onCategoryChange = async (id) => {
  //  i want emit update selected category and id
  emit('update:selected', { category: selectedCategory.value, id })
  switch (selectedCategory.value) {
    case 'assign_role':
      await territoryUserStore.fetchRoleFilter()

      break
    case 'user':
      await territoryUserStore.fetchUserFilter()
      break
    case 'login_user':
      break
    case 'assign_company_map':
      break
  }
}

// ✅ Remote search handler
const searchItem = async (query) => {
  if (!query) return

  switch (selectedCategory.value) {
    case 'user':
      await territoryUserStore.fetchUserFilter(query)
      break
    case 'login_user':
      break
    case 'assign_company_map':
      break
    case 'assign_role':
      break
  }
}
</script>

<style scoped>
.el-select {
  transition: border-color 0.2s ease;
}
</style>
