<template>
  <el-dialog
    v-model="visible"
    title="Select Approved Store Requisitions"
    width="90%"
    top="5vh"
    class="premium-modal"
    :close-on-click-modal="false"
    @open="onOpen"
  >
    <div class="modal-content-wrapper">
      <!-- Filter Toolbar (Matching PO List Style) -->
      <div class="bg-white px-3 py-2 border border-gray-200 rounded shadow-sm mb-4">
        <el-form :inline="true" :model="store.modalFilters" size="small" class="po-filter-form">
          <el-form-item label="From" class="!mb-1">
            <el-date-picker v-model="store.modalFilters.FromDate" type="date" placeholder="From" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" class="!w-44" @change="handleSearch" />
          </el-form-item>
          <el-form-item label="To" class="!mb-1">
            <el-date-picker v-model="store.modalFilters.ToDate" type="date" placeholder="To" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" class="!w-44" @change="handleSearch" />
          </el-form-item>
          <el-form-item label="Dept" class="!mb-1">
            <el-select v-model="store.modalFilters.DepartmentId" clearable filterable placeholder="Select" class="!w-36" @change="handleSearch">
              <el-option v-for="d in departmentStore.departments" :key="d.id" :label="d.name" :value="d.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="Search" class="!mb-1">
            <el-input v-model="store.modalFilters.SearchTerm" placeholder="Ref No / Remarks" class="!w-44" @input="handleSearchInput" clearable />
          </el-form-item>
          <el-form-item class="!mb-1">
            <el-button size="small" class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-4" @click="resetFilters">Reset</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- Table Section -->
      <div v-loading="store.loading" class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="max-h-[50vh] overflow-y-auto overflow-x-auto modal-table-container custom-scrollbar">
          <table class="min-w-full border-collapse">
            <thead>
              <tr class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] font-bold sticky top-0 z-20">
                <th class="th w-[50px] text-center border-none">
                  <el-checkbox v-model="isAllSelected" :indeterminate="isIndeterminate" @change="handleSelectAll" />
                </th>
                <th class="th cursor-pointer hover:opacity-80 transition-colors" @click="handleSort('refNo')">
                  SR NUMBER
                  <el-icon v-if="store.modalFilters.SortColumn === 'refNo'"><CaretTop v-if="store.modalFilters.SortDirection === 'asc'" /><CaretBottom v-else /></el-icon>
                </th>
                <th class="th cursor-pointer hover:opacity-80 transition-colors" @click="handleSort('requisitionDate')">
                  DATE
                  <el-icon v-if="store.modalFilters.SortColumn === 'requisitionDate'"><CaretTop v-if="store.modalFilters.SortDirection === 'asc'" /><CaretBottom v-else /></el-icon>
                </th>
                <th class="th cursor-pointer hover:opacity-80 transition-colors" @click="handleSort('departmentName')">
                  DEPARTMENT
                  <el-icon v-if="store.modalFilters.SortColumn === 'departmentName'"><CaretTop v-if="store.modalFilters.SortDirection === 'asc'" /><CaretBottom v-else /></el-icon>
                </th>
                <th class="th">COST CENTER</th>
                <th class="th">REQUISITOR</th>
                <th class="th w-[90px] text-right">STOCK</th>
                <th class="th w-[100px] text-center">STATUS</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in store.modalSRs"
                :key="getSrId(row)"
                class="hover:bg-blue-50/50 transition-all group cursor-pointer"
                @click="handleRowClick(row)"
              >
                <td class="td text-center border-none">
                  <el-checkbox v-model="selectedIds" :value="getSrId(row)" @click.stop @change="handleRowSelect(row)">{{ '' }}</el-checkbox>
                </td>
                <td class="td font-bold text-blue-700">{{ row.refNo || row.RefNo || row.srNo || row.SrNo || row.transNo }}</td>
                <td class="td font-bold text-gray-600">{{ formatDate(row.requisitionDate || row.RequisitionDate || row.date || row.Date) }}</td>
                <td class="td font-bold text-slate-800 uppercase tracking-tight">{{ row.departmentName || row.DepartmentName || 'N/A' }}</td>
                <td class="td font-bold text-slate-700 uppercase tracking-tight">{{ row.costCenterName || row.CostCenterName || '---' }}</td>
                <td class="td text-slate-500 italic text-[10px]">{{ row.requisitorName || row.RequisitorName || row.originator || '---' }}</td>
                <td class="td text-right font-bold" :class="getStockClass(row.currentStock ?? row.CurrentStock ?? 0)">
                  {{ formatQty(row.currentStock ?? row.CurrentStock ?? 0) }}
                </td>
                <td class="td text-center">
                  <span :class="getStatusClass(row.approvalStatus || row.ApprovalStatus)" class="status-pill">{{ row.approvalStatus || row.ApprovalStatus || 'Approved' }}</span>
                </td>
              </tr>
              <tr v-if="!store.modalSRs.length && !store.loading">
                <td colspan="8" class="td text-center text-gray-400 py-12 italic">
                  No approved store requisitions found.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Pagination Section (Matching List Style) -->
        <div v-if="(store.modalPagination?.total ?? 0) > 0" class="p-3 border-t border-gray-200 bg-gray-50 flex justify-end">
          <el-pagination
            v-model:current-page="store.modalPagination.current_page"
            :page-size="store.modalPagination.per_page"
            :page-sizes="[10, 25, 50, 100]"
            layout="total, sizes, prev, pager, next"
            :total="store.modalPagination.total"
            @size-change="handlePageSizeChange"
            @current-change="handlePageChange"
            background
            size="small"
          />
        </div>
      </div>
    </div>
    
    <template #footer>
      <div class="flex justify-between items-center w-full modal-footer-content">
        <span class="text-xs font-bold text-blue-700">Selected: {{ selectedIds.length }} Requisitions</span>
        <div class="flex gap-2">
          <el-button @click="visible = false">Cancel</el-button>
          <el-button type="primary" :disabled="!selectedIds.length" @click="handleSubmit" :loading="processing">
             Submit Selection
          </el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useIRStore } from '@/stores/inventory/transaction/irStore'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { CaretTop, CaretBottom } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'

const props = defineProps({
  modelValue: Boolean
})
const emit = defineEmits(['update:modelValue', 'selected'])

const store = useIRStore()
const departmentStore = useDepartmentStore()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const selectedIds = ref([])
const selectedSRs = ref([])
const processing = ref(false)
let searchTimer = null

const getSrId = (row = {}) => row.id
  ?? row.Id
  ?? row.srId
  ?? row.SrId
  ?? row.invStoreRequisitionId
  ?? row.InvStoreRequisitionId
  ?? row.storeRequisitionId
  ?? row.StoreRequisitionId

const isAllSelected = computed({
  get: () => {
    if (!store.modalSRs.length) return false
    return store.modalSRs.every(row => selectedIds.value.includes(getSrId(row)))
  },
  set: (val) => handleSelectAll(val)
})

const isIndeterminate = computed(() => {
  const pageIds = store.modalSRs.map(row => getSrId(row)).filter(Boolean)
  const selectedOnPage = pageIds.filter(id => selectedIds.value.includes(id))
  return selectedOnPage.length > 0 && selectedOnPage.length < pageIds.length
})

const onOpen = () => {
  selectedIds.value = []
  selectedSRs.value = []
  if (!departmentStore.departments.length) departmentStore.fetchDepartments(1)
  if (!store.modalSRs.length) {
    resetFilters()
    return
  }
  store.fetchApprovalSRs(store.modalPagination.current_page || 1)
}

const handleSearch = () => {
  store.fetchApprovalSRs(1)
}

const handleSearchInput = () => {
  clearTimeout(searchTimer)
  const searchTerm = store.modalFilters.SearchTerm?.trim() || ''
  if (searchTerm && searchTerm.length < 3) return
  searchTimer = setTimeout(handleSearch, 300)
}

onBeforeUnmount(() => clearTimeout(searchTimer))

const resetFilters = () => {
  store.modalFilters = {
    FromDate: '',
    ToDate: '',
    DepartmentId: null,
    SearchTerm: '',
    ApprovalStatus: 'Approved',
    SortColumn: '',
    SortDirection: '',
  }
  handleSearch()
}

const handlePageChange = (val) => {
  store.fetchApprovalSRs(val)
}

const handlePageSizeChange = (size) => {
  store.modalPagination.per_page = size
  handlePageChange(1)
}

const handleSelectAll = (val) => {
  const pageIds = store.modalSRs.map(r => getSrId(r)).filter(Boolean)
  if (val) {
    // Add only missing IDs from current page
    pageIds.forEach(id => {
      if (!selectedIds.value.includes(id)) {
        selectedIds.value.push(id)
        const row = store.modalSRs.find(r => getSrId(r) === id)
        if (row && !selectedSRs.value.some(sr => getSrId(sr) === id)) selectedSRs.value.push(row)
      }
    })
  } else {
    // Remove only IDs from current page
    selectedIds.value = selectedIds.value.filter(id => !pageIds.includes(id))
    selectedSRs.value = selectedSRs.value.filter(sr => !pageIds.includes(getSrId(sr)))
  }
}

const handleRowSelect = (row) => {
  const id = getSrId(row)
  const isSelected = selectedIds.value.includes(id)
  if (isSelected) {
    if (!selectedSRs.value.some(sr => getSrId(sr) === id)) selectedSRs.value.push(row)
  } else {
    selectedSRs.value = selectedSRs.value.filter(sr => getSrId(sr) !== id)
  }
}

const toggleSelection = (id) => {
  if (selectedIds.value.includes(id)) {
    selectedIds.value = selectedIds.value.filter(x => x !== id)
  } else {
    selectedIds.value.push(id)
  }
}

const handleRowClick = (row) => {
  toggleSelection(getSrId(row))
  handleRowSelect(row)
}

const handleSort = (column) => {
  if (store.modalFilters.SortColumn === column) {
    store.modalFilters.SortDirection = store.modalFilters.SortDirection === 'asc' ? 'desc' : 'asc'
  } else {
    store.modalFilters.SortColumn = column
    store.modalFilters.SortDirection = 'asc'
  }
  handleSearch()
}

const handleSubmit = async () => {
  if (!selectedIds.value.length) {
    ElMessage.warning('Please select at least one SR')
    return
  }

  processing.value = true
  try {
    const items = await store.fetchApprovalSRItems(selectedIds.value)
    emit('selected', items)
    visible.value = false
  } catch (err) {
    ElMessage.error('Failed to fetch items for selected requisitions')
  } finally {
    processing.value = false
  }
}

const formatDate = (val) => {
  if (!val) return 'N/A'
  return dayjs(val).format('DD-MMM-YYYY')
}

const formatQty = (val) => Number(val || 0).toLocaleString(undefined, {
  minimumFractionDigits: 0,
  maximumFractionDigits: 4,
})

const getStatusClass = (status) => {
  if (status === 'Approved' || status === 'Verified' || Number(status) === 1) return 'bg-green-100 text-green-700 border-green-200'
  return 'bg-blue-100 text-blue-700 border-blue-200'
}

const getStockClass = (stock) => Number(stock || 0) <= 0 ? 'text-red-600' : 'text-slate-700'
</script>

<style scoped>
.th { 
  border: 1px solid #ccc; padding: 4px 6px; text-align: left; 
  background-color: var(--table-header-bg); color: var(--table-header-color); 
  font-weight: 800; text-transform: uppercase;
  font-size: 11px;
  position: sticky; top: 0; z-index: 20;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  line-height: 1.1;
}
.td { 
  border: 1px solid #eee; padding: 3px 6px; 
  background-color: var(--table-body-bg); color: var(--table-body-color);
  font-size: 11px;
  vertical-align: middle;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  line-height: 1.3;
}
.status-pill {
  display: inline-flex;
  padding-left: 0.75rem;
  padding-right: 0.75rem;
  padding-top: 0.125rem;
  padding-bottom: 0.125rem;
  border-radius: 9999px;
  border-width: 1px;
  font-size: 9px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.po-filter-form :deep(.el-form-item) {
  margin-right: 8px;
}

.po-filter-form :deep(.el-form-item__label) {
  padding-right: 6px;
  font-size: 11px;
  font-weight: 800;
  color: #334155;
  text-transform: uppercase;
}

:deep(.el-input__wrapper),
:deep(.el-select__wrapper) {
  box-shadow: none !important;
  border: 1px solid #cbd5e1 !important;
  border-radius: 0 !important;
  background-color: #fff !important;
}

:deep(.el-dialog) {
  border-radius: 4px !important;
  overflow: hidden;
  border: 1px solid #e2e8f0;
}
:deep(.el-dialog__header) {
  margin-right: 0 !important;
  padding: 10px 15px !important;
  background: #fff;
  border-bottom: 1px solid #f1f5f9;
}
:deep(.el-dialog__title) {
  font-weight: 800 !important;
  text-transform: uppercase;
  color: #1e293b;
  font-size: 14px;
}
:deep(.el-dialog__body) {
  padding: 15px !important;
  background: #f8fafc;
}
:deep(.el-dialog__footer) {
  padding: 10px 15px !important;
  border-top: 1px solid #f1f5f9;
  background: #fff;
}

@media (max-width: 768px) {
  :deep(.el-dialog) {
    width: 96% !important;
    margin-top: 2vh !important;
  }
  :deep(.el-dialog__body) {
    padding: 10px !important;
  }
  .po-filter-form :deep(.el-form-item) {
    margin-right: 0 !important;
    margin-bottom: 10px !important;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }
  .po-filter-form :deep(.el-form-item__label) {
    margin-bottom: 4px;
    padding-right: 0;
  }
  .po-filter-form :deep(.el-input),
  .po-filter-form :deep(.el-select),
  .po-filter-form :deep(.el-date-editor) {
    width: 100% !important;
  }
  
  .modal-footer-content {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start !important;
  }

  .modal-table-container {
    max-height: 40vh !important;
  }
}
</style>
