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
            <el-date-picker v-model="store.modalFilters.FromDate" type="date" placeholder="From" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" class="!w-32" @change="handleSearch" />
          </el-form-item>
          <el-form-item label="To" class="!mb-1">
            <el-date-picker v-model="store.modalFilters.ToDate" type="date" placeholder="To" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" class="!w-32" @change="handleSearch" />
          </el-form-item>
          <el-form-item label="Dept" class="!mb-1">
            <el-select v-model="store.modalFilters.DepartmentId" clearable filterable placeholder="Select" class="!w-40" @change="handleSearch">
              <el-option v-for="d in departmentStore.departments" :key="d.id" :label="d.name" :value="d.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="Search" class="!mb-1">
            <el-input v-model="store.modalFilters.SearchTerm" placeholder="Ref No / Remarks" class="!w-48" @input="handleSearch" clearable />
          </el-form-item>
          <el-form-item class="!mb-1">
            <el-button size="small" class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-4" @click="resetFilters">Reset</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- Table Section -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="max-h-[50vh] overflow-y-auto custom-scrollbar">
          <table class="min-w-full border-collapse">
            <thead>
              <tr class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] font-bold sticky top-0 z-20">
                <th class="th w-[50px] text-center border-none">
                  <el-checkbox v-model="isAllSelected" :indeterminate="isIndeterminate" @change="handleSelectAll" />
                </th>
                <th class="th border-none">REF NUMBER</th>
                <th class="th border-none">REQ DATE</th>
                <th class="th border-none text-left">DEPARTMENT / COST CENTER</th>
                <th class="th border-none text-left">REQUISITOR</th>
                <th class="th w-[100px] text-center border-none">STATUS</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in store.modalSRs" :key="row.id" class="hover:bg-indigo-50/50 transition-all border-b border-gray-50 last:border-none group">
                <td class="td text-center border-none">
                  <el-checkbox v-model="selectedIds" :label="row.id" @change="handleRowSelect(row)">{{ '' }}</el-checkbox>
                </td>
                <td class="td border-none font-black text-indigo-700 tracking-tight uppercase">{{ row.refNo || row.srNo }}</td>
                <td class="td border-none font-bold text-gray-600 tracking-tighter uppercase">{{ formatDate(row.requisitionDate) }}</td>
                <td class="td border-none">
                    <div class="flex flex-col">
                        <span class="font-black text-slate-800 uppercase tracking-tight leading-none">{{ row.departmentName }}</span>
                        <span class="text-[9px] text-gray-400 font-bold tracking-widest uppercase mt-1">{{ row.costCenterName || '---' }}</span>
                    </div>
                </td>
                <td class="td border-none font-black text-slate-600 uppercase tracking-tighter">{{ row.requisitorName || 'N/A' }}</td>
                <td class="td border-none text-center">
                  <span :class="getStatusClass(row.approvalStatus)" class="status-pill">{{ row.approvalStatus }}</span>
                </td>
              </tr>
              <tr v-if="!store.modalSRs.length && !store.loading">
                <td colspan="6" class="td text-center py-24 text-gray-400 italic font-black uppercase tracking-[0.3em] bg-gray-50/50">
                  No approved store requisitions found.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Pagination -->
        <div class="p-4 border-t border-gray-100 flex justify-between items-center bg-gray-50">
          <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Showing {{ store.modalSRs.length }} of {{ store.modalPagination.total }} Results</span>
          <el-pagination
            v-model:current-page="store.modalPagination.current_page"
            :page-size="store.modalPagination.per_page"
            layout="prev, pager, next"
            :total="store.modalPagination.total"
            @current-change="handlePageChange"
            small
          />
        </div>
      </div>
    </div>
    
    <template #footer>
      <div class="flex justify-between items-center w-full">
        <span class="text-xs font-black text-indigo-700 uppercase tracking-widest">Selected: {{ selectedIds.length }} Requisitions</span>
        <div class="flex gap-2">
          <el-button @click="visible = false" class="!rounded-xl font-bold uppercase tracking-widest text-[10px]">Cancel</el-button>
          <el-button type="primary" :disabled="!selectedIds.length" @click="handleSubmit" :loading="processing" class="!rounded-xl font-black uppercase tracking-widest text-[10px] !bg-indigo-600 !border-none shadow-lg shadow-indigo-100">
             Process Selection
          </el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useIRStore } from '@/stores/inventory/transaction/irStore'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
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
const processing = ref(false)

const isAllSelected = ref(false)
const isIndeterminate = computed(() => {
  return selectedIds.value.length > 0 && selectedIds.value.length < store.modalSRs.length
})

const onOpen = () => {
  selectedIds.value = []
  handleSearch()
  if (!departmentStore.departments.length) departmentStore.fetchDepartments(1)
}

const handleSearch = () => {
  store.fetchApprovalSRs(1)
}

const resetFilters = () => {
  store.modalFilters = {
    FromDate: '',
    ToDate: '',
    DepartmentId: null,
    SearchTerm: '',
    ApprovalStatus: 'Approved'
  }
  handleSearch()
}

const handlePageChange = (val) => {
  store.fetchApprovalSRs(val)
}

const handleSelectAll = (val) => {
  if (val) {
    selectedIds.value = store.modalSRs.map(r => r.id)
  } else {
    selectedIds.value = []
  }
}

const handleRowSelect = (row) => {
  // Logic handled by el-checkbox v-model="selectedIds"
}

const handleSubmit = async () => {
  processing.value = true
  try {
    const allItems = []
    for (const id of selectedIds.value) {
      const items = await store.fetchApprovalSRItems(id)
      allItems.push(...items)
    }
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
  return dayjs(val).format('DD-MMM-YYYY')
}

const getStatusClass = (status) => {
  if (status === 'Approved' || status === 'Verified') return 'bg-emerald-100 text-emerald-700 border-emerald-200'
  return 'bg-indigo-100 text-indigo-700 border-indigo-200'
}
</script>

<style scoped>
.th { 
  border: 1px solid #ccc; padding: 6px 8px; text-align: left; 
  background-color: var(--table-header-bg); color: var(--table-header-color); 
  font-weight: 800; text-transform: uppercase;
  font-size: 11px;
  position: sticky; top: 0; z-index: 20;
}
.td { 
  border: 1px solid #eee; padding: 6px 8px; 
  background-color: var(--table-body-bg); color: var(--table-body-color);
  font-size: 11px;
  vertical-align: middle;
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
</style>
