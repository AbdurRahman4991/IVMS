<template>
  <div class="mob pr-list !p-1">
    <!-- Header: Title and Actions -->
    <div class="flex justify-between items-center mb-1">
      <h2 class="text-lg font-bold text-gray-700 leading-none">Purchase Requisition List</h2>
      <div class="flex gap-2">
        <el-tooltip content="Download All/Filtered Records as PDF" placement="top">
          <el-button
            v-can:print="'purchaseRequisitionTSMI'"
            class="!bg-purple-600 !text-white border-none hover:opacity-90 font-bold shadow-sm !h-7 !px-2 text-xs"
            :loading="isListPdfLoading"
            :disabled="isListPdfLoading"
            @click="handleDownloadListPdf"
          >
            <el-icon v-if="!isListPdfLoading" class="mr-1"><Document /></el-icon> 
            <span v-if="!isListPdfLoading">Download PDF</span>
            <span v-else>Opening PDF...</span>
          </el-button>
        </el-tooltip>
        <el-tooltip content="Create New Purchase Requisition" placement="top">
          <el-button
            v-can:add="'purchaseRequisitionTSMI'"
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold shadow-sm !h-7 !px-2 text-xs"
            @click="$router.push('/purchase-requisition-create')"
          >
            <el-icon class="mr-1"><Plus /></el-icon> New PR
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Filters Box -->
    <div class="bg-white px-2 py-0.5 border border-gray-200 rounded shadow-sm mb-1">
      <el-form :inline="true" :model="store.filters" size="small" class="pr-filter-form flex flex-wrap items-center gap-x-1 gap-y-0 !mb-0">
        <el-form-item label="From" class="!mb-0">
          <el-date-picker
            v-model="store.filters.FromDate"
            type="datetime"
            value-format="YYYY-MM-DDTHH:mm:ss"
            placeholder="From Date"
            clearable
            class="!w-44"
          />
        </el-form-item>

        <el-form-item label="To" class="!mb-0">
          <el-date-picker
            v-model="store.filters.ToDate"
            type="datetime"
            value-format="YYYY-MM-DDTHH:mm:ss"
            placeholder="To Date"
            clearable
            class="!w-44"
          />
        </el-form-item>

        <el-form-item label="PR No" class="!mb-0">
          <el-input
            v-model="store.filters.PrNo"
            placeholder="PR No"
            clearable
            class="!w-36"
          />
        </el-form-item>

        <el-form-item label="Status" class="!mb-0">
          <el-select v-model="store.filters.Status" placeholder="All" clearable class="!w-28">
            <el-option label="Open" :value="0" />
            <el-option label="Partial" :value="1" />
            <el-option label="Closed" :value="2" />
            <el-option label="Canceled" :value="3" />
          </el-select>
        </el-form-item>

        <el-form-item label="Approval" class="!mb-0">
          <el-select v-model="store.filters.IsApproved" placeholder="All" clearable class="!w-44">
            <el-option label="Pending" :value="0" />
            <el-option label="Fully Approved" :value="1" />
            <el-option label="Partially Approved" :value="2" />
          </el-select>
        </el-form-item>

        <el-form-item label="Cancel" class="!mb-0">
          <el-select v-model="store.filters.IsCancelled" placeholder="All Records" clearable class="!w-44">
            <el-option label="All Records" :value="null" />
            <el-option label="Cancelled Records only" :value="1" />
            <el-option label="Non-Cancelled Records only" :value="0" />
          </el-select>
        </el-form-item>

        <el-form-item label="Close Status" class="!mb-0">
          <el-select v-model="store.filters.closeStatus" placeholder="All" class="!w-36">
            <el-option label="All" value="all" />
            <el-option label="Closed" value="closed" />
            <el-option label="Non Closed" value="nonClosed" />
          </el-select>
        </el-form-item>

        <el-form-item label="Department" class="!mb-0">
          <el-select
            v-model="store.filters.DepartmentId"
            :loading="departmentStore.loading"
            placeholder="Department"
            clearable
            filterable
            class="!w-40"
          >
            <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>

        <!-- <el-form-item label="Search" class="!mb-0">
          <el-input
            v-model="store.filters.SearchTerm"
            placeholder="Search term"
            clearable
            class="!w-44"
          />
        </el-form-item> -->

        <el-form-item label="Sort By" class="!mb-0">
          <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-36">
            <el-option label="Ref No" value="refNo" />
            <el-option label="Date" value="requisitionDate" />
            <el-option label="Department" value="departmentName" />
            <el-option label="Status" value="status" />
            <el-option label="Approval" value="approvalStatus" />
          </el-select>
        </el-form-item>

        <el-form-item label="Order" class="!mb-0">
          <el-select v-model="store.filters.SortDirection" placeholder="Order" clearable class="!w-28">
            <el-option label="Ascending" value="asc" />
            <el-option label="Descending" value="desc" />
          </el-select>
        </el-form-item>

        <el-form-item class="!mb-0">
          <el-tooltip content="Clear All Filters" placement="top">
            <el-button class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-4" @click="resetFilters">Reset</el-button>
          </el-tooltip>
        </el-form-item>
      </el-form>
    </div>

    <div v-loading="store.loading" class="list-loading-wrap max-h-[600px] overflow-y-auto overflow-x-auto border border-gray-300 rounded shadow-sm bg-white">
      <table class="min-w-full border-collapse text-xs">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10">
          <tr>
            <th class="th w-[50px] text-center">SL</th>
            <th class="th w-[120px]">Ref No</th>
            <th class="th w-[100px]">Date</th>
            <th class="th min-w-[150px]">Department</th>
            <th class="th w-[80px] text-center">Items</th>
            <th class="th w-[90px] text-center">Status</th>
            <th class="th w-[90px] text-center">Cancelled</th>
            <th class="th w-[110px] text-center">Close Status</th>
            <th class="th w-[120px] text-center">Approval</th>
            <th class="th min-w-[260px]">Remarks</th>
            <th class="th w-[150px] text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in prs" :key="getRowId(row) || index" :class="['hover:bg-gray-50 border-b border-gray-200', { 'cancelled-row': isCancelled(row) }]">
            <td class="td text-center">
              {{ (pagination.current_page - 1) * pagination.per_page + index + 1 }}
            </td>
            <td class="td font-bold">{{ getRefNo(row) }}</td>
            <td class="td">{{ formatDate(getReqDate(row)) }}</td>
            <td class="td uppercase">{{ getDepartmentName(row) }}</td>
            <td class="td text-center">
              <span class="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded-full font-bold">
                {{ getItemsCount(row) }} Items
              </span>
            </td>
            <td class="td text-center">
              <span :class="getReqStatusClass(getStatusValue(row))" class="px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                {{ getReqStatusText(getStatusValue(row)) }}
              </span>
            </td>
            <td class="td text-center">
              <span :class="getCancelledClass(row)" class="px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                {{ getCancelledText(row) }}
             
              </span>
            </td>
            <td class="td text-center">
              <span :class="getCloseStatusClass(row)" class="px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                {{ getCloseStatusText(row) }}
              </span>
            </td>
            <td class="td">
              <span :class="getApprovalClass(getApprovalValue(row))" class="px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                {{ getApprovalText(getApprovalValue(row)) }}
              </span>
            </td>
            <td class="td whitespace-normal break-words">
              <el-tooltip
                :content="getRemarks(row)"
                placement="top-start"
                :show-after="250"
                effect="dark"
              >
                <span class="cursor-help">
                  {{ getShortRemarks(getRemarks(row)) }}
                </span>
              </el-tooltip>
            </td>
            <td class="td text-center border">
              <div class="flex justify-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                <el-tooltip content="View Requisition" placement="top">
                  <el-button
                    size="small"
                    :icon="View"
                    class="!bg-[var(--show-btn-bg)] !text-[var(--show-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all"
                    @click="$router.push(`/purchase-requisition-view/${getRowId(row)}`)"
                  />
                </el-tooltip>
                <el-tooltip content="Print Requisition" placement="top">
                  <el-button
                    size="small"
                    :icon="pdfLoading === getRowId(row) ? undefined : Printer"
                    :loading="pdfLoading === getRowId(row)"
                    :disabled="pdfLoading === getRowId(row)"
                    class="!bg-purple-600 !text-white !border-none hover:opacity-90 shadow-sm transition-all"
                    @click="handlePrint(getRowId(row))"
                  >
                    <span v-if="pdfLoading === getRowId(row)">Processing...</span>
                  </el-button>
                </el-tooltip>
                <el-tooltip content="Edit Requisition" placement="top" v-if="canEdit(row)">

                  <el-button
                    v-can:edit="'purchaseRequisitionTSMI'"
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all"
                    @click="$router.push(`/purchase-requisition-edit/${getRowId(row)}`)"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Requisition" placement="top">
                  <el-button
                    v-can:delete="'purchaseRequisitionTSMI'"
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--delete-btn-bg)] !text-[var(--delete-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all"
                    @click="handleDelete(getRowId(row))"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>
          <tr v-if="!store.loading && prs.length === 0">
            <td colspan="11" class="td text-center text-gray-400 py-10 bg-gray-50">No records found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="(pagination?.total ?? 0) > 0" class="mt-4 flex justify-end">
      <el-pagination
        v-model:current-page="pagination.current_page"
        :page-size="pagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        layout="total, sizes, prev, pager, next"
        :total="pagination.total"
        @size-change="handlePageSizeChange"
        @current-change="handlePageChange"
        background
      />
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onBeforeUnmount, watch, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { usePRStore } from '@/stores/inventory/transaction/prStore'
import { showApiError } from '@/utils/errorHandler'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { Plus, View, Edit, Delete, Printer, Document } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import {
  getTransactionApprovalClass,
  getTransactionApprovalText,
  getTransactionApprovalValue,
} from '@/utils/transactionApprovalStatus'

dayjs.extend(customParseFormat)

const store = usePRStore()
const departmentStore = useDepartmentStore()
const { prs, pagination } = storeToRefs(store)
const router = useRouter()
const route = useRoute()
const pdfLoading = ref(null)
const isListPdfLoading = ref(false)
let liveSearchTimer = null
let suppressFilterWatcher = false

const firstValue = (row = {}, keys = [], fallback = '') => {
  for (const key of keys) {
    const value = row?.[key]
    if (value !== null && value !== undefined && value !== '') return value
  }
  return fallback
}

const getItemsCount = (row = {}) => {
  if (row.itemsCount != null) return row.itemsCount
  if (row.itemCount != null) return row.itemCount
  if (row.ItemCount != null) return row.ItemCount
  if (row.items_count != null) return row.items_count
  if (row.DetailsCount != null) return row.DetailsCount
  if (Array.isArray(row.details)) return row.details.length
  if (Array.isArray(row.Details)) return row.Details.length
  if (Array.isArray(row.items)) return row.items.length
  if (Array.isArray(row.Items)) return row.Items.length
  return 0
}

const normalizeId = (value) => value === null || value === undefined || value === '' ? null : Number(value)

const departments = computed(() => {
  const source = Array.isArray(departmentStore.departments)
    ? departmentStore.departments
    : departmentStore.departments?.items || departmentStore.departments?.Items || []

  return source.map((department) => ({
    id: normalizeId(firstValue(department, ['id', 'Id', 'departmentId', 'DepartmentId', 'hrmCompanyDepartmentId', 'HrmCompanyDepartmentId'])),
    name: firstValue(department, ['name', 'Name', 'departmentName', 'DepartmentName', 'deptName', 'DeptName'], 'N/A'),
  })).filter((department) => department.id)
})

onMounted(async () => {
  departmentStore.pagination.per_page = 1000
  suppressFilterWatcher = true
  store.resetFilters()
  window.addEventListener('purchase-requisition-list:reset-filters', resetFilters)
  try {
    await Promise.allSettled([
      departmentStore.fetchDepartments(1),
      store.fetchPRs(1),
    ])
  } finally {
    suppressFilterWatcher = false
  }
})

onBeforeUnmount(() => {
  clearTimeout(liveSearchTimer)
  window.removeEventListener('purchase-requisition-list:reset-filters', resetFilters)
})

const getReqStatusText = (status) => {
  if (status === 0 || status === '0' || status === 'Open') return 'Open'
  if (status === 1 || status === '1' || status === 'Partial') return 'Partial'
  if (status === 2 || status === '2' || status === 'Closed') return 'Closed'
  if (status === 3 || status === '3' || status === 'Canceled' || status === 'Cancelled') return 'Canceled'
  return String(status ?? 'Open')
}

const getReqStatusClass = (status) => {
  if (status === 0 || status === '0' || status === 'Open') return 'bg-blue-100 text-blue-700'
  if (status === 1 || status === '1' || status === 'Partial') return 'bg-orange-100 text-orange-600'
  if (status === 2 || status === '2' || status === 'Closed') return 'bg-slate-100 text-slate-700'
  if (status === 3 || status === '3' || status === 'Canceled' || status === 'Cancelled') return 'bg-red-100 text-red-600'
  return 'bg-gray-100 text-gray-600'
}

const getApprovalClass = getTransactionApprovalClass
const getApprovalText = getTransactionApprovalText

const getShortRemarks = (text) => {
  if (!text) return 'N/A'
  return text.length > 100 ? `${text.slice(0, 100)}...` : text
}

const formatDate = (value) => {
  if (!value) return 'N/A'
  const parsed = typeof value === 'string'
    ? dayjs(value, ['YYYY-MM-DD', 'YYYY-MM-DDTHH:mm:ss', 'YYYY-MM-DDTHH:mm:ssZ', 'DD/MM/YYYY', 'DD-MM-YYYY', 'MM/DD/YYYY'], true)
    : dayjs(value)

  return parsed.isValid() ? parsed.format('DD-MMM-YYYY') : value
}

const getRowId = (row = {}) => row.id || row.Id || row.prId || row.PrId || row.pr_id || row.requisitionId || row.RequisitionId || null
const getRefNo = (row = {}) => row.refNo || row.RefNo || row.ref_no || row.prNo || row.PrNo || row.pr_no || 'N/A'
const getReqDate = (row = {}) => row.requisitionDate || row.requisition_date || row.date || ''
const getDepartmentName = (row = {}) => row.departmentName || row.department_name || row.department?.name || 'N/A'
const getStatusValue = (row = {}) => row.status ?? row.Status ?? row.prStatus ?? row.PrStatus ?? row.pr_status ?? null
const getApprovalValue = getTransactionApprovalValue
const getRemarks = (row = {}) => row.remarks || row.remarks100 || row.remark || 'N/A'
const isCancelled = (row = {}) => [true, 'true', 'True', 1, '1', 'Yes', 'yes'].includes(firstValue(row, ['isCancelled', 'IsCancelled', 'is_cancelled', 'isCancel', 'IsCancel', 'cancelled', 'Cancelled', 'cancel', 'Cancel'], 0))
const getCancelledText = (row = {}) => isCancelled(row) ? 'Yes' : 'No'
const getCancelledClass = (row = {}) => isCancelled(row)
  ? 'bg-red-100 text-red-600'
  : 'bg-gray-100 text-gray-600'
const isClosed = (row = {}) => [true, 'true', 'True', 1, '1', 'Yes', 'yes'].includes(firstValue(row, ['isClose', 'IsClose', 'is_close', 'closeStatus', 'CloseStatus'], 0))
const getCloseStatusText = (row = {}) => isClosed(row) ? 'Closed' : 'Non Closed'
const getCloseStatusClass = (row = {}) => isClosed(row)
  ? 'bg-red-100 text-red-600'
  : 'bg-green-100 text-green-700'
const isStatusZero = (row = {}) => {
  const status = getStatusValue(row)
  return status === 0 || status === '0' || status === 'Open'
}

const hasApprovalStarted = (row = {}) => {
  const value = row.approvalStarted ?? row.ApprovalStarted ?? row.hasApprovalStarted ?? row.HasApprovalStarted ?? false
  return value === true || value === 'true' || value === 1 || value === '1'
}

const canEdit = (row = {}) => {
  if (isCancelled(row)) return false

  if (row.canEdit !== undefined || row.CanEdit !== undefined) {
    const value = row.canEdit ?? row.CanEdit
    return value === true || value === 'true' || value === 1 || value === '1'
  }

  return isStatusZero(row) && !hasApprovalStarted(row) && !isApproved(row)
}

const isApproved = (row = {}) => {
  const status = getApprovalValue(row)
  return status === 1 || status === '1' || status === true || status === 'true' || status === 'Approved'
}

const handlePageChange = (page) => store.fetchPRs(page)
const handlePageSizeChange = (size) => {
  pagination.value.per_page = size
  handlePageChange(1)
}

const resetFilters = () => {
  clearTimeout(liveSearchTimer)
  suppressFilterWatcher = true
  store.resetFilters()
  store.fetchPRs(1)
    .finally(() => {
      suppressFilterWatcher = false
    })
}

watch(
  () => ({ ...store.filters }),
  () => {
    if (suppressFilterWatcher) return
    clearTimeout(liveSearchTimer)
    liveSearchTimer = setTimeout(() => {
      store.fetchPRs(1)
    }, 350)
  },
  { deep: true }
)

watch(
  () => route.fullPath,
  () => {
    if (route.path === '/purchase-requisition-lists') {
      resetFilters()
    }
  }
)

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
      showApiError(error, 'Delete failed')
    }
  }
}

const handlePrint = async (id) => {
  try {
    pdfLoading.value = id
    const blob = await store.downloadPRPdf(id)
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
    ElMessage.success('PDF opened successfully!')
  } catch (error) {
    ElMessage.error('Failed to open PR PDF')
  } finally {
    pdfLoading.value = null
  }
}

const handleDownloadListPdf = async () => {
  try {
    isListPdfLoading.value = true
    const blob = await store.downloadPRListPdf()
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
    ElMessage.success('List PDF opened successfully!')
  } catch (err) {
    showApiError(err, 'Failed to open Purchase Requisitions List PDF')
  } finally {
    isListPdfLoading.value = false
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

.pr-filter-form :deep(.el-form-item) {
  margin-right: 4px;
  margin-bottom: 2px !important;
}

.pr-filter-form :deep(.el-form-item__label) {
  padding-right: 6px;
  font-size: 12px;
  font-weight: 600;
}

.list-loading-wrap {
  position: relative;
}

.list-loading-wrap :deep(.el-loading-mask) {
  z-index: 30;
}

.list-loading-wrap :deep(.el-loading-spinner) {
  z-index: 31;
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

tbody tr.cancelled-row .td,
tbody tr.cancelled-row:nth-child(even) .td,
tbody tr.cancelled-row:hover .td {
  background-color: #fee2e2;
  color: #991b1b;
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
