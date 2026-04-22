<template>
  <div class="approval-system h-screen flex flex-col bg-slate-50">
    <!-- Top Search & Filter Bar (Smart Dashboard Style) -->
    <div class="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-sm z-20">
      <div class="flex items-center gap-4">
        <h1 class="text-lg font-black text-slate-800 uppercase tracking-tighter italic">Approval Dashboard</h1>
        <div class="h-6 w-px bg-slate-200"></div>
        <div class="flex gap-2">
          <el-select v-model="filters.Type" size="small" class="!w-28" @change="onTypeChange">
            <el-option v-for="type in documentTypes" :key="type.value" :label="type.label" :value="type.value" />
          </el-select>
          <el-select
            v-if="showDepartmentFilter"
            v-model="filters.DepartmentId"
            placeholder="Department"
            clearable
            filterable
            size="small"
            class="!w-40"
          >
            <el-option
              v-for="department in departmentOptions"
              :key="department.id"
              :label="department.name"
              :value="department.id"
            />
          </el-select>
          <el-select
            v-if="showSupplierFilter"
            v-model="filters.SupplierId"
            placeholder="Supplier"
            clearable
            filterable
            size="small"
            class="!w-40"
          >
            <el-option
              v-for="supplier in supplierOptions"
              :key="supplier.id"
              :label="supplier.name"
              :value="supplier.id"
            />
          </el-select>
          <el-select
            v-if="showMrrFilter"
            v-model="filters.MRRId"
            placeholder="MRR"
            clearable
            filterable
            size="small"
            class="!w-36"
          >
            <el-option
              v-for="mrr in mrrOptions"
              :key="mrr.id"
              :label="mrr.label"
              :value="mrr.id"
            />
          </el-select>
          <el-select v-model="filters.WarehouseId" placeholder="Warehouse" clearable filterable size="small" class="!w-40">
            <el-option
              v-for="warehouse in warehouseOptions"
              :key="warehouse.id"
              :label="warehouse.name"
              :value="warehouse.id"
            />
          </el-select>
          <el-select v-model="filters.StatusId" placeholder="Status" clearable size="small" class="!w-32">
            <el-option v-for="status in statusOptions" :key="status.value" :label="status.label" :value="status.value" />
          </el-select>
          <el-select v-model="filters.ApprovalStatus" placeholder="Approval Status" clearable size="small" class="!w-40">
            <el-option v-for="status in approvalStatusOptions" :key="status.value" :label="status.label" :value="status.value" />
          </el-select>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="To"
            start-placeholder="Start"
            end-placeholder="End"
            size="small"
            class="!w-64"
          />
        </div>
      </div>
      <div class="flex items-center gap-3">
        <el-input v-model="filters.SearchTerm" placeholder="Search Trans. No or Supplier..." size="small" class="!w-64">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-tooltip content="Search Pending Documents" placement="top">
          <el-button size="small" class="!font-bold !bg-[var(--search-btn-bg)] !text-[var(--search-btn-color)] !border-none" @click="fetchDocs">Search</el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Main Content: Master-Detail Layout -->
    <div class="flex-1 flex overflow-hidden">
      <!-- Master: Pending List (Left Sidebar) -->
      <div class="w-80 border-r border-slate-200 bg-white flex flex-col shadow-inner">
        <div class="p-3 bg-slate-50 border-b border-slate-200">
          <div class="flex justify-between items-center">
            <span class="text-[10px] font-black text-slate-500 uppercase tracking-widest">Pending Documents: {{ pendingDocs.length }}</span>
            <el-tag size="small" type="warning" effect="dark" round class="!text-[9px] !font-bold">Needs Review</el-tag>
          </div>
          <div class="ref-filter-row mt-2 flex gap-2">
            <el-input v-model="filters.RefNo" placeholder="Ref No" size="small" class="ref-filter-input flex-1" />
            <el-select v-model="filters.PageSize" size="small" class="page-size-select !w-16" @change="fetchDocs">
              <el-option v-for="size in pageSizeOptions" :key="size" :label="`${size}`" :value="size" />
            </el-select>
          </div>
        </div>
        <div class="flex-1 overflow-auto p-2 space-y-2 custom-scroll">
          <div
            v-for="doc in pendingDocs"
            :key="doc.id"
            class="approval-card p-3 rounded-xl border transition-all cursor-pointer group"
            :class="selectedDoc?.id === doc.id ? 'active-card' : 'bg-white border-slate-100 hover:border-blue-400 hover:shadow-md'"
            @click="selectDoc(doc)"
          >
            <div class="flex justify-between items-start mb-1">
              <span class="text-xs font-black text-slate-800">{{ doc.trans_no }}</span>
              <span class="text-[9px] font-bold text-slate-400">{{ doc.date }}</span>
            </div>
            <p class="text-[10px] font-bold text-blue-600 truncate">{{ doc.supplier }}</p>
            <div class="mt-2 flex items-center justify-between">
              <span class="text-[9px] px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded font-bold">{{ doc.department }}</span>
              <el-icon class="text-slate-300 group-hover:text-blue-500 transform translate-x-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all"><ArrowRight /></el-icon>
            </div>
          </div>
          <div v-if="pendingDocs.length === 0" class="py-20 text-center opacity-30 italic text-sm">No pending items.</div>
        </div>
      </div>

      <!-- Detail: Selected Doc View (Main Content) -->
      <div class="flex-1 flex flex-col bg-slate-50 overflow-hidden relative">
        <div v-if="selectedDoc" class="flex-1 flex flex-col overflow-hidden">
          <!-- Detail Header -->
          <div class="p-6 bg-white border-b border-slate-200 shadow-sm">
             <div class="flex justify-between items-start">
                <div class="flex items-center gap-4">
                   <div class="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center border border-blue-100 text-blue-600 shadow-sm">
                      <el-icon class="text-2xl"><Document /></el-icon>
                   </div>
                   <div>
                      <div class="flex items-center gap-2">
                         <h2 class="text-2xl font-black text-slate-800 tracking-tighter uppercase italic">{{ selectedDoc.trans_no }}</h2>
                         <el-tag size="small" effect="plain" class="!bg-blue-50 !text-blue-600 !border-blue-200 font-bold">Pending Approval</el-tag>
                      </div>
                      <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Reference: {{ selectedDoc.remarks }} | Date: {{ selectedDoc.date }}</p>
                   </div>
                </div>
                <!-- Action Buttons -->
                <div v-can:edit="currentResource" class="flex gap-2">
                   <el-tooltip content="Reject Entire Document" placement="top">
                     <el-button class="!rounded-xl font-bold px-6 shadow-sm shadow-red-100 !bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] !border-none" @click="rejectAll">Reject Doc</el-button>
                   </el-tooltip>
                   <el-tooltip content="Approve and Finalize Document" placement="top">
                     <el-button class="!rounded-xl font-black px-8 shadow-lg shadow-blue-200 !bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] !border-none" @click="approveDoc">Process Approval</el-button>
                   </el-tooltip>
                </div>
             </div>
             
             <!-- Master Info Stats -->
             <div class="grid grid-cols-4 gap-4 mt-6">
                <div class="bg-blue-50/50 p-3 rounded-xl border border-blue-100/50">
                    <span class="text-[9px] font-black text-blue-400 uppercase tracking-widest block mb-1">Supplier</span>
                    <span class="text-xs font-bold text-slate-700">{{ selectedDoc.supplier }}</span>
                </div>
                <div class="bg-blue-50/50 p-3 rounded-xl border border-blue-100/50">
                    <span class="text-[9px] font-black text-blue-400 uppercase tracking-widest block mb-1">Department</span>
                    <span class="text-xs font-bold text-slate-700">{{ selectedDoc.department }}</span>
                </div>
                <div class="bg-blue-50/50 p-3 rounded-xl border border-blue-100/50">
                    <span class="text-[9px] font-black text-blue-400 uppercase tracking-widest block mb-1">Total Items</span>
                    <span class="text-lg font-black text-blue-700 tracking-tighter leading-none">{{ selectedDoc.items.length }}</span>
                </div>
                <div class="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100/50">
                    <span class="text-[9px] font-black text-emerald-400 uppercase tracking-widest block mb-1">Total Amount</span>
                    <span class="text-lg font-black text-emerald-700 tracking-tighter leading-none">${{ calculateTotal }}</span>
                </div>
             </div>
          </div>

          <!-- Tabs for Items, History, etc. -->
          <div class="flex-1 flex flex-col p-6 overflow-hidden">
             <el-tabs v-model="activeTab" class="approval-tabs flex-1 flex flex-col h-full overflow-hidden">
                <el-tab-pane label="ITEM DETAILS" name="items" class="h-full overflow-hidden flex flex-col">
                   <div class="flex justify-between items-center mb-4 mt-2">
                       <div class="flex items-center gap-2">
                          <span class="w-1.5 h-6 bg-blue-500 rounded-full shadow-sm shadow-blue-200"></span>
                          <h3 class="font-black text-slate-700 uppercase tracking-widest text-[11px]">Material Selection</h3>
                       </div>
                        <div v-can:edit="currentResource" class="flex gap-2">
                           <el-button-group>
                              <el-tooltip content="Approve All Selected Items" placement="top">
                                <el-button size="small" @click="batchToggle(true)" class="!text-[10px] !font-bold">Approve All</el-button>
                              </el-tooltip>
                              <el-tooltip content="Reset All Toggles to Pending" placement="top">
                                <el-button size="small" @click="batchToggle(false)" class="!text-[10px] !font-bold !bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none">Reset</el-button>
                              </el-tooltip>
                           </el-button-group>
                        </div>
                   </div>
                   
                   <!-- Smart Item Table -->
                   <div class="flex-1 overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden custom-scroll">
                      <table class="min-w-full border-collapse text-[11px]">
                         <thead class="bg-[var(--table-header-bg)] font-black text-[var(--table-header-color)] uppercase tracking-tighter sticky top-0 z-10 border-b border-slate-100">
                            <tr>
                               <th class="p-3 text-center w-12">#</th>
                               <th class="p-3 text-center w-12"><el-checkbox v-model="allApproved" @change="batchToggle" /></th>
                               <th class="p-3 text-left">Material/Description</th>
                               <th class="p-3 text-right">Qty</th>
                               <th class="p-3 text-left">Unit</th>
                               <th class="p-3 text-right">Rate</th>
                               <th class="p-3 text-right">Amount</th>
                               <th class="p-3 text-right">Stock</th>
                               <th class="p-3 text-left">LP Info</th>
                               <th class="p-3 text-center">Status</th>
                            </tr>
                         </thead>
                          <tbody>
                             <tr v-for="(item, idx) in selectedDoc.items" :key="item.id" class="border-b last:border-0 group" :style="{ backgroundColor: 'var(--table-body-bg)', color: 'var(--table-body-color)' }">
                               <td class="p-3 text-center text-slate-300 font-bold">{{ idx + 1 }}</td>
                               <td class="p-3 text-center">
                                  <el-checkbox v-model="item.approved" @change="checkAllState" />
                               </td>
                               <td class="p-3">
                                  <div class="flex flex-col">
                                     <span class="font-black text-slate-800 group-hover:text-blue-600 transition-colors uppercase italic">{{ item.item_name }}</span>
                                     <span class="text-[9px] font-bold text-slate-400 tracking-widest">{{ item.code }}</span>
                                  </div>
                               </td>
                               <td class="p-3 text-right font-black text-slate-600">{{ item.quantity }}</td>
                               <td class="p-3 text-left font-bold text-slate-400 uppercase">{{ item.unit }}</td>
                               <td class="p-3 text-right font-bold text-emerald-600">{{ item.rate }}</td>
                               <td class="p-3 text-right font-black text-emerald-700 bg-emerald-50/20">${{ (item.quantity * item.rate).toFixed(2) }}</td>
                               <td class="p-3 text-right">
                                  <span :class="item.stock_qty < item.quantity ? 'text-red-500 font-black' : 'text-slate-500 font-bold'">{{ item.stock_qty }}</span>
                               </td>
                               <td class="p-3">
                                  <div v-if="item.lp_date" class="flex flex-col text-[9px]">
                                     <span class="font-bold text-slate-500">{{ item.lp_supplier }}</span>
                                     <span class="text-slate-400">Rate: {{ item.lp_rate }} | {{ item.lp_date }}</span>
                                  </div>
                                  <span v-else class="text-slate-300 italic">No LP</span>
                               </td>
                               <td class="p-3 text-center">
                                  <div class="flex items-center justify-center gap-1">
                                     <div :class="item.approved ? 'bg-emerald-500' : 'bg-red-500'" class="w-2 h-2 rounded-full animate-pulse shadow-sm"></div>
                                     <span class="font-black text-[9px] uppercase tracking-tighter" :class="item.approved ? 'text-emerald-600' : 'text-red-600'">
                                        {{ item.approved ? 'Approved' : 'Pending' }}
                                     </span>
                                  </div>
                               </td>
                            </tr>
                         </tbody>
                      </table>
                   </div>
                </el-tab-pane>
                <el-tab-pane label="APPROVAL HISTORY" name="history">
                   <div class="max-w-3xl mx-auto py-10">
                      <el-timeline>
                        <el-timeline-item
                          v-for="(log, index) in selectedDoc.history"
                          :key="index"
                          :timestamp="log.date"
                          placement="top"
                          type="primary"
                        >
                          <div class="card p-4 rounded-xl border border-slate-100 shadow-sm bg-white">
                            <div class="flex justify-between items-center mb-2">
                               <h4 class="font-black text-slate-800 uppercase tracking-tighter text-xs">{{ log.user }}</h4>
                               <span class="text-[9px] font-bold text-slate-400">{{ log.trans_no }}</span>
                            </div>
                            <p class="text-xs text-slate-600 italic border-l-4 border-blue-400 pl-3 py-1 bg-blue-50/30 rounded-r">{{ log.comments }}</p>
                          </div>
                        </el-timeline-item>
                      </el-timeline>
                   </div>
                </el-tab-pane>
                <el-tab-pane label="ATTACHMENTS" name="attachments">
                   <div class="flex flex-col items-center justify-center py-20 opacity-30">
                      <el-icon class="text-6xl mb-4"><Paperclip /></el-icon>
                      <p class="font-black uppercase tracking-[0.2em] text-xs underline underline-offset-8 decoration-slate-400 leading-loose">No Attachments Provided</p>
                   </div>
                </el-tab-pane>
             </el-tabs>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else class="flex-1 flex flex-col items-center justify-center opacity-40">
           <div class="relative mb-6">
              <div class="absolute -inset-4 bg-blue-100/50 rounded-full animate-ping"></div>
              <div class="relative w-24 h-24 bg-white rounded-3xl flex items-center justify-center border-4 border-slate-50 shadow-xl overflow-hidden group">
                 <el-icon class="text-5xl text-blue-500 transform group-hover:scale-110 transition-transform"><Check /></el-icon>
                 <div class="absolute inset-0 border-2 border-blue-100 rounded-3xl pointer-events-none"></div>
              </div>
           </div>
           <h2 class="text-xl font-black text-slate-800 tracking-tighter uppercase italic">Select a Document</h2>
           <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Pick a pending requisition or order to review items</p>
        </div>
        
        <!-- Smart Footer Info (Only if selected) -->
        <div v-if="selectedDoc" class="absolute bottom-6 right-10 flex gap-4 pointer-events-none opacity-0 hover:opacity-100 transition-opacity">
           <div class="bg-white/90 backdrop-blur-md px-4 py-2 border border-slate-200 rounded-full shadow-2xl flex items-center gap-2 pointer-events-auto cursor-help">
              <div class="w-2 h-2 bg-emerald-500 rounded-full"></div>
              <span class="text-[9px] font-black uppercase text-slate-600 tracking-tighter">Stock Sufficient</span>
           </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useApprovalStore } from '@/stores/inventory/transaction/approvalStore'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { useSupplierStore } from '@/stores/inventory/setup/supplierStore'
import { useWarehouseStore } from '@/stores/inventory/setup/warehouseStore'
import { useMRRStore } from '@/stores/inventory/transaction/mrrStore'
import { Search, ArrowRight, Document, Check, ArrowLeft, Paperclip, Delete } from '@element-plus/icons-vue'

const router = useRouter()
const store = useApprovalStore()
const departmentStore = useDepartmentStore()
const supplierStore = useSupplierStore()
const warehouseStore = useWarehouseStore()
const mrrStore = useMRRStore()

const activeTab = ref('items')
const filters = reactive(store.filters)
const dateRange = ref([])
const allApproved = ref(true)

const documentTypes = [
  { label: 'PR', value: 'PR', resource: 'purchaseRequisitionTSMI' },
  { label: 'PO', value: 'PO', resource: 'purchaseOrderTSMI' },
  { label: 'MRR', value: 'MRR', resource: 'materialReceiveTSMI' },
  { label: 'QC', value: 'QC', resource: 'qualityControlTSMI' },
  { label: 'SR', value: 'SR', resource: 'storeRequisitionTSMI' },
  { label: 'IS', value: 'IS', resource: 'issueToolStripMenuItem' }
]

const statusOptions = [
  { label: 'Pending', value: 1 },
  { label: 'In Review', value: 2 },
  { label: 'Approved', value: 3 },
  { label: 'Rejected', value: 4 },
  { label: 'Sent Back', value: 5 },
  { label: 'On Hold', value: 6 }
]

const approvalStatusOptions = [
  { label: 'Pending', value: 'Pending' },
  { label: 'In Review', value: 'In Review' },
  { label: 'Partially Approved', value: 'Partially Approved' },
  { label: 'Approved', value: 'Approved' },
  { label: 'Rejected', value: 'Rejected' },
  { label: 'Sent Back', value: 'Sent Back' },
  { label: 'On Hold', value: 'On Hold' },
  { label: 'Cancelled', value: 'Cancelled' }
]

const pageSizeOptions = [10, 20, 50, 100]

const pendingDocs = computed(() => store.pendingDocs)
const selectedDoc = computed(() => store.selectedDoc)
const showDepartmentFilter = computed(() => ['PR', 'SR', 'IS'].includes(filters.Type))
const showSupplierFilter = computed(() => ['PO', 'MRR', 'QC'].includes(filters.Type))
const showMrrFilter = computed(() => filters.Type === 'QC')

const departmentOptions = computed(() => {
  return departmentStore.departments.map((department) => ({
    id: department.id || department.Id || department.departmentId || department.DepartmentId,
    name: department.name || department.Name || department.departmentName || department.DepartmentName || department.department_name || 'N/A'
  })).filter((department) => department.id)
})

const supplierOptions = computed(() => {
  return supplierStore.suppliers.map((supplier) => ({
    id: supplier.id || supplier.Id || supplier.supplierId || supplier.SupplierId,
    name: supplier.name || supplier.Name || supplier.supplierName || supplier.SupplierName || 'N/A'
  })).filter((supplier) => supplier.id)
})

const warehouseOptions = computed(() => {
  return warehouseStore.warehouses.map((warehouse) => ({
    id: warehouse.id || warehouse.Id || warehouse.warehouseId || warehouse.WarehouseId || warehouse.invWarehouseId || warehouse.InvWarehouseId,
    name: warehouse.name || warehouse.Name || warehouse.warehouseName || warehouse.WarehouseName || warehouse.warehouse_name || 'N/A'
  })).filter((warehouse) => warehouse.id)
})

const mrrOptions = computed(() => {
  return mrrStore.mrrs.map((mrr) => ({
    id: mrr.id || mrr.Id || mrr.mrrId || mrr.MRRId || mrr.invMrrId || mrr.InvMrrId,
    label: mrr.mrr_no || mrr.mrrNo || mrr.MRRNo || mrr.ref_no || mrr.refNo || mrr.RefNo || 'MRR'
  })).filter((mrr) => mrr.id)
})

const calculateTotal = computed(() => {
  if (!selectedDoc.value) return 0
  return selectedDoc.value.items.reduce((sum, item) => sum + (item.quantity * item.rate), 0).toLocaleString()
})
const currentResource = computed(() => {
  return documentTypes.find((type) => type.value === filters.Type)?.resource || 'purchaseOrderTSMI'
})

onMounted(() => {
  loadFilterData()
  store.fetchPendingDocs()
})

watch(dateRange, (range) => {
  filters.FromDate = Array.isArray(range) && range[0] ? formatDate(range[0]) : ''
  filters.ToDate = Array.isArray(range) && range[1] ? formatDate(range[1]) : ''
})

const formatDate = (date) => {
  const value = new Date(date)
  if (Number.isNaN(value.getTime())) return ''
  return value.toISOString().slice(0, 10)
}

const loadFilterData = () => {
  departmentStore.fetchDepartments(1)
  supplierStore.fetchSuppliers(1)
  warehouseStore.fetchWarehouses(1)
  mrrStore.fetchMRRs(1)
}

const resetDependentFilters = () => {
  filters.DepartmentId = null
  filters.SupplierId = null
  filters.WarehouseId = null
  filters.MRRId = null
}

const onTypeChange = () => {
  resetDependentFilters()
  fetchDocs()
}

const fetchDocs = () => {
  filters.PageNumber = 1
  return store.fetchPendingDocs()
}

const selectDoc = (doc) => {
  store.fetchDocDetails(doc.id)
  activeTab.value = 'items'
}

const batchToggle = (val) => {
  if (!selectedDoc.value) return
  selectedDoc.value.items.forEach(item => item.approved = val)
}

const checkAllState = () => {
  if (!selectedDoc.value) return
  allApproved.value = selectedDoc.value.items.every(item => item.approved)
}

const approveDoc = async () => {
  // Logic to process approval
  await store.processApproval({ id: selectedDoc.value.id, items: selectedDoc.value.items })
}

const rejectAll = () => {
  if (!selectedDoc.value) return
  selectedDoc.value.items.forEach(item => item.approved = false)
}
</script>

<style scoped lang="postcss">
.approval-system {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}

.approval-card {
  @apply relative;
}

.active-card {
  @apply bg-blue-600 border-blue-600 shadow-lg shadow-blue-200;
}
.active-card * {
  @apply !text-white opacity-100 filter brightness-110;
}

.active-card::before {
  content: '';
  @apply absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full shadow-sm;
}

.approval-tabs :deep(.el-tabs__header) {
  @apply !m-0;
}
.approval-tabs :deep(.el-tabs__nav-wrap::after) {
  @apply !h-px !bg-slate-200;
}
.approval-tabs :deep(.el-tabs__item) {
  @apply !text-[10px] !font-black !px-6 !h-12 !uppercase !tracking-widest !text-slate-400 transition-all;
}
.approval-tabs :deep(.el-tabs__item.is-active) {
  @apply !text-blue-600;
}
.approval-tabs :deep(.el-tabs__active-bar) {
  @apply !bg-blue-600 !h-1 !rounded-t-full;
}

/* Custom Webkit Scrollbar */
.custom-scroll::-webkit-scrollbar {
  width: 4px;
}
.custom-scroll::-webkit-scrollbar-track {
  @apply bg-transparent;
}
.custom-scroll::-webkit-scrollbar-thumb {
  @apply bg-slate-200 rounded-full hover:bg-slate-300;
}

.th { 
  border-bottom: 2px solid #f1f5f9; 
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
}

.td {
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
}

@media (max-width: 768px) {
  .approval-system {
    height: auto;
    min-height: 100vh;
    overflow-x: hidden;
  }

  .approval-system > div:first-child {
    flex-direction: column;
    align-items: stretch;
    gap: 0.75rem;
    padding: 0.75rem;
  }

  .approval-system > div:first-child > div:first-child {
    width: 100%;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .approval-system > div:first-child > div:first-child > div:nth-child(2) {
    display: none;
  }

  .approval-system > div:first-child > div:first-child > div:last-child {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.5rem;
  }

  .approval-system > div:first-child > div:last-child {
    width: 100%;
    gap: 0.5rem;
  }

  .approval-system :deep(.el-select),
  .approval-system :deep(.el-input),
  .approval-system :deep(.el-date-editor) {
    width: 100% !important;
  }

  .approval-system :deep(.el-date-editor) {
    grid-column: 1 / -1;
  }

  .approval-system .ref-filter-row {
    width: 100%;
    flex-wrap: nowrap;
  }

  .approval-system .ref-filter-input {
    min-width: 0;
  }

  .approval-system .page-size-select {
    flex: 0 0 4rem;
    width: 4rem !important;
  }

  .approval-system > div:nth-child(2) {
    flex-direction: column;
    overflow: visible;
  }

  .approval-system > div:nth-child(2) > div:first-child {
    width: 100%;
    min-height: 220px;
    max-height: 36vh;
    border-right: 0;
    border-bottom: 1px solid #e2e8f0;
  }

  .approval-system > div:nth-child(2) > div:last-child {
    min-height: 60vh;
    overflow: visible;
  }

  .approval-system > div:nth-child(2) > div:last-child > div:first-child > div:first-child > div:first-child,
  .approval-system > div:nth-child(2) > div:last-child > div:first-child > div:first-child > div:first-child > div:first-child {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }

  .approval-system > div:nth-child(2) > div:last-child > div:first-child > div:first-child > div:first-child > div:last-child {
    width: 100%;
    flex-wrap: wrap;
  }

  .approval-system .grid.grid-cols-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .approval-tabs :deep(.el-tabs__nav-wrap) {
    overflow-x: auto;
  }

  .approval-tabs :deep(.el-tabs__nav-scroll) {
    overflow: visible;
  }

  table {
    min-width: 760px;
  }
}

@media (max-width: 480px) {
  .approval-system > div:first-child > div:first-child > div:last-child {
    grid-template-columns: 1fr;
  }

  .approval-system .grid.grid-cols-4 {
    grid-template-columns: 1fr;
  }

  .approval-system > div:nth-child(2) > div:first-child {
    max-height: 40vh;
  }
}
</style>
