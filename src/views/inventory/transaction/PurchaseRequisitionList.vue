<template>
  <div class="mob pr-list">
    <!-- Header -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Purchase Requisition List</h2>
      <el-tooltip content="Create New Purchase Requisition" placement="top">
        <el-button 
          v-can:add="'purchaseRequisitionTSMI'"
          class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold shadow-sm" 
          @click="$router.push('/purchase-requisition-create')"
        >
          <el-icon class="mr-1"><Plus /></el-icon> New PR
        </el-button>
      </el-tooltip>
    </div>

    <!-- Filters (ItemList style - row of inputs) -->
    <div class="bg-white p-3 border border-gray-200 rounded shadow-sm mb-4">
      <el-form :inline="true" :model="store.filters" size="default">
        <el-form-item label="Search">
          <el-input v-model="store.filters.search" placeholder="PR No..." clearable @keyup.enter="handleSearch" class="!w-48" />
        </el-form-item>
        <el-form-item label="Status">
          <el-select v-model="store.filters.status" placeholder="All" clearable class="!w-32">
            <el-option label="Draft" value="Draft" />
            <el-option label="Pending" value="Pending" />
            <el-option label="Approved" value="Approved" />
            <el-option label="Rejected" value="Rejected" />
          </el-select>
        </el-form-item>
        <el-form-item label="Dept">
          <el-select v-model="store.filters.department_id" placeholder="Select" clearable class="!w-40">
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

    <!-- Table (ItemList style - Raw HTML Table) -->
    <div class="max-h-[600px] overflow-y-auto overflow-x-auto border border-gray-300 rounded shadow-sm">
      <table class="min-w-full border-collapse text-xs">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10">
          <tr>
            <th class="th w-[50px] text-center">SL</th>
            <th class="th w-[120px]">PR No</th>
            <th class="th w-[100px]">Date</th>
            <th class="th min-w-[150px]">Department</th>
            <th class="th w-[80px] text-center">Items</th>
            <th class="th w-[100px] text-center">Total Qty</th>
            <th class="th w-[100px]">Status</th>
            <th class="th w-[150px] text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in prs" :key="row.id" class="hover:bg-gray-50 border-b border-gray-200">
            <td class="td text-center">
              {{ (pagination.current_page - 1) * pagination.per_page + index + 1 }}
            </td>
            <td class="td font-bold">{{ row.pr_no || 'Draft' }}</td>
            <td class="td">{{ row.date }}</td>
            <td class="td uppercase">{{ row.department_name }}</td>
            <td class="td text-center">{{ row.items_count }}</td>
            <td class="td text-center font-bold">{{ row.total_qty }}</td>
            <td class="td">
              <span :class="getStatusClass(row.status)" class="px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                {{ row.status }}
              </span>
            </td>
            <td class="td text-center border">
              <div class="flex justify-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                <el-tooltip content="View Requisition" placement="top">
                  <el-button 
                    size="small" 
                    :icon="View"
                    class="!bg-[var(--show-btn-bg)] !text-[var(--show-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all" 
                    @click="$router.push(`/purchase-requisition-view/${row.id}`)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Requisition" placement="top">
                  <el-button 
                    v-can:delete="'purchaseRequisitionTSMI'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--delete-btn-bg)] !text-[var(--delete-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all" 
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>
          <tr v-if="prs.length === 0">
            <td colspan="8" class="td text-center text-gray-400 py-10 bg-gray-50">No records found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div class="mt-4 flex justify-between items-center text-xs text-gray-500">
      <span>Total Records: {{ pagination.total }}</span>
      <el-pagination
        v-model:current-page="pagination.current_page"
        :page-size="pagination.per_page"
        layout="prev, pager, next"
        :total="pagination.total"
        @current-change="handlePageChange"
        background
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { usePRStore } from '@/stores/inventory/transaction/prStore'
import { Plus, View, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const store = usePRStore()
const { prs, pagination } = storeToRefs(store)
const router = useRouter()
const departments = ref([{ id: 1, name: 'Admin' }, { id: 2, name: 'Production' }])

onMounted(() => {
  store.fetchPRs(1)
})

const getStatusClass = (status) => {
  if (status === 'Draft') return 'bg-gray-100 text-gray-600'
  if (status === 'Pending') return 'bg-orange-100 text-orange-600'
  if (status === 'Approved') return 'bg-green-100 text-green-600'
  if (status === 'Rejected') return 'bg-red-100 text-red-600'
  return 'bg-blue-100 text-blue-600'
}

const handlePageChange = (page) => store.fetchPRs(page)
const handleSearch = () => store.fetchPRs(1)
const resetFilters = () => {
  store.filters = { search: '', date_range: [], department_id: null, status: '' }
  store.fetchPRs(1)
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this requisition?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deletePR(id)
    ElMessage.success('Requisition deleted successfully!')
    store.fetchPRs(pagination.value?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}
</script>

<style scoped>
.pr-list {
  background-color: #f9fafb;
  padding: 1rem;
  min-height: 100vh;
}

.th {
  border: 1px solid #1e40af; /* Primary blue border */
  padding: 0.5rem;
  text-align: left;
  white-space: nowrap;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
}

.td {
  padding: 0.4rem 0.5rem;
  white-space: nowrap;
}
</style>
