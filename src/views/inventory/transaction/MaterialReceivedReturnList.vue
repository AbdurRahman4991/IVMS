<template>
  <div class="mob mrr-return-list">
    <!-- Header -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-bold text-gray-700 uppercase tracking-tight">Material Received Return List</h2>
      <el-tooltip content="Create New Material Received Return" placement="top">
        <el-button v-can:add="'toolStripMenuItemReturnToParty'" class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold shadow-sm" @click="$router.push('/material-received-return-create')">
          <el-icon class="mr-1"><Plus /></el-icon> New Return
        </el-button>
      </el-tooltip>
    </div>

    <!-- Filters -->
    <div class="bg-white p-3 border border-gray-200 rounded shadow-sm mb-4">
      <el-form :inline="true" :model="store.filters" size="default">
        <el-form-item label="Search">
          <el-input v-model="store.filters.search" placeholder="Return No / MRR No..." clearable @keyup.enter="handleSearch" class="!w-48" />
        </el-form-item>
        <el-form-item label="Status">
          <el-select v-model="store.filters.status" placeholder="All" clearable class="!w-32">
            <el-option label="Pending" value="Pending" />
            <el-option label="Completed" value="Completed" />
            <el-option label="Cancelled" value="Cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-tooltip content="Clear All Filters" placement="top">
            <el-button class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-6" @click="resetFilters">Reset</el-button>
          </el-tooltip>
        </el-form-item>
      </el-form>
    </div>

    <!-- Table -->
    <div class="max-h-[600px] overflow-y-auto overflow-x-auto border border-gray-300 rounded shadow-sm">
      <table class="min-w-full border-collapse text-xs">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10 font-bold">
          <tr>
            <th class="th w-[50px] text-center">SL</th>
            <th class="th w-[130px]">Return Number</th>
            <th class="th w-[100px]">Date</th>
            <th class="th w-[130px]">MRR Ref</th>
            <th class="th min-w-[200px]">Supplier</th>
            <th class="th w-[100px] text-center">Items</th>
            <th class="th w-[100px]">Status</th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in store.returns" :key="row.id || index" class="hover:bg-gray-50 border-b border-gray-200">
            <td class="td text-center">{{ index + 1 }}</td>
            <td class="td font-bold">{{ row.return_no || 'Pending' }}</td>
            <td class="td">{{ row.date }}</td>
            <td class="td font-mono">{{ row.mrr_ref }}</td>
            <td class="td font-semibold italic">{{ row.supplier_name }}</td>
            <td class="td text-center">
              <span class="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded-full font-bold">
                {{ getItemsCount(row) }} Items
              </span>
            </td>
            <td class="td">
              <span :class="getStatusClass(row.status)" class="px-2 py-0.5 rounded text-[10px] font-black uppercase">
                {{ row.status }}
              </span>
            </td>
            <td class="td text-center">
              <div class="flex justify-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                <el-tooltip content="View MRR Return" placement="top">
                  <el-button 
                    size="small" 
                    :icon="View"
                    class="!bg-[var(--show-btn-bg)] !text-[var(--show-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all" 
                    @click="$router.push(`/material-received-return-view/${row.id}`)"
                  />
                </el-tooltip>
                <el-tooltip content="Edit MRR Return" placement="top" v-if="isStatusZero(row)">
                  <el-button 
                    v-can:edit="'toolStripMenuItemReturnToParty'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all" 
                    @click="$router.push(`/material-received-return-edit/${row.id}`)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>
          <tr v-if="store.returns.length === 0">
            <td colspan="8" class="td text-center text-gray-400 py-16 bg-gray-50 italic">No records found.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useMRRReturnStore } from '@/stores/inventory/transaction/mrrReturnStore'
import { Plus, View, Edit } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const store = useMRRReturnStore()
const router = useRouter()
let liveSearchTimer = null

onMounted(() => store.fetchReturns())

onBeforeUnmount(() => {
  clearTimeout(liveSearchTimer)
})

watch(
  () => ({ ...store.filters }),
  () => {
    clearTimeout(liveSearchTimer)
    liveSearchTimer = setTimeout(() => {
      store.fetchReturns(1)
    }, 350)
  },
  { deep: true }
)

const getStatusClass = (status) => {
  if (status === 'Pending') return 'bg-orange-100 text-orange-600'
  if (status === 'Completed') return 'bg-green-100 text-green-700'
  return 'bg-gray-100 text-gray-500'
}

const isStatusZero = (row = {}) => {
  const status = row.status ?? row.Status
  return status === 0 || status === '0'
}

const handleSearch = () => store.fetchReturns(1)
const resetFilters = () => {
  store.filters = { search: '', status: '' }
  store.fetchReturns(1)
}

const handleView = (id) => {
  ElMessage.info('View mode is under development.')
}

const getItemsCount = (row = {}) => {
  if (row.items_count != null) return row.items_count
  if (row.itemsCount != null) return row.itemsCount
  if (Array.isArray(row.items)) return row.items.length
  if (Array.isArray(row.mrr_items)) return row.mrr_items.length
  if (Array.isArray(row.return_items)) return row.return_items.length
  return 0
}
</script>

<style scoped>
.mrr-return-list { 
  background-color: #f9fafb;
  padding: 1rem;
  min-height: 100vh;
  color: #374151;
}
.th { 
  border: 1px solid #1e3a8a; padding: 0.6rem; text-align: left; 
}
.td { 
  border: 1px solid #e5e7eb; padding: 0.5rem 0.6rem; 
}
</style>
