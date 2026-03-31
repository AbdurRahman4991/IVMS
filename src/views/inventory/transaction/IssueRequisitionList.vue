<template>
  <div class="mob ir-list">
    <!-- Header -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-bold text-gray-700 uppercase tracking-tight">Issue Requisition List</h2>
      <el-tooltip content="Create New Issue Requisition" placement="top">
        <el-button 
          v-can:add="'issueToolStripMenuItem'"
          class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold shadow-sm" 
          @click="$router.push('/issue-requisition-create')"
        >
          <el-icon class="mr-1"><Plus /></el-icon> New Issue Slip
        </el-button>
      </el-tooltip>
    </div>

    <!-- Filters -->
    <div class="bg-white p-3 border border-gray-200 rounded shadow-sm mb-4">
      <el-form :inline="true" :model="store.filters" size="default">
        <el-form-item label="Search">
          <el-input v-model="store.filters.search" placeholder="IR No / Ref..." clearable @keyup.enter="handleSearch" class="!w-48" />
        </el-form-item>
        <el-form-item label="Status">
          <el-select v-model="store.filters.status" placeholder="All" clearable class="!w-32">
            <el-option label="Draft" value="Draft" />
            <el-option label="Pending" value="Pending" />
            <el-option label="Approved" value="Approved" />
            <el-option label="Rejected" value="Rejected" />
          </el-select>
        </el-form-item>
        <el-form-item label="Department">
          <el-select v-model="store.filters.department_id" placeholder="Select Dept" clearable class="!w-48" filterable>
            <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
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
            <th class="th w-[130px]">IR Number</th>
            <th class="th w-[100px]">Date</th>
            <th class="th min-w-[200px]">Issuing Department</th>
            <th class="th w-[80px] text-center">Items</th>
            <th class="th w-[100px] text-center">Total Qty</th>
            <th class="th w-[100px]">Status</th>
            <th class="th w-[140px] text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in store.irs" :key="row.id || index" class="hover:bg-gray-50 border-b border-gray-200">
            <td class="td text-center">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>
            <td class="td font-bold tracking-tight">{{ row.ir_no || 'DRAFT' }}</td>
            <td class="td whitespace-nowrap">{{ row.date }}</td>
            <td class="td font-semibold italic">{{ row.department_name }}</td>
            <td class="td text-center">{{ row.items_count }}</td>
            <td class="td text-center font-mono">{{ row.total_qty }}</td>
            <td class="td">
              <span :class="getStatusClass(row.status)" class="status-badge">
                {{ row.status }}
              </span>
            </td>
            <td class="td text-center">
              <div class="flex justify-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                <el-tooltip content="View Issue Requisition" placement="top">
                  <el-button 
                    size="small" 
                    :icon="View"
                    class="!bg-[var(--show-btn-bg)] !text-[var(--show-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all" 
                    @click="$router.push(`/issue-requisition-view/${row.id}`)"
                  />
                </el-tooltip>
                <el-tooltip content="Edit Issue Requisition" placement="top">
                  <el-button 
                    v-can:edit="'issueToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all" 
                    @click="$router.push(`/issue-requisition-edit/${row.id}`)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Issue Requisition" placement="top">
                  <el-button 
                    v-can:delete="'issueToolStripMenuItem'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--delete-btn-bg)] !text-[var(--delete-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>
          <tr v-if="store.irs.length === 0">
            <td colspan="8" class="td text-center text-gray-400 py-16 bg-gray-50 italic">No records found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div class="mt-4 flex justify-between items-center text-[11px] font-bold text-gray-500 uppercase tracking-widest">
      <span>Total Records: {{ store.pagination.total }}</span>
      <el-pagination
        v-model:current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        layout="prev, pager, next"
        :total="store.pagination.total"
        @current-change="handlePageChange"
        background
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useIRStore } from '@/stores/inventory/transaction/irStore'
import { Plus, View, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const store = useIRStore()
const router = useRouter()
const departments = ref([
  { id: 1, name: 'Production Floor' },
  { id: 2, name: 'Maintenance Dept' },
  { id: 3, name: 'Quality Lab' }
])

onMounted(() => {
  store.fetchIRs()
})

const getStatusClass = (status) => {
  if (status === 'Draft') return 'bg-gray-100 text-gray-500 border border-gray-200'
  if (status === 'Pending') return 'bg-orange-100 text-orange-600 border border-orange-200 font-bold'
  if (status === 'Approved') return 'bg-green-100 text-green-700 border border-green-200 font-bold'
  if (status === 'Rejected') return 'bg-red-50 text-red-500 border border-red-100'
  return 'bg-blue-50 text-blue-600'
}

const handlePageChange = (page) => store.fetchIRs(page)
const handleSearch = () => store.fetchIRs(1)
const resetFilters = () => {
  store.filters = { search: '', status: '', department_id: null }
  store.fetchIRs(1)
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this issue requisition?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteIR(id)
    ElMessage.success('Issue requisition deleted successfully!')
    store.fetchIRs(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}
</script>

<style scoped>
.ir-list {
  background-color: #f9fafb;
  padding: 1rem;
  min-height: 100vh;
  color: #374151;
}
.th { 
  border: 1px solid #1e3a8a;
  padding: 0.5rem;
  text-align: left;
}
.td { 
  border: 1px solid #e5e7eb;
  padding: 0.5rem;
}
.status-badge {
  padding: 0.125rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 10px;
  text-transform: uppercase;
  font-weight: 900;
}
</style>

