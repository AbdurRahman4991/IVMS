<template>
  <div class="mob adjustment-list">
    <!-- Header -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-bold text-gray-700 uppercase tracking-tight">Inventory Adjustment List</h2>
      <el-tooltip content="Create New Adjustment" placement="top">
        <el-button 
          v-can:add="'stockAdjustmentToolStripMenuItem'"
          class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold shadow-sm" 
          @click="$router.push('/adjustment-create')"
        >
          <el-icon class="mr-1"><Plus /></el-icon> New Adjustment
        </el-button>
      </el-tooltip>
    </div>

    <!-- Filters -->
    <div class="bg-white p-3 border border-gray-200 rounded shadow-sm mb-4">
      <el-form :inline="true" :model="store.filters" size="default">
        <el-form-item label="Search">
          <el-input v-model="store.filters.search" placeholder="Adjustment No..." clearable @keyup.enter="handleSearch" class="!w-48" />
        </el-form-item>
        <el-form-item label="Status">
          <el-select v-model="store.filters.status" placeholder="All" clearable class="!w-32">
            <el-option label="Pending" value="Pending" />
            <el-option label="Completed" value="Completed" />
            <el-option label="Cancelled" value="Cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-tooltip content="Run Search" placement="top">
            <el-button class="!bg-[var(--search-btn-bg)] !text-[var(--search-btn-color)] !border-none hover:opacity-90 font-bold px-6" @click="handleSearch">Search</el-button>
          </el-tooltip>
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
            <th class="th w-[130px]">Adjustment Number</th>
            <th class="th w-[100px]">Date</th>
            <th class="th w-[130px]">Type</th>
            <th class="th min-w-[200px]">Remarks</th>
            <th class="th w-[100px] text-center">Items</th>
            <th class="th w-[100px]">Status</th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in store.adjustments" :key="row.id || index" class="hover:bg-gray-50 border-b border-gray-200">
            <td class="td text-center">{{ index + 1 }}</td>
            <td class="td font-bold">{{ row.adjustment_no || 'Pending' }}</td>
            <td class="td">{{ row.date }}</td>
            <td class="td font-mono">{{ row.type }}</td>
            <td class="td font-semibold italic">{{ row.remarks }}</td>
            <td class="td text-center">{{ row.items_count }}</td>
            <td class="td">
              <span :class="getStatusClass(row.status)" class="px-2 py-0.5 rounded text-[10px] font-black uppercase">
                {{ row.status }}
              </span>
            </td>
            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <el-tooltip content="View Adjustment" placement="top">
                  <el-button 
                    size="small" 
                    :icon="View"
                    class="!bg-[var(--show-btn-bg)] !text-[var(--show-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="$router.push(`/adjustment-view/${row.id}`)"
                  />
                </el-tooltip>
                <el-tooltip content="Edit Adjustment" placement="top">
                  <el-button 
                    v-can:edit="'stockAdjustmentToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="$router.push(`/adjustment-edit/${row.id}`)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Adjustment" placement="top">
                  <el-button 
                    v-can:delete="'stockAdjustmentToolStripMenuItem'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--delete-btn-bg)] !text-[var(--delete-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>
          <tr v-if="store.adjustments.length === 0">
            <td colspan="8" class="td text-center text-gray-400 py-16 bg-gray-50 italic">No records found.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAdjustmentStore } from '@/stores/inventory/transaction/adjustmentStore'
import { showApiError } from '@/utils/errorHandler'
import { Plus, View, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const store = useAdjustmentStore()
const router = useRouter()

onMounted(() => store.fetchAdjustments())

const getStatusClass = (status) => {
  if (status === 'Pending') return 'bg-orange-100 text-orange-600'
  if (status === 'Completed') return 'bg-green-100 text-green-700'
  return 'bg-gray-100 text-gray-500'
}

const handleSearch = () => store.fetchAdjustments(1)
const resetFilters = () => {
  store.filters = { search: '', status: '' }
  store.fetchAdjustments(1)
}

const handleView = (id) => {
  ElMessage.info('View mode is under development.')
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this adjustment?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteAdjustment(id)
    ElMessage.success('Adjustment deleted successfully!')
    store.fetchAdjustments(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      showApiError(error, 'Delete failed')
    }
  }
}
</script>

<style scoped>
.adjustment-list { background-color: #f9fafb; padding: 1rem; min-height: 100vh; color: #374151; }
.th { 
  border: 1px solid #1e3a8a; padding: 0.6rem; text-align: left; 
}
.td { 
  border: 1px solid #e5e7eb; padding: 0.5rem 0.6rem; 
}
</style>

