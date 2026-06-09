<template>
  <div class="mob pr-list !p-1">
    <div class="flex justify-between items-center mb-1">
      <h2 class="text-lg font-bold text-gray-700 leading-none">Purchase Order List</h2>
      <div class="flex gap-2">
        <el-tooltip content="Download All/Filtered Records as PDF" placement="top">
          <el-button
            v-can:print="'purchaseOrderTSMI'"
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
        <el-tooltip content="Create New Purchase Order" placement="top">
          <el-button
            v-can:add="'purchaseOrderTSMI'"
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold shadow-sm !h-7 !px-2 text-xs"
            @click="$router.push('/purchase-order-create')"
          >
            <el-icon class="mr-1"><Plus /></el-icon> New PO
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <div class="bg-white px-2 py-0.5 border border-gray-200 rounded shadow-sm mb-1">
      <el-form :inline="true" :model="store.filters" size="small" class="po-filter-form flex flex-wrap items-center gap-x-1 gap-y-0 !mb-0">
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

        <el-form-item label="PO No" class="!mb-0">
          <el-input
            v-model="store.filters.PoNo"
            placeholder="PO No"
            clearable
            class="!w-36"
          />
        </el-form-item>

        <el-form-item label="Status" class="!mb-0">
          <el-select v-model="store.filters.Status" placeholder="All" clearable class="!w-28">
            <el-option label="Open" :value="0" />
            <el-option label="Partial" :value="1" />
            <el-option label="Closed" :value="2" />
          </el-select>
        </el-form-item>

        <el-form-item label="Supplier" class="!mb-0">
          <el-select v-model="store.filters.SupplierId" placeholder="Supplier" clearable filterable class="!w-40">
            <el-option v-for="s in suppliers" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="Payment" class="!mb-0">
          <el-select v-model="store.filters.PaymentMode" placeholder="Mode" clearable class="!w-28">
            <el-option label="Mode 0" :value="0" />
            <el-option label="Mode 1" :value="1" />
            <el-option label="Mode 2" :value="2" />
            <el-option label="Mode 3" :value="3" />
          </el-select>
        </el-form-item>

        <el-form-item label="Approval" class="!mb-0">
          <el-select v-model="store.filters.ApprovalStatus" placeholder="Status" clearable class="!w-44">
            <el-option label="Pending" :value="0" />
            <el-option label="Fully Approved" :value="1" />
            <el-option label="Partially Approved" :value="2" />
          </el-select>
        </el-form-item>

        <el-form-item label="Cancel" class="!mb-0">
          <el-select v-model="store.filters.IsCancelled" placeholder="All Records" clearable class="!w-44">
            <el-option label="All Records" :value="null" />
            <el-option label="Cancelled Records only" :value="true" />
            <el-option label="Non-Cancelled Records only" :value="false" />
          </el-select>
        </el-form-item>

        <el-form-item label="Search" class="!mb-0">
          <el-input
            v-model="store.filters.SearchTerm"
            placeholder="PO No / Supplier / Remarks"
            clearable
            class="!w-44"
          />
        </el-form-item>

        <el-form-item label="Sort By" class="!mb-0">
          <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-40">
            <el-option label="Ref No" value="refNo" />
            <el-option label="Supplier" value="supplierName" />
            <el-option label="Order Date" value="orderDate" />
            <el-option label="Delivery Date" value="deliveryDate" />
            <el-option label="Total Price" value="totalPrice" />
            <el-option label="Status" value="status" />
            <el-option label="Approval" value="isApproved" />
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
            <el-button
              class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-3 !h-7 text-xs"
              @click="resetFilters"
            >
              Reset
            </el-button>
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
            <th class="th min-w-[180px]">Supplier</th>
            <th class="th w-[130px]">Order Date</th>
            <th class="th w-[130px]">Delivery Date</th>
            <th class="th w-[80px] text-center">Items</th>
            <th class="th w-[90px] text-center">Status</th>
            <th class="th w-[90px] text-center">Cancelled</th>
            <th class="th w-[120px] text-center">Approval</th>
            <th class="th w-[120px] text-right">Total Price</th>
            <th class="th min-w-[220px]">Remarks</th>
            <th class="th w-[160px] text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in pos" :key="getRowId(row) || index" :class="['hover:bg-gray-50 border-b border-gray-200', { 'cancelled-row': isCancelled(row) }]">
            <td class="td text-center">
              {{ (pagination.current_page - 1) * pagination.per_page + index + 1 }}
            </td>
            <td class="td font-bold">{{ getRefNo(row) }}</td>
            <td class="td">{{ getSupplierName(row) }}</td>
            <td class="td">{{ formatDate(getOrderDate(row)) }}</td>
            <td class="td">{{ formatDate(getDeliveryDate(row)) }}</td>
            <td class="td text-center">
              <span class="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded-full font-bold">
                {{ getItemsCount(row) }} Items
              </span>
            </td>
            <td class="td text-center">
              <span :class="getStatusClass(getStatusValue(row))" class="status-badge">
                {{ getStatusText(getStatusValue(row)) }}
              </span>
            </td>
            <td class="td text-center">
              <span :class="getCancelledClass(row)" class="status-badge">
                {{ getCancelledText(row) }}
              </span>
            </td>
            <td class="td text-center">
              <span :class="getApprovalClass(getApprovalValue(row))" class="status-badge">
                {{ getApprovalText(getApprovalValue(row)) }}
              </span>
            </td>
            <td class="td text-right font-mono font-bold">{{ Number(getTotalPrice(row) || 0).toLocaleString() }}</td>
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
              <div class="flex justify-center gap-1">
                <el-tooltip content="View Purchase Order" placement="top">
                  <el-button
                    size="small"
                    :icon="View"
                    class="!bg-[var(--show-btn-bg)] !text-[var(--show-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all"
                    @click="$router.push(`/purchase-order-view/${getRowId(row)}`)"
                  />
                </el-tooltip>
                <el-tooltip content="Print Purchase Order" placement="top">
                  <el-button
                    v-can:print="'purchaseOrderTSMI'"
                    size="small"
                    :icon="pdfLoading === getRowId(row) ? undefined : Printer"
                    :loading="pdfLoading === getRowId(row)"
                    :disabled="pdfLoading === getRowId(row)"
                    class="!bg-purple-600 !text-white !border-none hover:opacity-90 shadow-sm transition-all"
                    @click="handlePrint(getRowId(row), getRefNo(row))"
                  >
                    <span v-if="pdfLoading === getRowId(row)">Processing...</span>
                  </el-button>
                </el-tooltip>
                <el-tooltip content="Edit Purchase Order" placement="top" v-if="canEdit(row)">
                  <el-button
                    v-can:edit="'purchaseOrderTSMI'"
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all"
                    @click="$router.push(`/purchase-order-edit/${getRowId(row)}`)"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Purchase Order" placement="top">
                  <el-button
                    v-can:delete="'purchaseOrderTSMI'"
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--delete-btn-bg)] !text-[var(--delete-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="handleDelete(getRowId(row))"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>
          <tr v-if="!store.loading && pos.length === 0">
            <td colspan="12" class="td text-center text-gray-400 py-10 bg-gray-50">
              No records found.
            </td>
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
import { onMounted, onBeforeUnmount, watch, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { usePOStore } from '@/stores/inventory/transaction/poStore'
import { showApiError } from '@/utils/errorHandler'
import { useSupplierStore } from '@/stores/inventory/setup/supplierStore'
import { Plus, View, Edit, Delete, Printer, Document } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const store = usePOStore()
const supplierStore = useSupplierStore()
const { pos, pagination } = storeToRefs(store)
const { suppliers } = storeToRefs(supplierStore)
const router = useRouter()
const route = useRoute()
const pdfLoading = ref(null)
const isListPdfLoading = ref(false)
let liveSearchTimer = null
let suppressFilterWatcher = false

onMounted(async () => {
  suppressFilterWatcher = true
  store.resetFilters()
  pagination.value.current_page = 1
  window.addEventListener('purchase-order-list:reset-filters', resetFilters)
  try {
    await Promise.allSettled([
      supplierStore.fetchSuppliers(1),
      store.fetchPOs(1),
    ])
  } finally {
    suppressFilterWatcher = false
  }
})

onBeforeUnmount(() => {
  clearTimeout(liveSearchTimer)
  window.removeEventListener('purchase-order-list:reset-filters', resetFilters)
})

watch(
  () => ({ ...store.filters }),
  () => {
    if (suppressFilterWatcher) return
    clearTimeout(liveSearchTimer)
    liveSearchTimer = setTimeout(() => {
      store.fetchPOs(1)
    }, 350)
  },
  { deep: true }
)

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this purchase order?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deletePO(id)
    ElMessage.success('Purchase order deleted successfully!')
    store.fetchPOs(pagination.value?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      showApiError(error, 'Delete failed')
    }
  }
}

const getStatusText = (status) => {
  if (status === 0 || status === '0' || status === 'Open') return 'Open'
  if (status === 1 || status === '1' || status === 'Partial') return 'Partial'
  if (status === 2 || status === '2' || status === 'Closed') return 'Closed'
  return String(status ?? 'N/A')
}

const getStatusClass = (status) => {
  if (status === 0 || status === '0' || status === 'Open') return 'bg-blue-100 text-blue-700 border border-blue-200'
  if (status === 1 || status === '1' || status === 'Partial') return 'bg-orange-100 text-orange-600 border border-orange-200'
  if (status === 2 || status === '2' || status === 'Closed') return 'bg-slate-100 text-slate-700 border border-slate-200'
  return 'bg-blue-50 text-blue-600'
}

const handlePageChange = (page) => store.fetchPOs(page)
const handlePageSizeChange = (size) => {
  pagination.value.per_page = size
  handlePageChange(1)
}

const resetFilters = () => {
  clearTimeout(liveSearchTimer)
  suppressFilterWatcher = true
  store.resetFilters()
  pagination.value.current_page = 1
  store.fetchPOs(1)
    .finally(() => {
      suppressFilterWatcher = false
    })
}

watch(
  () => route.fullPath,
  () => {
    if (route.path === '/purchase-order-lists') {
      resetFilters()
    }
  }
)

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

const formatDate = (value) => {
  if (!value) return 'N/A'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString()
}

const getShortRemarks = (text) => {
  if (!text) return 'N/A'
  return text.length > 100 ? `${text.slice(0, 100)}...` : text
}

const stripHtml = (value) => {
  if (!value) return ''
  const element = document.createElement('div')
  element.innerHTML = String(value).replace(/<br\s*\/?>/gi, '\n').replace(/<\/p\s*>/gi, '\n')
  return (element.textContent || element.innerText || '').trim()
}

const getRowId = (row = {}) => row.id || row.poId || row.po_id || row.purchaseOrderId || null
const getRefNo = (row = {}) => row.refNo || row.ref_no || row.poNo || row.po_no || 'N/A'
const getSupplierName = (row = {}) => row.supplierName || row.supplier_name || row.supplier?.name || 'N/A'
const getOrderDate = (row = {}) => row.orderDate || row.order_date || row.date || ''
const getDeliveryDate = (row = {}) => row.deliveryDate || row.delivery_date || ''
const getStatusValue = (row = {}) => row.status ?? row.poStatus ?? row.po_status ?? null
const isCancelledValue = (value) => {
  const normalized = String(value ?? '').trim().toLowerCase()
  return value === true || value === 1 || ['1', 'true', 'yes', 'y', 'cancelled', 'canceled'].includes(normalized)
}
const isCancelled = (row = {}) => {
  const cancelValue = row.isCancelled ?? row.IsCancelled ?? row.is_cancelled ?? row.isCancel ?? row.IsCancel ?? row.cancelled ?? row.Cancelled ?? row.cancel ?? row.Cancel
  const statusValue = row.statusTitle ?? row.StatusTitle ?? row.poStatusTitle ?? row.PoStatusTitle ?? getStatusValue(row)
  return isCancelledValue(cancelValue) || isCancelledValue(statusValue) || statusValue === 3 || statusValue === '3'
}
const getCancelledText = (row = {}) => isCancelled(row) ? 'Yes' : 'No'
const getCancelledClass = (row = {}) => isCancelled(row)
  ? 'bg-red-50 text-red-600 border border-red-100'
  : 'bg-gray-100 text-gray-600 border border-gray-200'
const isStatusZero = (row = {}) => {
  const status = getStatusValue(row)
  return status === 0 || status === '0' || status === 'Open'
}
const getApprovalValue = (row = {}) => {
  if (row.isApproved != null) return row.isApproved
  if (row.IsApproved != null) return row.IsApproved
  if (row.is_approved != null) return row.is_approved
  if (row.approved != null) return row.approved
  if (row.Approved != null) return row.Approved
  if (row.approvalStatus != null) return row.approvalStatus
  if (row.ApprovalStatus != null) return row.ApprovalStatus
  if (row.approval_status != null) return row.approval_status
  return null
}
const isApproved = (row = {}) => {
  const status = getApprovalValue(row)
  return status === 1 || status === '1' || status === true || status === 'true' || status === 'Approved'
}
const getApprovalText = (status) => {
  const text = String(status ?? '').toLowerCase()
  if (status === 0 || status === '0' || status === false || status === 'false' || text.includes('pending')) return 'Pending'
  if (status === 1 || status === '1' || status === true || status === 'true' || (text.includes('approved') && !text.includes('partial'))) return 'Fully Approved'
  if (status === 2 || status === '2' || text.includes('partial')) return 'Partially Approved'
  if (text.includes('reject')) return 'Rejected'
  return 'N/A'
}
const getApprovalClass = (status) => {
  const text = String(status ?? '').toLowerCase()
  if (status === 0 || status === '0' || status === false || status === 'false' || text.includes('pending')) return 'bg-orange-100 text-orange-600 border border-orange-200'
  if (status === 1 || status === '1' || status === true || status === 'true' || (text.includes('approved') && !text.includes('partial'))) return 'bg-green-100 text-green-700 border border-green-200'
  if (status === 2 || status === '2' || text.includes('partial')) return 'bg-blue-100 text-blue-700 border border-blue-200'
  if (text.includes('reject')) return 'bg-red-50 text-red-500 border border-red-100'
  return 'bg-gray-100 text-gray-500 border border-gray-200'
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
const getTotalPrice = (row = {}) => row.totalPrice ?? row.total_price ?? row.totalAmount ?? row.total_amount ?? 0
const getRemarks = (row = {}) => stripHtml(row.remarks || row.remark) || 'N/A'

const handlePrint = async (id, refNo) => {
  try {
    pdfLoading.value = id
    const blob = await store.downloadPOPdf(id)
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
    ElMessage.success('Purchase Order PDF opened successfully!')
  } catch (error) {
    ElMessage.error('Failed to open Purchase Order PDF')
  } finally {
    pdfLoading.value = null
  }
}

const handleDownloadListPdf = async () => {
  try {
    isListPdfLoading.value = true
    const blob = await store.downloadPOListPdf()
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
    ElMessage.success('Purchase Orders List PDF opened successfully!')
  } catch (error) {
    ElMessage.error('Failed to open Purchase Orders List PDF')
  } finally {
    isListPdfLoading.value = false
  }
}
</script>

<style scoped>
.pr-list {
  background-color: #f9fafb;
  min-height: 100vh;
}

.th {
  border: 1px solid #1e40af;
  padding: 0.2rem 0.5rem;
  text-align: left;
  white-space: nowrap;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
}

.td {
  padding: 0.2rem 0.5rem;
  white-space: nowrap;
}

.status-badge {
  padding: 0.125rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 10px;
  text-transform: uppercase;
  font-weight: 900;
}

.po-filter-form :deep(.el-form-item) {
  margin-right: 4px;
}

.po-filter-form :deep(.el-form-item__label) {
  padding-right: 4px;
  font-size: 11px;
  font-weight: 600;
  line-height: 24px;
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
