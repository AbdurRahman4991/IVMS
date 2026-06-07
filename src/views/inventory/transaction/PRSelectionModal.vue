<template>
  <el-dialog
    v-model="visible"
    title="Select Approved Purchase Requisitions"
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
          <el-form-item label="WH" class="!mb-1">
            <el-select v-model="store.modalFilters.WarehouseId" clearable filterable placeholder="Select" class="!w-36" @change="handleSearch">
              <el-option v-for="w in warehouseStore.warehouses" :key="w.id" :label="w.name" :value="w.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="Supplier" class="!mb-1">
            <el-select v-model="store.modalFilters.SupplierId" clearable filterable placeholder="Select" class="!w-40" @change="handleSearch">
              <el-option v-for="s in supplierStore.suppliers" :key="s.id" :label="s.name" :value="s.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="Approval" class="!mb-1">
            <el-select v-model="store.modalFilters.ApprovalStatus" clearable placeholder="All" class="!w-32" @change="handleSearch">
              <el-option label="Pending" :value="0" />
              <el-option label="Approved" :value="1" />
              <el-option label="Rejected" :value="2" />
            </el-select>
          </el-form-item>
          <el-form-item label="Search" class="!mb-1">
            <el-input v-model="store.modalFilters.SearchTerm" placeholder="Ref No / Subject" class="!w-44" @input="handleSearch" clearable />
          </el-form-item>
          <el-form-item class="!mb-1">
            <el-button size="small" class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-4" @click="resetFilters">Reset</el-button>
          </el-form-item>
        </el-form>
      </div>
<!-- {{store.modalPRs  }} -->
      <!-- Table Section -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="max-h-[50vh] overflow-y-auto overflow-x-auto modal-table-container custom-scrollbar">
          <table class="min-w-full border-collapse">
            <thead>
              <tr class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] font-bold sticky top-0 z-20">
                <th class="th w-[50px] text-center border-none">
                  <el-checkbox v-model="isAllSelected" :indeterminate="isIndeterminate" @change="handleSelectAll" />
                </th>
                <th class="th cursor-pointer hover:opacity-80 transition-colors" @click="handleSort('transactionNo')">
                  PR NUMBER
                  <el-icon v-if="store.modalFilters.SortColumn === 'transactionNo'"><CaretTop v-if="store.modalFilters.SortDirection === 'asc'" /><CaretBottom v-else /></el-icon>
                </th>
                <th class="th cursor-pointer hover:opacity-80 transition-colors" @click="handleSort('transactionDate')">
                  DATE
                  <el-icon v-if="store.modalFilters.SortColumn === 'transactionDate'"><CaretTop v-if="store.modalFilters.SortDirection === 'asc'" /><CaretBottom v-else /></el-icon>
                </th>
                <th class="th cursor-pointer hover:opacity-80 transition-colors" @click="handleSort('departmentName')">
                  DEPARTMENT
                  <el-icon v-if="store.modalFilters.SortColumn === 'departmentName'"><CaretTop v-if="store.modalFilters.SortDirection === 'asc'" /><CaretBottom v-else /></el-icon>
                </th>
                <th class="th">SUPPLIER</th>
                <th class="th">originator</th>
                <th class="th w-[100px] text-center">Ref No</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in store.modalPRs"
                :key="row.id"
                class="hover:bg-blue-50/50 transition-all group cursor-pointer"
                @click="handleRowClick(row)"
              >
                <td class="td text-center border-none">
                  <el-checkbox v-model="selectedIds" :label="row.id" @click.stop @change="handleRowSelect(row)">{{ '' }}</el-checkbox>
                </td>
                <td class="td font-bold text-blue-700">{{ row.transNo }}</td>
                <td class="td font-bold text-gray-600">{{ formatDate(row.date) }}</td>
                <td class="td font-bold text-slate-800 uppercase tracking-tight">{{ row.departmentName || 'N/A' }}</td>
                <td class="td font-bold text-slate-700 uppercase tracking-tight">{{ row.partyName || 'N/A' }}</td>
                <td class="td text-slate-500 italic text-[10px]">{{ row.originator || '---' }}</td>
                <td class="td text-center">
                  <span v-if="row.refType" class="inline-block px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs font-mono tracking-wide">{{ row.refType }}</span>
                  <span v-else class="text-gray-400 italic">N/A</span>
                </td>
              </tr>
              <tr v-if="!store.modalPRs.length && !store.loading">
                <td colspan="7" class="td text-center text-gray-400 py-12 italic">No approved requisitions found.</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Pagination Section (Matching PR List Style) -->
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
          <el-button type="primary" :disabled="!selectedIds.length" @click="handleSubmit" :loading="processing">Submit Selection</el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { usePRStore } from '@/stores/inventory/transaction/prStore'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { useWarehouseStore } from '@/stores/inventory/setup/warehouseStore'
import { useSupplierStore } from '@/stores/inventory/setup/supplierStore'
import { CaretTop, CaretBottom } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  modelValue: Boolean
})
const emit = defineEmits(['update:modelValue', 'selected'])

const store = usePRStore()
const departmentStore = useDepartmentStore()
const warehouseStore = useWarehouseStore()
const supplierStore = useSupplierStore()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const selectedPrIds = ref([])
const selectedIds = selectedPrIds
const selectedPRs = ref([])
const processing = ref(false)

const isAllSelected = computed({
  get: () => {
    if (!store.modalPRs.length) return false
    return store.modalPRs.every(row => selectedIds.value.includes(row.id))
  },
  set: (val) => handleSelectAll(val)
})

const isIndeterminate = computed(() => {
  const pageIds = store.modalPRs.map(row => row.id)
  const selectedOnPage = pageIds.filter(id => selectedIds.value.includes(id))
  return selectedOnPage.length > 0 && selectedOnPage.length < pageIds.length
})

const onOpen = async () => {
  resetFilters()
  selectedIds.value = []
  selectedPRs.value = []
  
  if (!departmentStore.departments.length) departmentStore.fetchDepartments(1)
  if (!warehouseStore.warehouses.length) await warehouseStore.fetchWarehouses(1)
  if (!supplierStore.suppliers.length) supplierStore.fetchSuppliers(1)
}

const handleSearch = () => {
  store.fetchApprovalPRs(1)
}

const resetFilters = () => {
  store.modalFilters = {
    TransactionType: null,
    RefId: null,
    RefNo: '',
    FromDate: '',
    ToDate: '',
    StatusId: null,
    ApprovalStatus: null,
    DepartmentId: null,
    SupplierId: null,
    WarehouseId: null,
    RequestedBy: null,
    SearchTerm: '',
    SortColumn: '',
    SortDirection: '',
  }
  handleSearch()
}

const handlePageChange = (val) => {
  store.fetchApprovalPRs(val)
}

const handlePageSizeChange = (size) => {
  store.modalPagination.per_page = size
  handlePageChange(1)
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

const toggleSelection = (id) => {
  if (selectedPrIds.value.includes(id)) {
    selectedPrIds.value = selectedPrIds.value.filter(x => x !== id)
  } else {
    selectedPrIds.value.push(id)
  }
}

const handleSelectAll = (val) => {
  const pageIds = store.modalPRs.map(r => r.id)
  if (val) {
    // Add only missing IDs from current page
    pageIds.forEach(id => {
      if (!selectedIds.value.includes(id)) {
        selectedIds.value.push(id)
        const row = store.modalPRs.find(r => r.id === id)
        if (row) selectedPRs.value.push(row)
      }
    })
  } else {
    // Remove only IDs from current page
    selectedIds.value = selectedIds.value.filter(id => !pageIds.includes(id))
    selectedPRs.value = selectedPRs.value.filter(p => !pageIds.includes(p.id))
  }
}

const handleRowSelect = (row) => {
  const isSelected = selectedIds.value.includes(row.id)
  if (isSelected) {
    if (!selectedPRs.value.some(p => p.id === row.id)) {
      selectedPRs.value.push(row)
    }
  } else {
    selectedPRs.value = selectedPRs.value.filter(p => p.id !== row.id)
  }
}

const handleRowClick = (row) => {
  toggleSelection(row.id)
  handleRowSelect(row)
}

const handleSubmit = async () => {
  if (!selectedPrIds.value.length) {
    ElMessage.warning('Please select at least one PR')
    return
  }

  processing.value = true
  try {
    const allItems = await store.fetchApprovalPRItems(selectedPrIds.value)
    emit('selected', allItems)
    visible.value = false
  } catch (err) {
    ElMessage.error('Failed to fetch items for selected requisitions')
  } finally {
    processing.value = false
  }
}

const formatDate = (val) => {
  if (!val) return 'N/A'
  return new Date(val).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

const getStatusClass = (status) => {
  if (status === 'Approved') return 'bg-green-100 text-green-700 border-green-200'
  return 'bg-blue-100 text-blue-700 border-blue-200'
}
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
  font-size: 12px;
  font-weight: 600;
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
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}
:deep(.el-dialog__title) {
  font-weight: 800 !important;
  text-transform: uppercase;
  font-size: 14px;
  color: #1e293b;
}
:deep(.el-dialog__body) {
  padding: 15px !important;
  background: #f1f5f9;
}
:deep(.el-dialog__footer) {
  padding: 10px 15px !important;
  border-top: 1px solid #e2e8f0;
  background: #f8fafc;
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
