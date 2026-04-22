<template>
  <div class="approval-system h-screen flex flex-col bg-slate-50">
    <div class="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-sm z-20">
      <div class="flex items-center gap-4">
        <h1 class="text-lg font-black text-slate-800 uppercase tracking-tighter italic">Document Cancel</h1>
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
            <el-option v-for="department in departmentOptions" :key="department.id" :label="department.name" :value="department.id" />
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
            <el-option v-for="supplier in supplierOptions" :key="supplier.id" :label="supplier.name" :value="supplier.id" />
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
            <el-option v-for="mrr in mrrOptions" :key="mrr.id" :label="mrr.label" :value="mrr.id" />
          </el-select>
          <el-select v-model="filters.WarehouseId" placeholder="Warehouse" clearable filterable size="small" class="!w-40">
            <el-option v-for="warehouse in warehouseOptions" :key="warehouse.id" :label="warehouse.name" :value="warehouse.id" />
          </el-select>
          <el-select v-model="filters.StatusId" placeholder="Status" clearable size="small" class="!w-32">
            <el-option v-for="status in statusOptions" :key="status.value" :label="status.label" :value="status.value" />
          </el-select>
          <el-select v-model="filters.CancelStatus" placeholder="Cancel Status" clearable size="small" class="!w-40">
            <el-option v-for="status in cancelStatusOptions" :key="status.value" :label="status.label" :value="status.value" />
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
        <el-input v-model="filters.SearchTerm" placeholder="Search Ref No or Supplier..." size="small" class="!w-64">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-tooltip content="Search Cancellable Documents" placement="top">
          <el-button size="small" class="!font-bold !bg-[var(--search-btn-bg)] !text-[var(--search-btn-color)] !border-none" @click="fetchDocs">Search</el-button>
        </el-tooltip>
      </div>
    </div>

    <div class="flex-1 flex overflow-hidden">
      <div class="w-80 border-r border-slate-200 bg-white flex flex-col shadow-inner">
        <div class="p-3 bg-slate-50 border-b border-slate-200">
          <div class="flex justify-between items-center">
            <span class="text-[10px] font-black text-slate-500 uppercase tracking-widest">Cancellable Documents: {{ documents.length }}</span>
            <el-tag size="small" type="danger" effect="dark" round class="!text-[9px] !font-bold">Cancel Queue</el-tag>
          </div>
          <div class="ref-filter-row mt-2 flex gap-2">
            <el-input v-model="filters.RefNo" placeholder="Ref No" size="small" class="ref-filter-input flex-1" />
            <el-select v-model="filters.PageSize" size="small" class="page-size-select !w-16" @change="fetchDocs">
              <el-option v-for="size in pageSizeOptions" :key="size" :label="`${size}`" :value="size" />
            </el-select>
          </div>
        </div>
        <div class="flex-1 overflow-auto p-2 space-y-2 custom-scroll" v-loading="store.loading">
          <div
            v-for="doc in documents"
            :key="getId(doc)"
            class="approval-card p-3 rounded-xl border transition-all cursor-pointer group"
            :class="selectedDocId === getId(doc) ? 'active-card' : 'bg-white border-slate-100 hover:border-blue-400 hover:shadow-md'"
            @click="selectDoc(doc)"
          >
            <div class="flex justify-between items-start mb-1">
              <span class="text-xs font-black text-slate-800 whitespace-normal break-words">{{ getRefNo(doc) }}</span>
              <span class="text-[9px] font-bold text-slate-400">{{ getRefDate(doc) }}</span>
            </div>
            <p class="text-[10px] font-bold text-blue-600 whitespace-normal break-words">{{ getSupplier(doc) }}</p>
            <div class="mt-2 flex items-center justify-between gap-2">
              <span class="text-[9px] px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded font-bold whitespace-normal break-words">{{ getDepartment(doc) }}</span>
              <el-icon class="text-slate-300 group-hover:text-blue-500 transform translate-x-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all"><ArrowRight /></el-icon>
            </div>
          </div>
          <div v-if="!store.loading && documents.length === 0" class="py-20 text-center opacity-30 italic text-sm">No cancellable items.</div>
        </div>
      </div>

      <div class="flex-1 flex flex-col bg-slate-50 overflow-hidden relative">
        <div v-if="selectedDoc" class="flex-1 flex flex-col overflow-hidden">
          <div class="p-6 bg-white border-b border-slate-200 shadow-sm">
             <div class="flex justify-between items-start">
                <div class="flex items-center gap-4">
                   <div class="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center border border-blue-100 text-blue-600 shadow-sm">
                      <el-icon class="text-2xl"><Document /></el-icon>
                   </div>
                   <div>
                      <div class="flex items-center gap-2">
                         <h2 class="text-2xl font-black text-slate-800 tracking-tighter uppercase italic whitespace-normal break-words">{{ selectedRefNo }}</h2>
                         <el-tag size="small" effect="plain" class="!bg-red-50 !text-red-600 !border-red-200 font-bold">{{ selectedCancelStatus }}</el-tag>
                      </div>
                      <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Reference: {{ getRemarks(selectedDoc) }} | Date: {{ selectedRefDate }}</p>
                   </div>
                </div>
                <div v-can:edit="currentResource" class="flex gap-2">
                   <el-tooltip content="Open Details" placement="top">
                     <el-button class="!rounded-xl font-bold px-5 shadow-sm" @click="activeTab = 'items'">View</el-button>
                   </el-tooltip>
                   <el-tooltip content="Cancel Full Document" placement="top">
                     <el-button
                       class="!rounded-xl font-bold px-5 shadow-sm shadow-red-100 !bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] !border-none"
                       :disabled="!canDocumentCancel"
                       @click="openDocumentCancel"
                     >
                       Document Cancel
                     </el-button>
                   </el-tooltip>
                   <el-tooltip content="Save Item Cancellation" placement="top">
                     <el-button
                       class="!rounded-xl font-black px-6 shadow-lg shadow-blue-200 !bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] !border-none"
                       :disabled="!canItemCancel"
                       @click="openItemCancel"
                     >
                       Item Cancel
                     </el-button>
                   </el-tooltip>
                   <el-tooltip content="Cancel History" placement="top">
                     <el-button class="!rounded-xl font-bold px-5 shadow-sm" @click="activeTab = 'history'">Cancel History</el-button>
                   </el-tooltip>
                </div>
             </div>

             <div v-if="store.dependencyMessage" class="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-bold text-red-600 whitespace-normal break-words">
                {{ store.dependencyMessage }}
             </div>

             <div class="grid grid-cols-4 gap-4 mt-6">
                <div class="bg-blue-50/50 p-3 rounded-xl border border-blue-100/50">
                    <span class="text-[9px] font-black text-blue-400 uppercase tracking-widest block mb-1">Supplier</span>
                    <span class="text-xs font-bold text-slate-700 whitespace-normal break-words">{{ getSupplier(selectedDoc) }}</span>
                </div>
                <div class="bg-blue-50/50 p-3 rounded-xl border border-blue-100/50">
                    <span class="text-[9px] font-black text-blue-400 uppercase tracking-widest block mb-1">Department</span>
                    <span class="text-xs font-bold text-slate-700 whitespace-normal break-words">{{ getDepartment(selectedDoc) }}</span>
                </div>
                <div class="bg-blue-50/50 p-3 rounded-xl border border-blue-100/50">
                    <span class="text-[9px] font-black text-blue-400 uppercase tracking-widest block mb-1">Cancel Qty</span>
                    <span class="text-lg font-black text-blue-700 tracking-tighter leading-none">{{ totalCancelQty }}</span>
                </div>
                <div class="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100/50">
                    <span class="text-[9px] font-black text-emerald-400 uppercase tracking-widest block mb-1">Remaining Qty</span>
                    <span class="text-lg font-black text-emerald-700 tracking-tighter leading-none">{{ totalRemainingQty }}</span>
                </div>
             </div>
          </div>

          <div class="flex-1 flex flex-col p-6 overflow-hidden">
             <el-tabs v-model="activeTab" class="approval-tabs flex-1 flex flex-col h-full overflow-hidden">
                <el-tab-pane label="ITEM DETAILS" name="items" class="h-full overflow-hidden flex flex-col">
                   <div class="flex justify-between items-center mb-4 mt-2">
                       <div class="flex items-center gap-2">
                          <span class="w-1.5 h-6 bg-blue-500 rounded-full shadow-sm shadow-blue-200"></span>
                          <h3 class="font-black text-slate-700 uppercase tracking-widest text-[11px]">Cancel Item Details</h3>
                       </div>
                       <div v-can:edit="currentResource" class="flex gap-2">
                          <el-button size="small" @click="resetCancelQty" class="!text-[10px] !font-bold !bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none">Reset</el-button>
                       </div>
                   </div>

                   <div class="flex-1 overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden custom-scroll">
                      <table class="min-w-full border-collapse text-[11px]">
                         <thead class="bg-[var(--table-header-bg)] font-black text-[var(--table-header-color)] uppercase tracking-tighter sticky top-0 z-10 border-b border-slate-100">
                            <tr>
                               <th class="p-3 text-center w-12 whitespace-normal break-words align-top">#</th>
                               <th class="p-3 text-left whitespace-normal break-words align-top">Item Code</th>
                               <th class="p-3 text-left whitespace-normal break-words align-top">Item Name</th>
                               <th class="p-3 text-left whitespace-normal break-words align-top">Unit</th>
                               <th class="p-3 text-right whitespace-normal break-words align-top">Qty</th>
                               <th class="p-3 text-right whitespace-normal break-words align-top">Rate</th>
                               <th class="p-3 text-right whitespace-normal break-words align-top">Amount</th>
                               <th class="p-3 text-right whitespace-normal break-words align-top">Cancel Qty</th>
                               <th class="p-3 text-right whitespace-normal break-words align-top">Remaining Qty</th>
                               <th class="p-3 text-left whitespace-normal break-words align-top">Cancel Status</th>
                            </tr>
                         </thead>
                         <tbody>
                            <tr v-for="(item, idx) in detailItems" :key="getItemId(item, idx)" class="border-b last:border-0 group" :style="{ backgroundColor: 'var(--table-body-bg)', color: 'var(--table-body-color)' }">
                               <td class="p-3 text-center text-slate-300 font-bold align-top">{{ idx + 1 }}</td>
                               <td class="p-3 font-bold whitespace-normal break-words align-top">{{ getItemCode(item) }}</td>
                               <td class="p-3 whitespace-normal break-words align-top">
                                  <span class="font-black text-slate-800 group-hover:text-blue-600 transition-colors uppercase italic">{{ getItemName(item) }}</span>
                               </td>
                               <td class="p-3 text-left font-bold text-slate-400 uppercase whitespace-normal break-words align-top">{{ getUnit(item) }}</td>
                               <td class="p-3 text-right font-black text-slate-600 align-top">{{ formatNumber(getQty(item)) }}</td>
                               <td class="p-3 text-right font-bold text-emerald-600 align-top">{{ formatNumber(getRate(item)) }}</td>
                               <td class="p-3 text-right font-black text-emerald-700 bg-emerald-50/20 align-top">{{ formatNumber(getAmount(item)) }}</td>
                               <td class="p-3 text-right align-top">
                                  <el-input-number
                                    v-model="item.cancelQty"
                                    :min="0"
                                    :max="getQty(item)"
                                    :precision="2"
                                    size="small"
                                    controls-position="right"
                                    class="!w-28"
                                    @change="onCancelQtyChange(item)"
                                  />
                               </td>
                               <td class="p-3 text-right font-black text-slate-600 align-top">{{ formatNumber(getRemainingQty(item)) }}</td>
                               <td class="p-3 whitespace-normal break-words align-top">
                                  <span class="font-black text-[9px] uppercase tracking-tighter" :class="getItemCancelStatus(item).class">
                                    {{ getItemCancelStatus(item).label }}
                                  </span>
                               </td>
                            </tr>
                         </tbody>
                      </table>
                   </div>
                </el-tab-pane>
                <el-tab-pane label="CANCEL SUMMARY" name="summary">
                   <div class="grid grid-cols-4 gap-4 mt-4">
                      <div class="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                        <span class="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Total Qty</span>
                        <span class="text-xl font-black text-slate-700">{{ formatNumber(totalQty) }}</span>
                      </div>
                      <div class="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                        <span class="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Cancel Qty</span>
                        <span class="text-xl font-black text-red-600">{{ formatNumber(totalCancelQty) }}</span>
                      </div>
                      <div class="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                        <span class="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Remaining Qty</span>
                        <span class="text-xl font-black text-emerald-600">{{ formatNumber(totalRemainingQty) }}</span>
                      </div>
                      <div class="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                        <span class="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Cancel Status</span>
                        <span class="text-xl font-black text-slate-700 whitespace-normal break-words">{{ selectedCancelStatus }}</span>
                      </div>
                   </div>
                </el-tab-pane>
                <el-tab-pane label="CANCEL HISTORY" name="history">
                   <div class="max-w-3xl mx-auto py-10">
                      <el-timeline>
                        <el-timeline-item v-for="(log, index) in cancelHistory" :key="index" :timestamp="getHistoryDate(log)" placement="top" type="danger">
                          <div class="card p-4 rounded-xl border border-slate-100 shadow-sm bg-white">
                            <div class="flex justify-between items-center mb-2">
                               <h4 class="font-black text-slate-800 uppercase tracking-tighter text-xs whitespace-normal break-words">{{ getHistoryAction(log) }}</h4>
                               <span class="text-[9px] font-bold text-slate-400 whitespace-normal break-words">{{ getHistoryUser(log) }}</span>
                            </div>
                            <p class="text-xs text-slate-600 italic border-l-4 border-red-400 pl-3 py-1 bg-red-50/30 rounded-r whitespace-normal break-words">
                              {{ getHistoryReason(log) }}
                            </p>
                            <div class="mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-normal break-words">
                              {{ getHistoryPreviousStatus(log) }} → {{ getHistoryNewStatus(log) }}
                            </div>
                          </div>
                        </el-timeline-item>
                      </el-timeline>
                      <div v-if="cancelHistory.length === 0" class="py-20 text-center opacity-30 italic text-sm">No cancel history.</div>
                   </div>
                </el-tab-pane>
             </el-tabs>
          </div>
        </div>

        <div v-else class="flex-1 flex flex-col items-center justify-center opacity-40">
           <div class="relative mb-6">
              <div class="absolute -inset-4 bg-blue-100/50 rounded-full animate-ping"></div>
              <div class="relative w-24 h-24 bg-white rounded-3xl flex items-center justify-center border-4 border-slate-50 shadow-xl overflow-hidden group">
                 <el-icon class="text-5xl text-blue-500 transform group-hover:scale-110 transition-transform"><Check /></el-icon>
                 <div class="absolute inset-0 border-2 border-blue-100 rounded-3xl pointer-events-none"></div>
              </div>
           </div>
           <h2 class="text-xl font-black text-slate-800 tracking-tighter uppercase italic">Select a Document</h2>
           <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Pick a cancellable document to review items</p>
        </div>

        <div class="bg-white border-t border-slate-200 px-4 py-2 flex items-center justify-between">
          <span class="text-[10px] font-black text-slate-500 uppercase tracking-widest">
            Total: {{ store.pagination.total }} | Page {{ store.pagination.current_page }} of {{ store.pagination.last_page }}
          </span>
          <el-pagination
            small
            background
            layout="prev, pager, next"
            :current-page="store.pagination.current_page"
            :page-size="store.pagination.per_page"
            :total="store.pagination.total"
            @current-change="fetchDocs"
          />
        </div>
      </div>
    </div>

    <el-dialog v-model="documentCancelDialog" title="Document Cancel" width="520px" destroy-on-close>
      <div class="space-y-3">
        <p class="text-xs font-bold text-slate-500 whitespace-normal break-words">
          Full document cancel will cancel all items for {{ selectedRefNo }}.
        </p>
        <el-input v-model="cancelReason" type="textarea" :rows="4" placeholder="Cancel reason" />
      </div>
      <template #footer>
        <el-button @click="documentCancelDialog = false">Close</el-button>
        <el-button
          class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] !border-none font-bold"
          :loading="store.submitting"
          @click="submitDocumentCancel"
        >
          Confirm Cancel
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="itemCancelDialog" title="Item Cancel" width="520px" destroy-on-close>
      <div class="space-y-3">
        <p class="text-xs font-bold text-slate-500 whitespace-normal break-words">
          Item cancel will save entered cancel qty and update remaining qty.
        </p>
        <el-input v-model="cancelReason" type="textarea" :rows="4" placeholder="Cancel reason" />
      </div>
      <template #footer>
        <el-button @click="itemCancelDialog = false">Close</el-button>
        <el-button
          class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] !border-none font-bold"
          :loading="store.submitting"
          @click="submitItemCancel"
        >
          Save Item Cancel
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, ArrowRight, Document, Check } from '@element-plus/icons-vue'
import { useDocumentCancelStore } from '@/stores/inventory/transaction/documentCancelStore'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { useSupplierStore } from '@/stores/inventory/setup/supplierStore'
import { useWarehouseStore } from '@/stores/inventory/setup/warehouseStore'
import { useMRRStore } from '@/stores/inventory/transaction/mrrStore'

const store = useDocumentCancelStore()
const departmentStore = useDepartmentStore()
const supplierStore = useSupplierStore()
const warehouseStore = useWarehouseStore()
const mrrStore = useMRRStore()

const activeTab = ref('items')
const dateRange = ref([])
const documentCancelDialog = ref(false)
const itemCancelDialog = ref(false)
const cancelReason = ref('')
const filters = reactive(store.filters)

const documentTypes = [
  { label: 'PR', value: 'PR', resource: 'purchaseRequisitionTSMI' },
  { label: 'PO', value: 'PO', resource: 'purchaseOrderTSMI' },
  { label: 'MRR', value: 'MRR', resource: 'materialReceiveReportTSMI' },
  { label: 'QC', value: 'QC', resource: 'qualityControlToolStripMenuItem' },
  { label: 'SR', value: 'SR', resource: 'storeRequisitionToolStripMenuItem' },
  { label: 'IS', value: 'IS', resource: 'issueToolStripMenuItem' },
]

const statusOptions = [
  { label: 'Draft', value: 1 },
  { label: 'Pending', value: 2 },
  { label: 'Approved', value: 3 },
  { label: 'Completed', value: 4 },
]

const cancelStatusOptions = [
  { label: 'Not Cancelled', value: 'Not Cancelled' },
  { label: 'Partially Cancelled', value: 'Partially Cancelled' },
  { label: 'Cancelled', value: 'Cancelled' },
  { label: 'Cancel Requested', value: 'Cancel Requested' },
  { label: 'Cancel Rejected', value: 'Cancel Rejected' },
]

const pageSizeOptions = [10, 20, 50, 100]

const documents = computed(() => store.documents)
const selectedDoc = computed(() => store.selectedDoc)
const detailItems = computed(() => normalizeItems(selectedDoc.value))
const cancelHistory = computed(() => store.cancelHistory)
const selectedDocId = computed(() => selectedDoc.value ? getId(selectedDoc.value) : null)
const selectedRefNo = computed(() => selectedDoc.value ? getRefNo(selectedDoc.value) : '')
const selectedRefDate = computed(() => selectedDoc.value ? getRefDate(selectedDoc.value) : '')
const selectedCancelStatus = computed(() => selectedDoc.value ? getCancelStatus(selectedDoc.value) : 'Not Cancelled')
const canDocumentCancel = computed(() => !!selectedDoc.value && selectedDoc.value.canDocumentCancel !== false && selectedDoc.value.CanDocumentCancel !== false)
const canItemCancel = computed(() => !!selectedDoc.value && selectedDoc.value.canItemCancel !== false && selectedDoc.value.CanItemCancel !== false)
const showDepartmentFilter = computed(() => ['PR', 'SR', 'IS'].includes(filters.Type))
const showSupplierFilter = computed(() => ['PO', 'MRR', 'QC'].includes(filters.Type))
const showMrrFilter = computed(() => filters.Type === 'QC')
const currentResource = computed(() => documentTypes.find((type) => type.value === filters.Type)?.resource || 'purchaseRequisitionTSMI')

const departmentOptions = computed(() => departmentStore.departments.map((department) => ({
  id: department.id || department.Id || department.departmentId || department.DepartmentId,
  name: department.name || department.Name || department.departmentName || department.DepartmentName || department.department_name || 'N/A',
})).filter((department) => department.id))

const supplierOptions = computed(() => supplierStore.suppliers.map((supplier) => ({
  id: supplier.id || supplier.Id || supplier.supplierId || supplier.SupplierId,
  name: supplier.name || supplier.Name || supplier.supplierName || supplier.SupplierName || 'N/A',
})).filter((supplier) => supplier.id))

const warehouseOptions = computed(() => warehouseStore.warehouses.map((warehouse) => ({
  id: warehouse.id || warehouse.Id || warehouse.warehouseId || warehouse.WarehouseId || warehouse.invWarehouseId || warehouse.InvWarehouseId,
  name: warehouse.name || warehouse.Name || warehouse.warehouseName || warehouse.WarehouseName || warehouse.warehouse_name || 'N/A',
})).filter((warehouse) => warehouse.id))

const mrrOptions = computed(() => mrrStore.mrrs.map((mrr) => ({
  id: mrr.id || mrr.Id || mrr.mrrId || mrr.MRRId || mrr.invMrrId || mrr.InvMrrId,
  label: mrr.mrr_no || mrr.mrrNo || mrr.MRRNo || mrr.ref_no || mrr.refNo || mrr.RefNo || 'MRR',
})).filter((mrr) => mrr.id))

const totalQty = computed(() => detailItems.value.reduce((sum, item) => sum + getQty(item), 0))
const totalCancelQty = computed(() => detailItems.value.reduce((sum, item) => sum + getCancelQty(item), 0))
const totalRemainingQty = computed(() => detailItems.value.reduce((sum, item) => sum + getRemainingQty(item), 0))

onMounted(() => {
  loadFilterData()
  fetchDocs()
})

watch(dateRange, (range) => {
  filters.FromDate = Array.isArray(range) && range[0] ? formatDate(range[0]) : ''
  filters.ToDate = Array.isArray(range) && range[1] ? formatDate(range[1]) : ''
})

const loadFilterData = () => {
  departmentStore.fetchDepartments(1)
  supplierStore.fetchSuppliers(1)
  warehouseStore.fetchWarehouses(1)
  mrrStore.fetchMRRs(1)
}

const formatDate = (date) => {
  const value = new Date(date)
  if (Number.isNaN(value.getTime())) return ''
  return value.toISOString().slice(0, 10)
}

const fetchDocs = (page = 1) => {
  return store.fetchDocuments(page)
}

const resetDependentFilters = () => {
  filters.DepartmentId = null
  filters.SupplierId = null
  filters.WarehouseId = null
  filters.MRRId = null
}

const onTypeChange = () => {
  resetDependentFilters()
  fetchDocs(1)
}

const selectDoc = async (doc) => {
  await store.fetchDetails(getId(doc))
  activeTab.value = 'items'
}

const openDocumentCancel = () => {
  cancelReason.value = ''
  documentCancelDialog.value = true
}

const openItemCancel = () => {
  if (totalCancelQty.value <= 0) {
    ElMessage.warning('Please enter cancel qty for at least one item')
    return
  }
  cancelReason.value = ''
  itemCancelDialog.value = true
}

const submitDocumentCancel = async () => {
  if (!cancelReason.value.trim()) {
    ElMessage.warning('Cancel reason is required')
    return
  }

  const saved = await store.cancelDocument({
    type: filters.Type,
    documentId: selectedDocId.value,
    reason: cancelReason.value,
  })

  if (saved) documentCancelDialog.value = false
}

const submitItemCancel = async () => {
  if (!cancelReason.value.trim()) {
    ElMessage.warning('Cancel reason is required')
    return
  }

  const items = detailItems.value
    .filter((item) => getCancelQty(item) > 0)
    .map((item) => ({
      itemId: getItemId(item),
      cancelQty: getCancelQty(item),
      originalQty: getQty(item),
      remainingQty: getRemainingQty(item),
    }))

  if (items.length === 0) {
    ElMessage.warning('Please enter cancel qty for at least one item')
    return
  }

  const saved = await store.cancelItems({
    type: filters.Type,
    documentId: selectedDocId.value,
    reason: cancelReason.value,
    items,
  })

  if (saved) itemCancelDialog.value = false
}

const normalizeItems = (doc = {}) => {
  const items = doc?.items || doc?.Items || doc?.details || doc?.Details || doc?.documentItems || doc?.DocumentItems || []
  return Array.isArray(items) ? items : []
}

const resetCancelQty = () => {
  detailItems.value.forEach((item) => {
    item.cancelQty = Number(item.cancel_qty || item.cancelQty || item.CancelQty || 0)
  })
}

const onCancelQtyChange = (item) => {
  const qty = getQty(item)
  const cancelQty = Math.max(0, Math.min(Number(item.cancelQty || 0), qty))
  item.cancelQty = cancelQty
}

const firstValue = (row = {}, keys = [], fallback = '') => {
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null && row[key] !== '') return row[key]
  }
  return fallback
}

const getId = (row = {}) => firstValue(row, ['id', 'Id', 'documentId', 'DocumentId', 'refId', 'RefId'], null)
const getRefNo = (row = {}) => firstValue(row, ['refNo', 'RefNo', 'trans_no', 'transNo', 'TransNo', 'documentNo', 'DocumentNo'], 'N/A')
const getRefDate = (row = {}) => firstValue(row, ['refDate', 'RefDate', 'date', 'Date', 'documentDate', 'DocumentDate'], '')
const getDepartment = (row = {}) => firstValue(row, ['departmentName', 'DepartmentName', 'department', 'Department'], 'N/A')
const getSupplier = (row = {}) => firstValue(row, ['supplierName', 'SupplierName', 'supplier', 'Supplier'], 'N/A')
const getRemarks = (row = {}) => firstValue(row, ['remarks', 'Remarks', 'reference', 'Reference'], 'N/A')
const getCancelStatus = (row = {}) => firstValue(row, ['cancelStatus', 'CancelStatus', 'cancel_status', 'status', 'Status'], 'Not Cancelled')
const getItemId = (row = {}, index = null) => firstValue(row, ['id', 'Id', 'itemId', 'ItemId', 'documentItemId', 'DocumentItemId'], index)
const getItemCode = (row = {}) => firstValue(row, ['itemCode', 'ItemCode', 'code', 'Code'], 'N/A')
const getItemName = (row = {}) => firstValue(row, ['itemName', 'ItemName', 'item_name', 'name', 'Name'], 'N/A')
const getUnit = (row = {}) => firstValue(row, ['unitName', 'UnitName', 'unit', 'Unit'], 'N/A')
const getQty = (row = {}) => Number(firstValue(row, ['qty', 'Qty', 'quantity', 'Quantity'], 0)) || 0
const getRate = (row = {}) => Number(firstValue(row, ['rate', 'Rate'], 0)) || 0
const getAmount = (row = {}) => Number(firstValue(row, ['amount', 'Amount'], getQty(row) * getRate(row))) || 0
const getCancelQty = (row = {}) => Number(row.cancelQty ?? row.cancel_qty ?? row.CancelQty ?? 0) || 0
const getRemainingQty = (row = {}) => Math.max(getQty(row) - getCancelQty(row), 0)

const getItemCancelStatus = (row = {}) => {
  if (getCancelQty(row) <= 0) return { label: firstValue(row, ['cancelStatus', 'CancelStatus'], 'Not Cancelled'), class: 'text-slate-500' }
  if (getRemainingQty(row) <= 0) return { label: 'Cancelled', class: 'text-red-600' }
  return { label: 'Partially Cancelled', class: 'text-amber-600' }
}

const getHistoryAction = (row = {}) => firstValue(row, ['actionType', 'ActionType', 'type', 'Type'], 'Cancel')
const getHistoryUser = (row = {}) => firstValue(row, ['cancelledBy', 'CancelledBy', 'userName', 'UserName', 'createdBy', 'CreatedBy'], 'N/A')
const getHistoryDate = (row = {}) => firstValue(row, ['cancelDate', 'CancelDate', 'actionDate', 'ActionDate', 'date', 'Date'], '')
const getHistoryReason = (row = {}) => firstValue(row, ['reason', 'Reason', 'remarks', 'Remarks'], 'N/A')
const getHistoryPreviousStatus = (row = {}) => firstValue(row, ['previousStatus', 'PreviousStatus', 'oldStatus', 'OldStatus'], 'N/A')
const getHistoryNewStatus = (row = {}) => firstValue(row, ['newStatus', 'NewStatus'], 'N/A')
const formatNumber = (value) => Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })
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
    min-width: 920px;
  }

  .approval-system > div:nth-child(2) > div:last-child > div:last-child {
    flex-wrap: wrap;
    gap: 0.5rem;
    justify-content: center;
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
