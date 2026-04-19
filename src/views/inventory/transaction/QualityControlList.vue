<template>
  <div class="mob qc-list">
    <!-- Header -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Quality Control (QC) List</h2>
      <el-tooltip content="Create New Quality Control" placement="top">
        <el-button 
          v-can:add="'qualityControlToolStripMenuItem'"
          class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold shadow-sm" 
          @click="$router.push('/quality-control-create')"
        >
          <el-icon class="mr-1"><Plus /></el-icon> New QC
        </el-button>
      </el-tooltip>
    </div>

    <!-- Filters -->
    <div class="bg-white px-3 py-2 border border-gray-200 rounded shadow-sm mb-4">
      <el-form :inline="true" :model="store.filters" size="small" class="qc-filter-form">
        <el-form-item label="From" class="!mb-1">
          <el-date-picker
            v-model="store.filters.FromDate"
            type="datetime"
            value-format="YYYY-MM-DDTHH:mm:ss"
            placeholder="From Date"
            clearable
            class="!w-44"
          />
        </el-form-item>

        <el-form-item label="To" class="!mb-1">
          <el-date-picker
            v-model="store.filters.ToDate"
            type="datetime"
            value-format="YYYY-MM-DDTHH:mm:ss"
            placeholder="To Date"
            clearable
            class="!w-44"
          />
        </el-form-item>

        <el-form-item label="QC Status" class="!mb-1">
          <el-select v-model="store.filters.QcStatus" placeholder="All" clearable class="!w-32">
            <el-option label="Pending" :value="0" />
            <el-option label="Passed" :value="1" />
            <el-option label="Failed" :value="2" />
          </el-select>
        </el-form-item>

        <el-form-item label="Approval" class="!mb-1">
          <el-select v-model="store.filters.Approval" placeholder="All" clearable class="!w-32">
            <el-option label="Pending" :value="false" />
            <el-option label="Approved" :value="true" />
          </el-select>
        </el-form-item>

        <el-form-item label="Search" class="!mb-1">
          <el-input
            v-model="store.filters.SearchTerm"
            placeholder="Ref No / Controller / MRR"
            clearable
            class="!w-44"
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item class="!mb-1">
          <el-tooltip content="Clear All Filters" placement="top">
            <el-button class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-4" @click="resetFilters">Reset</el-button>
          </el-tooltip>
        </el-form-item>
      </el-form>
    </div>

    <!-- Table -->
    <div v-loading="store.loading" class="list-loading-wrap max-h-[600px] overflow-y-auto overflow-x-auto border border-gray-300 rounded shadow-sm bg-white">
      <table class="min-w-full border-collapse text-xs">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-1 font-bold">
          <tr>
            <th class="th w-[50px] text-center">SL</th>
            <th class="th w-[130px]">QC Number</th>
            <th class="th w-[130px]">MRR Number</th>
            <th class="th w-[100px]">Entry Date</th>
            <th class="th w-[80px] text-center">Items</th>
            <th class="th w-[100px]">QC Status</th>
            <th class="th w-[120px]">Status Title</th>
            <th class="th w-[150px]">Close Reason</th>
            <th class="th w-[100px]">Approval</th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in qcs" :key="row.id || index" class="hover:bg-gray-50 border-b border-gray-200">
            <td class="td text-center">{{ (pagination.current_page - 1) * pagination.per_page + index + 1 }}</td>
            <td class="td font-bold">{{ row.refNo || 'QC-PENDING' }}</td>
            <td class="td font-bold text-blue-600">
              {{ row.mrrNo || row.invMrrid || 'N/A' }}
            </td>
            <td class="td">{{ formatDate(row.entryDate) }}</td>
            <td class="td text-center">
              <span class="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded-full font-bold">
                {{ getItemsCount(row) }} Items
              </span>
            </td>
            <td class="td">
              <span :class="getStatusClass(row.qcstatus)" class="status-badge">
                {{ getStatusText(row.qcstatus) }}
              </span>
            </td>
            <td class="td italic text-gray-600">{{ row.qcStatusTitle || 'N/A' }}</td>
            <td class="td truncate max-w-[150px]">{{ row.closeReason || '---' }}</td>
            <td class="td">
              <span :class="getApprovalClass(row.isApproved)" class="status-badge">
                {{ row.isApproved ? 'Approved' : 'Pending' }}
              </span>
            </td>
            <td class="td text-center">
              <div class="flex justify-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                <el-tooltip content="View Attachment" placement="top" v-if="row.attachment && row.attachment.trim()">
                  <el-button 
                    size="small" 
                    :icon="Paperclip"
                    class="!bg-gray-100 !text-gray-600 !border-none font-bold hover:opacity-90 shadow-sm transition-all" 
                    @click="window.open(row.attachment, '_blank')" 
                  />
                </el-tooltip>
                <el-tooltip content="View QC Details" placement="top">
                  <el-button 
                    size="small" 
                    :icon="View"
                    class="!bg-[var(--show-btn-bg)] !text-[var(--show-btn-color)] !border-none font-bold hover:opacity-90 shadow-sm transition-all" 
                    @click="$router.push(`/quality-control-view/${row.id}`)" 
                  />
                </el-tooltip>
                <el-tooltip content="Edit QC" placement="top" v-if="!row.isApproved">
                  <el-button 
                    v-can:edit="'qualityControlToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none font-bold hover:opacity-90 shadow-sm transition-all" 
                    @click="$router.push(`/quality-control-edit/${row.id}`)" 
                  />
                </el-tooltip>
                <el-tooltip content="Delete QC" placement="top" v-if="!row.isApproved">
                  <el-button 
                    v-can:delete="'qualityControlToolStripMenuItem'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--delete-btn-bg)] !text-[var(--delete-btn-color)] !border-none font-bold hover:opacity-90 shadow-sm transition-all" 
                    @click="handleDelete(row.id)" 
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>
          <tr v-if="!store.loading && qcs.length === 0">
            <td colspan="9" class="td text-center text-gray-400 py-10 bg-gray-50">No records found.</td>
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
import { onMounted, onBeforeUnmount, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useQCStore } from '@/stores/inventory/transaction/qcStore'
import { Plus, View, Edit, Delete, Paperclip } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const store = useQCStore()
const router = useRouter()
const { qcs, pagination } = storeToRefs(store)
let liveSearchTimer = null

onMounted(() => {
  store.fetchQCs(1)
})

onBeforeUnmount(() => {
  clearTimeout(liveSearchTimer)
})

watch(
  () => ({ ...store.filters }),
  () => {
    clearTimeout(liveSearchTimer)
    liveSearchTimer = setTimeout(() => {
      store.fetchQCs(1)
    }, 350)
  },
  { deep: true }
)

const handleSearch = () => store.fetchQCs(1)
const resetFilters = () => {
  store.resetFilters()
  store.fetchQCs(1)
}

const handleDelete = async (id) => {
  if (!id) return
  try {
    await ElMessageBox.confirm('Are you sure to delete this Quality Control?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteQC(id)
    ElMessage.success('Quality Control deleted successfully!')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}

const handlePageChange = (page) => store.fetchQCs(page)

const formatDate = (value) => {
  if (!value) return 'N/A'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString()
}

const getItemsCount = (row = {}) => {
  if (row.items_count != null) return row.items_count
  if (row.itemsCount != null) return row.itemsCount
  if (Array.isArray(row.details)) return row.details.length
  return 0
}

const getStatusText = (status) => {
  if (status === 0 || status === '0') return 'Pending'
  if (status === 1 || status === '1') return 'Passed'
  if (status === 2 || status === '2') return 'Failed'
  return 'Unknown'
}

const getStatusClass = (status) => {
  if (status === 0 || status === '0') return 'bg-orange-100 text-orange-600 border border-orange-200'
  if (status === 1 || status === '1') return 'bg-green-100 text-green-700 border border-green-200'
  if (status === 2 || status === '2') return 'bg-red-50 text-red-500 border border-red-100'
  return 'bg-gray-100 text-gray-500 border border-gray-200'
}

const getApprovalClass = (approved) => {
  return approved 
    ? 'bg-green-100 text-green-700 border border-green-200'
    : 'bg-orange-100 text-orange-600 border border-orange-200'
}
</script>

<style scoped>
.qc-list {
  background-color: #f9fafb;
  padding: 1rem;
  min-height: 100vh;
}

.th {
  border: 1px solid #1e40af;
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

.status-badge {
  padding: 0.125rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 10px;
  text-transform: uppercase;
  font-weight: 900;
}

.qc-filter-form :deep(.el-form-item) {
  margin-right: 8px;
}

.qc-filter-form :deep(.el-form-item__label) {
  padding-right: 6px;
  font-size: 12px;
  font-weight: 600;
}

.list-loading-wrap {
  position: relative;
}
</style>

