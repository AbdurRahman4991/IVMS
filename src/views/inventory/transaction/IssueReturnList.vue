<template>
  <div class="mob ir-return-list">
    <!-- Header -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-bold text-gray-700 uppercase tracking-tight">Issue Return List</h2>
      <el-tooltip content="Create New Issue Return" placement="top">
        <el-button class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold shadow-sm" @click="$router.push('/issue-return-create')">
          <el-icon class="mr-1"><Plus /></el-icon> New Issue Return
        </el-button>
      </el-tooltip>
    </div>

    <!-- Filters -->
    <div class="bg-white px-3 py-2 border border-gray-200 rounded shadow-sm mb-4">
      <el-form :inline="true" :model="store.filters" size="small" class="ir-return-filter-form">
        <el-form-item label="Search" class="!mb-1">
          <el-input v-model="store.filters.search" placeholder="Return No / IR No..." clearable @keyup.enter="handleSearch" class="!w-48" />
        </el-form-item>
        <el-form-item label="Status" class="!mb-1">
          <el-select v-model="store.filters.status" placeholder="All" clearable class="!w-32">
            <el-option label="Pending" value="Pending" />
            <el-option label="Completed" value="Completed" />
            <el-option label="Cancelled" value="Cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item class="!mb-1">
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
    <div v-loading="store.loading" class="list-loading-wrap max-h-[600px] overflow-y-auto overflow-x-auto border border-gray-300 rounded shadow-sm bg-white">
      <table class="min-w-full border-collapse text-xs">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10 font-bold">
          <tr>
            <th class="th w-[50px] text-center">SL</th>
            <th class="th w-[130px]">Return Number</th>
            <th class="th w-[100px]">Date</th>
            <th class="th w-[130px]">IR Ref Number</th>
            <th class="th min-w-[200px]">Department</th>
            <th class="th w-[100px] text-center">Items</th>
            <th class="th w-[100px]">Status</th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in store.returns" :key="row.id || index" class="hover:bg-gray-50 border-b border-gray-200">
            <td class="td text-center">
              {{ ((store.pagination?.current_page || 1) - 1) * (store.pagination?.per_page || 10) + index + 1 }}
            </td>
            <td class="td font-bold">{{ row.return_no || 'Pending' }}</td>
            <td class="td">{{ row.date }}</td>
            <td class="td font-mono">{{ row.ir_ref }}</td>
            <td class="td font-semibold italic">{{ row.department_name }}</td>
            <td class="td text-center">{{ row.items_count }}</td>
            <td class="td">
              <span :class="getStatusClass(row.status)" class="px-2 py-0.5 rounded text-[10px] font-black uppercase">
                {{ row.status }}
              </span>
            </td>
            <td class="td text-center">
              <div class="flex justify-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                <el-tooltip content="View Issue Return" placement="top">
                  <el-button 
                    size="small" 
                    :icon="View"
                    class="!bg-[var(--show-btn-bg)] !text-[var(--show-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all" 
                    @click="$router.push(`/issue-return-view/${row.id}`)"
                  />
                </el-tooltip>
                <el-tooltip content="Edit Issue Return" placement="top" v-if="isStatusZero(row)">
                  <el-button 
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all" 
                    @click="$router.push(`/issue-return-edit/${row.id}`)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Issue Return" placement="top">
                  <el-button 
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--delete-btn-bg)] !text-[var(--delete-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>
          <tr v-if="!store.loading && store.returns.length === 0">
            <td colspan="8" class="td text-center text-gray-400 py-16 bg-gray-50 italic">No records found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="(store.pagination?.total ?? 0) > 0" class="mt-4 flex justify-end">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        :current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        :total="store.pagination.total"
        @size-change="handlePageSizeChange"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useIssueReturnStore } from '@/stores/inventory/transaction/issueReturnStore'
import { showApiError } from '@/utils/errorHandler'
import { Plus, View, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const store = useIssueReturnStore()
const router = useRouter()

onMounted(() => store.fetchReturns())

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

const handlePageChange = (page) => store.fetchReturns(page)
const handlePageSizeChange = (size) => {
  store.pagination.per_page = size
  store.fetchReturns(1)
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this issue return?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteReturn(id)
    ElMessage.success('Issue return deleted successfully!')
    store.fetchReturns(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      showApiError(error, 'Delete failed')
    }
  }
}

const handleView = (id) => {
  ElMessage.info('View mode is under development.')
}
</script>

<style scoped>
.ir-return-list { background-color: #f9fafb; padding: 1rem; min-height: 100vh; color: #374151; }
.th { 
  border: 1px solid #1e3a8a; padding: 0.6rem; text-align: left; 
}
.td { 
  border: 1px solid #e5e7eb; padding: 0.5rem 0.6rem; 
}

/* PermissionView-like compact transaction table */
.list-loading-wrap {
  width: 100%;
  max-height: calc(100vh - 15em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.list-loading-wrap table {
  width: 100%;
  table-layout: fixed;
  min-width: 900px;
  font-size: 12px;
  line-height: 1.4;
}

.th {
  border: 1px solid #e2e8f0;
  padding: 5px 8px;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
  text-transform: uppercase;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.35;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  position: sticky;
  top: 0;
  z-index: 20;
}

.td {
  border: 1px solid #f1f5f9;
  padding: 4px 8px;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
  vertical-align: middle;
  font-size: 12px;
  line-height: 1.45;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
}

tbody tr:nth-child(even) .td {
  background-color: #f8fafc;
}

tbody tr:hover .td {
  background-color: #eff6ff;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  max-width: 100%;
  white-space: normal;
  line-height: 1.25;
}
</style>
