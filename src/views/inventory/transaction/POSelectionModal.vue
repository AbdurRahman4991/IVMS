<template>
  <el-dialog
    v-model="visible"
    title="Select Approved Purchase Orders"
    width="90%"
    :close-on-click-modal="false"
    class="po-selection-modal"
    @open="onOpen"
  >
    <div class="modal-content-wrapper">
      <!-- Filters -->
      <div class="bg-white p-3 rounded-xl shadow-sm border border-gray-100 mb-4 po-filter-form">
        <el-form :inline="true" size="small" class="flex flex-wrap items-center">
          <el-form-item label="PO No">
            <el-input v-model="store.modalFilters.PoNo" placeholder="PO No" clearable class="!w-32" />
          </el-form-item>
          <el-form-item label="From">
            <el-date-picker v-model="store.modalFilters.FromDate" type="date" placeholder="From" format="DD-MM-YYYY" value-format="YYYY-MM-DD" class="!w-32" />
          </el-form-item>
          <el-form-item label="To">
            <el-date-picker v-model="store.modalFilters.ToDate" type="date" placeholder="To" format="DD-MM-YYYY" value-format="YYYY-MM-DD" class="!w-32" />
          </el-form-item>
          <el-form-item label="Supplier">
            <el-select v-model="store.modalFilters.SupplierId" placeholder="Supplier" clearable filterable class="!w-44">
              <el-option v-for="s in supplierStore.suppliers" :key="s.id" :label="s.name" :value="s.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="Search">
            <el-input v-model="store.modalFilters.SearchTerm" placeholder="Search POs..." clearable class="!w-44" />
          </el-form-item>
        </el-form>
      </div>

      <!-- Table Section -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="max-h-[50vh] overflow-y-auto overflow-x-auto modal-table-container custom-scrollbar">
          <table class="min-w-full border-collapse">
            <thead>
              <tr class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] font-bold sticky top-0 z-20">
                <th class="th w-[50px] text-center border-none">
                  <el-checkbox v-model="isAllSelected" :indeterminate="isIndeterminate" @change="handleSelectAll" />
                </th>
                <th class="th cursor-pointer hover:opacity-80 transition-colors" @click="handleSort('refNo')">
                  PO NUMBER
                  <el-icon v-if="store.modalFilters.SortColumn === 'refNo'"><CaretTop v-if="store.modalFilters.SortDirection === 'asc'" /><CaretBottom v-else /></el-icon>
                </th>
                <th class="th cursor-pointer hover:opacity-80 transition-colors" @click="handleSort('orderDate')">
                  DATE
                  <el-icon v-if="store.modalFilters.SortColumn === 'orderDate'"><CaretTop v-if="store.modalFilters.SortDirection === 'asc'" /><CaretBottom v-else /></el-icon>
                </th>
                <th class="th">SUPPLIER</th>
                <th class="th text-right">TOTAL AMOUNT</th>
                <th class="th text-center">STATUS</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="store.loading" class="hover:bg-blue-50/30 transition-colors">
                <td colspan="6" class="td text-center py-10">
                   <el-icon class="animate-spin text-blue-500 text-2xl"><Loading /></el-icon>
                   <p class="text-xs text-gray-500 mt-2 font-bold uppercase tracking-widest">Fetching Orders...</p>
                </td>
              </tr>
              <tr v-else-if="store.modalPOs.length === 0" class="hover:bg-blue-50/30 transition-colors">
                <td colspan="6" class="td text-center py-10">
                   <p class="text-xs text-gray-400 font-bold uppercase tracking-widest italic">No approved orders found</p>
                </td>
              </tr>
              <tr v-for="po in store.modalPOs" :key="po.id" 
                  class="hover:bg-blue-50/50 transition-colors group"
                  :class="{'bg-blue-50/40': selectedIds.includes(po.id)}">
                <td class="td text-center">
                  <el-checkbox :model-value="selectedIds.includes(po.id)" @change="(val) => handleToggleSelection(po.id, val)" />
                </td>
                <td class="td font-bold text-blue-700 tracking-tight">{{ po.refNo }}</td>
                <td class="td text-slate-500">{{ formatDate(po.orderDate) }}</td>
                <td class="td font-medium text-slate-700">{{ po.supplierName }}</td>
                <td class="td text-right font-black text-slate-800">{{ formatCurrency(po.totalPrice) }}</td>
                <td class="td text-center">
                  <span class="status-pill bg-green-100 text-green-700 border-green-200">
                    {{ po.statusTitle || 'Approved' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="p-3 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
          <div class="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
            Showing {{ store.modalPOs.length }} of {{ store.modalPagination.total }} Results
          </div>
          <el-pagination
            v-model:current-page="store.modalPagination.current_page"
            v-model:page-size="store.modalPagination.per_page"
            :total="store.modalPagination.total"
            layout="prev, pager, next"
            size="small"
            background
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </div>
    
    <template #footer>
      <div class="flex justify-between items-center w-full modal-footer-content">
        <span class="text-xs font-bold text-blue-700 uppercase tracking-wider">Selected: {{ selectedIds.length }} Orders</span>
        <div class="flex gap-2">
          <el-button @click="visible = false">Cancel</el-button>
          <el-button type="primary" :disabled="!selectedIds.length" @click="handleSubmit" :loading="processing">Submit Selection</el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { usePOStore } from '../../../stores/inventory/transaction/poStore'
import { useSupplierStore } from '../../../stores/inventory/setup/supplierStore'
import { CaretTop, CaretBottom, Loading } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const props = defineProps({
  modelValue: Boolean
})
const emit = defineEmits(['update:modelValue', 'selected'])

const store = usePOStore()
const supplierStore = useSupplierStore()
const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const selectedIds = ref([])
const processing = ref(false)

const onOpen = async () => {
  store.resetFilters()
  selectedIds.value = []
  if (supplierStore.suppliers.length === 0) {
    await supplierStore.fetchSuppliers()
  }
  await store.fetchApprovalPOs(1)
}

const handlePageChange = (page) => {
  store.fetchApprovalPOs(page)
}

const handleSort = (column) => {
  if (store.modalFilters.SortColumn === column) {
    store.modalFilters.SortDirection = store.modalFilters.SortDirection === 'asc' ? 'desc' : 'asc'
  } else {
    store.modalFilters.SortColumn = column
    store.modalFilters.SortDirection = 'asc'
  }
  store.fetchApprovalPOs(1)
}

const handleToggleSelection = (id, val) => {
  if (val) {
    if (!selectedIds.value.includes(id)) {
      selectedIds.value.push(id)
    }
  } else {
    selectedIds.value = selectedIds.value.filter(item => item !== id)
  }
}

const isAllSelected = computed(() => {
  if (store.modalPOs.length === 0) return false
  return store.modalPOs.every(po => selectedIds.value.includes(po.id))
})

const isIndeterminate = computed(() => {
  const pageIds = store.modalPOs.map(po => po.id)
  const selectedInPage = pageIds.filter(id => selectedIds.value.includes(id))
  return selectedInPage.length > 0 && selectedInPage.length < pageIds.length
})

const handleSelectAll = (val) => {
  const pageIds = store.modalPOs.map(po => po.id)
  if (val) {
    pageIds.forEach(id => {
      if (!selectedIds.value.includes(id)) {
        selectedIds.value.push(id)
      }
    })
  } else {
    selectedIds.value = selectedIds.value.filter(id => !pageIds.includes(id))
  }
}

const handleSubmit = async () => {
  processing.value = true
  try {
    const allItems = []
    for (const id of selectedIds.value) {
      const items = await store.fetchApprovalPOItems(id)
      allItems.push(...items)
    }
    emit('selected', allItems)
    visible.value = false
  } finally {
    processing.value = false
  }
}

const formatDate = (date) => date ? dayjs(date).format('DD-MMM-YYYY') : ''
const formatCurrency = (val) => val ? new Intl.NumberFormat().format(val) : '0.00'

// Live search watch
watch(() => store.modalFilters, () => {
  store.fetchApprovalPOs(1)
}, { deep: true })

</script>

<style scoped>
.modal-content-wrapper {
  background: #f8fafc;
  padding: 5px;
}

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
