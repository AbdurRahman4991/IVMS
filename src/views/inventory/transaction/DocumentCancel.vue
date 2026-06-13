<template>
  <div class="approval-system h-screen flex flex-col bg-slate-50">
    <!-- Top Search & Filter Bar -->
    <div class="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-sm z-20">
      <div class="flex items-center gap-4">
        <h1 class="text-lg font-black text-slate-800 uppercase tracking-tighter italic">Document Cancel</h1>
        <div class="h-6 w-px bg-slate-200"></div>
        <div class="flex gap-2">
          <el-select v-model="store.filters.ModuleType" size="small" class="!w-44" @change="onTypeChange">
            <el-option v-for="type in documentTypes" :key="type.value" :label="type.label" :value="type.value" />
          </el-select>
          
          <el-select
            v-if="showDepartmentFilter"
            v-model="store.filters.DepartmentId"
            placeholder="Department"
            clearable
            filterable
            size="small"
            class="!w-40"
            @change="fetchDocs(1)"
          >
            <el-option v-for="department in departmentOptions" :key="department.id" :label="department.name" :value="department.id" />
          </el-select>

          <el-select
            v-if="showSupplierFilter"
            v-model="store.filters.SupplierId"
            placeholder="Supplier"
            clearable
            filterable
            size="small"
            class="!w-40"
            @change="fetchDocs(1)"
          >
            <el-option v-for="supplier in supplierOptions" :key="supplier.id" :label="supplier.name" :value="supplier.id" />
          </el-select>

          <el-select v-model="store.filters.Status" placeholder="Status" clearable size="small" class="!w-32" @change="fetchDocs(1)">
            <el-option v-for="status in statusOptions" :key="status.value" :label="status.label" :value="status.value" />
          </el-select>

          <el-select v-model="store.filters.IsApproved" placeholder="Approval" clearable size="small" class="!w-32" @change="fetchDocs(1)">
            <el-option :value="1" label="Approved" />
            <el-option :value="0" label="Not Approved" />
          </el-select>

          <el-select v-model="store.filters.IsCancelled" placeholder="Cancel Status" clearable size="small" class="!w-36" @change="fetchDocs(1)">
            <el-option :value="true" label="Canceled" />
            <el-option :value="false" label="Active" />
          </el-select>

          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="To"
            start-placeholder="Start"
            end-placeholder="End"
            size="small"
            class="!w-64"
            value-format="YYYY-MM-DD"
          />
        </div>
      </div>
      <div class="flex items-center gap-3">
        <el-input v-model="store.filters.SearchText" placeholder="Search Ref No or Supplier..." size="small" class="!w-64" @keyup.enter="fetchDocs(1)">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-tooltip content="Search Cancellable Documents" placement="top">
          <el-button size="small" class="!font-bold !bg-[var(--search-btn-bg)] !text-[var(--search-btn-color)] !border-none" @click="fetchDocs(1)" :loading="store.loading">Search</el-button>
        </el-tooltip>
        <el-tooltip content="Clear Filters" placement="top">
          <el-button size="small" @click="handleReset" :disabled="store.loading">Reset</el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Main Content -->
    <div class="flex-1 flex overflow-hidden">
      <!-- Master: Sidebar -->
      <div class="w-80 border-r border-slate-200 bg-white flex flex-col shadow-inner">
        <div class="p-3 bg-slate-50 border-b border-slate-200">
          <div class="flex justify-between items-center">
            <span class="text-[10px] font-black text-slate-500 uppercase tracking-widest">Documents: {{ filteredDocuments.length }}</span>
            <el-tag size="small" type="danger" effect="dark" round class="!text-[9px] !font-bold">Cancel Queue</el-tag>
          </div>
          <div class="ref-filter-row mt-2 flex gap-2">
            <el-input v-model="store.filters.SearchTerm" placeholder="Filter List..." size="small" class="ref-filter-input flex-1" />
            <el-select v-model="store.pagination.per_page" size="small" class="page-size-select !w-16" @change="fetchDocs(1)">
              <el-option v-for="size in pageSizeOptions" :key="size" :label="`${size}`" :value="size" />
            </el-select>
          </div>
        </div>
        <div class="flex-1 overflow-auto p-2 space-y-2 custom-scroll" v-loading="store.loading">
          <div
            v-for="doc in filteredDocuments"
            :key="doc.id"
            class="approval-card p-3 rounded-xl border transition-all cursor-pointer group"
            :class="selectedDocId === doc.id ? 'active-card' : 'bg-white border-slate-100 hover:border-blue-400 hover:shadow-md'"
            @click="selectDoc(doc)"
          >
            <div class="flex justify-between items-start mb-1">
              <span class="text-xs font-black" :class="selectedDocId === doc.id ? 'text-white' : 'text-slate-800'">{{ doc.refNo }}</span>
              <span class="text-[9px] font-bold" :class="selectedDocId === doc.id ? 'text-blue-100' : 'text-slate-400'">{{ formatDate(doc.date) }}</span>
            </div>
            <p class="text-[10px] font-bold truncate" :class="selectedDocId === doc.id ? 'text-blue-200' : 'text-blue-600'">{{ doc.deptOrSupplierName || 'N/A' }}</p>
            <div class="mt-2 flex items-center justify-between gap-2">
              <span
                class="text-[9px] px-1.5 py-0.5 rounded font-bold"
                :class="getStatusPillClass(doc, selectedDocId === doc.id)"
              >
                {{ getDisplayStatus(doc) }}
              </span>
              <el-icon class="transform transition-all" :class="selectedDocId === doc.id ? 'text-white' : 'text-slate-300 group-hover:text-blue-500'"><ArrowRight /></el-icon>
            </div>
          </div>
          <div v-if="!store.loading && filteredDocuments.length === 0" class="py-20 text-center opacity-30 italic text-sm">No documents found.</div>
        </div>
      </div>

      <!-- Detail -->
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
                         <h2 class="text-2xl font-black text-slate-800 tracking-tighter uppercase italic whitespace-normal break-words">{{ selectedDoc.refNo }}</h2>
                         <el-tag size="small" effect="plain" :type="isCancelled(selectedDoc) ? 'danger' : 'info'" class="font-bold">
                            {{ getDisplayStatus(selectedDoc) }}
                         </el-tag>
                      </div>
                      <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Date: {{ formatDate(selectedDoc.date) }} | Approved: {{ selectedDoc.isApproved ? 'Yes' : 'No' }}</p>
                   </div>
                </div>
                    <el-button-group>
                       <el-button v-if="!isCancelled(selectedDoc)" size="small" :disabled="!selectedDoc.canCancelDocument || store.submitting" :loading="store.submitting" class="!bg-red-600 !text-white !border-none" @click="handleCancelRequest">Cancel Document</el-button>
                       <el-button size="small" @click="openDependencies">Dependencies</el-button>
                       <el-button size="small" @click="activeTab = 'history'">History</el-button>
                    </el-button-group>
             </div>

             <div v-if="!isCancelled(selectedDoc) && !selectedDoc.canCancelDocument" class="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-bold text-red-600 whitespace-normal break-words">
                Blocked: {{ selectedDoc.blockedReason || 'This document cannot be cancelled.' }}
             </div>
             <div v-if="isCancelled(selectedDoc)" class="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-bold text-red-600 whitespace-normal break-words">
                This document is already canceled and will not reduce parent open quantity calculations.
             </div>

             <div class="grid grid-cols-4 gap-4 mt-6">
                <div class="bg-blue-50/50 p-3 rounded-xl border border-blue-100/50">
                    <span class="text-[9px] font-black text-blue-400 uppercase tracking-widest block mb-1">Party / Dept</span>
                    <span class="text-xs font-bold text-slate-700 whitespace-normal break-words truncate block">{{ selectedDoc.deptOrSupplierName }}</span>
                </div>
                <div class="bg-blue-50/50 p-3 rounded-xl border border-blue-100/50">
                    <span class="text-[9px] font-black text-blue-400 uppercase tracking-widest block mb-1">Items</span>
                    <span class="text-lg font-black text-blue-700 tracking-tighter leading-none">{{ selectedDoc.totalItemCount }}</span>
                </div>
                <div class="bg-blue-50/50 p-3 rounded-xl border border-blue-100/50">
                    <span class="text-[9px] font-black text-blue-400 uppercase tracking-widest block mb-1">Open Qty</span>
                    <span class="text-lg font-black text-blue-700 tracking-tighter leading-none">{{ selectedDoc.openQuantity }}</span>
                </div>
                <div class="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100/50">
                    <span class="text-[9px] font-black text-emerald-400 uppercase tracking-widest block mb-1">Total Amount</span>
                    <span class="text-lg font-black text-emerald-700 tracking-tighter leading-none">৳ {{ formatNumber(selectedDoc.totalAmount) }}</span>
                </div>
             </div>
          </div>

          <!-- Tabs -->
          <div class="flex-1 flex flex-col p-6 overflow-hidden">
             <el-tabs v-model="activeTab" class="approval-tabs flex-1 flex flex-col h-full overflow-hidden">
                <el-tab-pane label="ITEM DETAILS" name="items" class="h-full overflow-hidden flex flex-col">
                   <div class="flex-1 overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden custom-scroll mt-2" v-loading="store.itemsLoading">
                      <table class="min-w-full border-collapse text-[11px]">
                         <thead class="bg-[var(--table-header-bg)] font-black text-[var(--table-header-color)] uppercase tracking-tighter sticky top-0 z-10 border-b border-slate-100">
                            <tr>
                               <th class="p-3 text-center w-12 align-top">#</th>
                               <th class="p-3 text-left align-top">Code</th>
                               <th class="p-3 text-left align-top">Item Name</th>
                               <th class="p-3 text-right align-top">Orig Qty</th>
                               <th class="p-3 text-right align-top">Avail Qty</th>
                               <th class="p-3 text-right align-top">Cancelled</th>
                               <th class="p-3 text-right align-top">Rate</th>
                               <th class="p-3 text-right align-top">Amount</th>
                               <th class="p-3 text-center align-top">Status</th>
                            </tr>
                         </thead>
                         <tbody>
                            <tr v-for="(item, idx) in store.selectedDocItems" :key="item.id" class="border-b last:border-0 hover:bg-slate-50">
                               <td class="p-3 text-center text-slate-300 font-bold align-top">{{ idx + 1 }}</td>
                               <td class="p-3 font-bold whitespace-normal break-words align-top">{{ item.itemCode }}</td>
                               <td class="p-3 whitespace-normal break-words align-top">
                                  <span class="font-black text-slate-800 uppercase italic">{{ item.itemName }}</span>
                               </td>
                               <td class="p-3 text-right font-black text-slate-600 align-top">{{ formatNumber(item.originalQty) }}</td>
                               <td class="p-3 text-right font-black text-blue-600 align-top">{{ formatNumber(item.availableQty) }}</td>
                               <td class="p-3 text-right font-bold text-red-600 align-top">{{ formatNumber(item.cancelledQty) }}</td>
                               <td class="p-3 text-right font-bold text-emerald-600 align-top">{{ formatNumber(item.rate) }}</td>
                               <td class="p-3 text-right font-black text-emerald-700 bg-emerald-50/20 align-top">৳ {{ formatNumber(item.amount) }}</td>
                               <td class="p-3 text-center align-top">
                                  <el-tag v-if="isCancelled(item)" size="small" type="danger">Canceled</el-tag>
                                  <el-tag v-else size="small" type="success">Active</el-tag>
                               </td>
                            </tr>
                            <tr v-if="store.selectedDocItems.length === 0">
                                <td colspan="9" class="p-10 text-center text-gray-400 italic">No items found.</td>
                            </tr>
                         </tbody>
                      </table>
                   </div>
                </el-tab-pane>
                <el-tab-pane label="CANCEL HISTORY" name="history">
                   <div v-loading="store.historyLoading" class="max-w-3xl mx-auto py-10 overflow-y-auto h-full custom-scroll">
                      <el-timeline v-if="store.cancelHistory.length > 0">
                        <el-timeline-item v-for="(log, index) in store.cancelHistory" :key="index" :timestamp="formatDate(log.actionDate || log.cancelledDate)" placement="top" type="danger">
                          <div class="card p-4 rounded-xl border border-slate-100 shadow-sm bg-white">
                            <div class="flex justify-between items-center mb-2">
                               <h4 class="font-black text-slate-800 uppercase tracking-tighter text-xs">{{ log.actionTitle || log.action || 'Cancel' }}</h4>
                               <span class="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{{ log.actionBy || log.cancelledBy || 'N/A' }}</span>
                            </div>
                            <p class="text-xs text-slate-600 italic border-l-4 border-red-400 pl-3 py-1 bg-red-50/30 rounded-r whitespace-normal break-words">
                              {{ log.reason || log.remarks || 'No reason provided' }}
                            </p>
                            <div v-if="log.itemName" class="mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-normal break-words">
                              Item: {{ log.itemName }} | Qty: {{ log.cancelledQty }}
                            </div>
                            <div class="mt-2 flex items-center gap-2">
                               <span class="text-[9px] font-black text-slate-400 uppercase tracking-widest">Transition:</span>
                               <el-tag size="small" type="info" class="!font-bold">{{ log.previousStatus || 'Active' }}</el-tag>
                               <el-icon class="text-slate-300"><Right /></el-icon>
                               <el-tag size="small" type="danger" class="!font-bold">{{ log.newStatus || 'Cancelled' }}</el-tag>
                            </div>
                          </div>
                        </el-timeline-item>
                      </el-timeline>
                      <div v-else class="py-20 text-center opacity-30 italic text-sm">No history found.</div>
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
           <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Pick a document to start cancellation</p>
        </div>

        <!-- Pagination -->
        <div class="bg-white border-t border-slate-200 px-4 py-2 flex items-center justify-between">
          <span class="text-[10px] font-black text-slate-500 uppercase tracking-widest">
            Total: {{ store.pagination.total }} | Page {{ store.pagination.current_page }} of {{ store.pagination.last_page }}
          </span>
          <el-pagination
            size="small"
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



    <!-- Dependencies Modal -->
    <el-dialog v-model="dependenciesDialog" title="Document Dependencies" width="600px" destroy-on-close>
        <div class="p-2 overflow-auto max-h-[400px] custom-scroll">
            <table class="min-w-full border-collapse text-[11px]">
                <thead class="bg-slate-50 font-black text-slate-600 uppercase tracking-tighter border-b">
                    <tr>
                        <th class="p-2 text-center w-12">SL</th>
                        <th class="p-2 text-left">Ref No</th>
                        <th class="p-2 text-left">Child Module</th>
                        <th class="p-2 text-right">Processed Qty</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(dep, idx) in store.selectedDocDependencies" :key="idx" class="border-b last:border-0">
                        <td class="p-2 text-center">{{ idx + 1 }}</td>
                        <td class="p-2 font-bold">{{ dep.refNo }}</td>
                        <td class="p-2 font-black text-blue-600 uppercase italic text-[9px]">{{ dep.childModule }}</td>
                        <td class="p-2 text-right font-black">{{ dep.processedQty }}</td>
                    </tr>
                </tbody>
            </table>
            <div v-if="store.selectedDocDependencies.length === 0" class="py-10 text-center text-gray-400 italic">No dependency found.</div>
        </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useDocumentCancelStore } from '@/stores/inventory/transaction/documentCancelStore'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { useSupplierStore } from '@/stores/inventory/setup/supplierStore'
import { Search, ArrowRight, Document, Check, Close, Warning, Right } from '@element-plus/icons-vue'
import api from '@/plugins/axios'
import Swal from 'sweetalert2'
import toastr from 'toastr'

const store = useDocumentCancelStore()
const departmentStore = useDepartmentStore()
const supplierStore = useSupplierStore()

const activeTab = ref('items')
const dateRange = ref([])
const dependenciesDialog = ref(false)
const companyDepartmentRows = ref([])

const documentTypes = [
  { label: 'Purchase Requisition (PR)', value: 'PR' },
  { label: 'Purchase Order (PO)', value: 'PO' },
  { label: 'Material Receive (MR)', value: 'MR' },
  { label: 'Quality Control (QC)', value: 'QC' },
  { label: 'Store Requisition (SR)', value: 'SR' },
  { label: 'Issue Requisition / Issue (IR)', value: 'IS' },
]

const defaultDocumentType = documentTypes[0].value

const statusOptions = [
  { label: 'Open', value: 0 },
  { label: 'Partial', value: 1 },
  { label: 'Closed', value: 2 },
  { label: 'Cancelled', value: 3 },
]

const pageSizeOptions = [10, 20, 50, 100]

const selectedDoc = computed(() => store.selectedDoc)
const getDocumentMasterId = (doc = {}) => doc?.id ?? doc?.Id ?? doc?.masterId ?? doc?.MasterId ?? doc?.prId ?? doc?.PrId ?? null
const selectedDocId = computed(() => getDocumentMasterId(selectedDoc.value))

const showDepartmentFilter = computed(() => ['PR', 'SR', 'IS'].includes(store.filters.ModuleType))
const showSupplierFilter = computed(() => ['PO', 'MR', 'QC'].includes(store.filters.ModuleType))

const firstValue = (source = {}, keys = [], fallback = '') => {
    for (const key of keys) {
        const value = source?.[key]
        if (value !== undefined && value !== null && value !== '') return value
    }
    return fallback
}

const isTruthyFlag = (value) => {
    if (value === true || value === 1) return true
    const normalized = String(value ?? '').trim().toLowerCase()
    return ['1', 'true', 'yes', 'y', 'cancelled', 'canceled'].includes(normalized)
}

const isCancelled = (row = {}) => {
    const cancelValue = firstValue(row, ['isCancelled', 'IsCancelled', 'is_cancelled', 'isCanceled', 'IsCanceled', 'is_canceled', 'isCancel', 'IsCancel', 'cancelled', 'Cancelled', 'canceled', 'Canceled', 'cancel', 'Cancel'], 0)
    const statusValue = firstValue(row, ['statusTitle', 'StatusTitle', 'status', 'Status'], '')
    return isTruthyFlag(cancelValue) || isTruthyFlag(statusValue) || statusValue === 3 || statusValue === '3'
}

const isClosed = (row = {}) => {
    const closedValue = firstValue(row, ['isClosed', 'IsClosed', 'is_closed', 'closed', 'Closed'], 0)
    const statusValue = firstValue(row, ['statusTitle', 'StatusTitle', 'status', 'Status'], '')
    const normalized = String(statusValue ?? '').trim().toLowerCase()
    return isTruthyFlag(closedValue) || normalized === 'closed' || statusValue === 2 || statusValue === '2'
}

const getDisplayStatus = (row = {}) => {
    if (isCancelled(row)) return 'Canceled'
    if (isClosed(row)) return 'Closed'
    return firstValue(row, ['statusTitle', 'StatusTitle', 'approvalStatusTitle', 'ApprovalStatusTitle', 'statusName', 'StatusName', 'status', 'Status'], 'Active')
}

const getStatusPillClass = (row = {}, active = false) => {
    if (isCancelled(row)) return active ? 'bg-red-500 text-white' : 'bg-red-100 text-red-700'
    if (isClosed(row)) return active ? 'bg-slate-500 text-white' : 'bg-slate-100 text-slate-600'
    return active ? 'bg-blue-500 text-white' : 'bg-emerald-50 text-emerald-700'
}

const filteredDocuments = computed(() => {
    const term = String(store.filters.SearchTerm || '').trim().toLowerCase()
    if (!term) return store.documents

    return store.documents.filter((doc) => {
        const text = [
            doc.refNo,
            doc.deptOrSupplierName,
            getDisplayStatus(doc),
            doc.documentNo,
            doc.DocumentNo,
            doc.referenceNo,
            doc.ReferenceNo
        ].join(' ').toLowerCase()
        return text.includes(term)
    })
})

const normalizeId = (value) => {
    const id = Number(value)
    return Number.isFinite(id) && id > 0 ? id : null
}

const extractItems = (res) => {
    const root = res?.data ?? res ?? {}
    const data = root.data ?? root.Data ?? root
    return data.items ?? data.Items ?? root.items ?? root.Items ?? (Array.isArray(data) ? data : [])
}

const getDepartmentName = (departmentId) => {
    const department = departmentStore.departments.find(d => String(d?.id ?? d?.departmentId ?? d?.Id ?? d?.DepartmentId) === String(departmentId))
    return department?.name || department?.departmentName || department?.Name || department?.DepartmentName || 'N/A'
}

const departmentOptions = computed(() => {
    const mapped = companyDepartmentRows.value.map(row => {
        const id = normalizeId(row?.id ?? row?.Id ?? row?.hrmCompanyDepartmentId ?? row?.HrmCompanyDepartmentId)
        const departmentId = normalizeId(row?.hrmDepartmentId ?? row?.HrmDepartmentId ?? row?.departmentId ?? row?.DepartmentId)
        return {
            id,
            name: row?.departmentName || row?.DepartmentName || row?.hrmCompanyDepartmentName || row?.HrmCompanyDepartmentName || getDepartmentName(departmentId)
        }
    }).filter(d => d.id)

    if (mapped.length) return mapped.sort((a, b) => a.name.localeCompare(b.name))

    return departmentStore.departments.map(d => ({
        id: normalizeId(d?.id ?? d?.departmentId ?? d?.Id ?? d?.DepartmentId),
        name: d?.name || d?.departmentName || d?.Name || d?.DepartmentName || 'N/A'
    })).filter(d => d.id)
})

const supplierOptions = computed(() => supplierStore.suppliers.map(s => ({
    id: s?.id || s?.supplierId,
    name: s?.name || s?.supplierName || 'N/A'
})).filter(s => s.id))

onMounted(async () => {
    ensureDefaultDocumentType()
    await departmentStore.fetchDepartments(1)
    fetchCompanyDepartments()
    supplierStore.fetchSuppliers(1)
    fetchDocs()
})

const fetchDocs = (page = 1) => {
    store.fetchDocuments(page)
}

const onTypeChange = () => {
    ensureDefaultDocumentType()
    store.filters.DepartmentId = null
    store.filters.SupplierId = null
    fetchDocs(1)
}

const ensureDefaultDocumentType = () => {
    if (!store.filters.ModuleType) {
        store.filters.ModuleType = defaultDocumentType
    }
}

const fetchCompanyDepartments = async () => {
    try {
        const res = await api.get('hrm-company-departments', { params: { PageNumber: 1, PageSize: 1000 } })
        companyDepartmentRows.value = extractItems(res)
    } catch (err) {
        console.error('Fetch company departments failed:', err)
        companyDepartmentRows.value = []
    }
}

const handleReset = () => {
    store.resetFilters()
    ensureDefaultDocumentType()
    dateRange.value = []
    store.selectedDoc = null
    store.selectedDocItems = []
    store.selectedDocDependencies = []
    store.cancelHistory = []
    fetchDocs(1)
}

const selectDoc = async (doc) => {
    const masterId = getDocumentMasterId(doc)
    if (!masterId) {
        toastr.error('Document master ID not found.')
        return
    }
    await store.fetchDetails(masterId)
    activeTab.value = 'items'
    store.fetchItems(masterId)
    store.fetchHistory(masterId)
}

const formatDate = (d) => d ? new Date(d).toLocaleDateString() : 'N/A'
const formatNumber = (v) => Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })

const handleCancelRequest = async () => {
    if (!selectedDoc.value) return
    if (isCancelled(selectedDoc.value)) {
        toastr.warning('This document is already canceled.')
        return
    }

    // Step 1: Validate dependencies first
    store.submitting = true
    try {
        const validationRes = await store.validateCancel({
            moduleType: store.filters.ModuleType,
            id: selectedDocId.value,
            cancelType: 'DOCUMENT',
            itemIds: []
        })

        if (!validationRes) {
            // Validation failed means dependencies exist
            await store.fetchDependencies(selectedDocId.value)
            const deps = store.selectedDocDependencies
            
            let depList = '<ul class="text-left text-xs list-disc pl-5 mt-2 text-red-600">'
            deps.slice(0, 5).forEach(d => {
                depList += `<li>${d.childModule}: ${d.refNo} (Qty: ${d.processedQty})</li>`
            })
            if (deps.length > 5) depList += `<li>...and ${deps.length - 5} more</li>`
            depList += '</ul>'

            Swal.fire({
                title: 'Cannot Cancel Document',
                html: `<p class="text-sm">This document has active dependencies that must be cancelled first:</p>${depList}`,
                icon: 'error',
                confirmButtonText: 'I Understand',
                confirmButtonColor: '#3085d6',
                customClass: {
                    title: 'text-lg font-black uppercase italic tracking-tighter',
                    htmlContainer: 'text-slate-600 font-bold'
                }
            })
            return
        }

        // Step 2: If valid, show cancellation reason prompt
        const { value: reason, isConfirmed } = await Swal.fire({
            title: 'Confirm Cancellation',
            text: `Are you sure you want to cancel ${selectedDoc.value.refNo}? This action cannot be undone.`,
            icon: 'warning',
            input: 'textarea',
            inputPlaceholder: 'Enter reason for cancellation (mandatory)...',
            inputAttributes: {
                'aria-label': 'Enter reason for cancellation'
            },
            showCancelButton: true,
            confirmButtonText: 'Yes, Cancel it!',
            cancelButtonText: 'No, keep it',
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            inputValidator: (value) => {
                if (!value || value.trim().length < 5) {
                    return 'Please enter a valid reason (min 5 characters)!'
                }
            },
            customClass: {
                title: 'text-lg font-black uppercase italic tracking-tighter',
                htmlContainer: 'text-slate-600 font-bold',
                confirmButton: 'uppercase tracking-widest font-black text-xs px-6 py-2.5',
                cancelButton: 'uppercase tracking-widest font-black text-xs px-6 py-2.5'
            }
        })

        if (isConfirmed && reason) {
            const success = await store.cancelDocument({
                moduleType: store.filters.ModuleType,
                id: selectedDocId.value,
                reason: reason
            })

            if (success) {
                Swal.fire({
                    title: 'Cancelled!',
                    text: 'The document has been successfully cancelled.',
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false
                })
                const refreshedDoc = store.documents.find(doc => String(getDocumentMasterId(doc)) === String(selectedDocId.value)) || selectedDoc.value
                await selectDoc(refreshedDoc)
            }
        }
    } finally {
        store.submitting = false
    }
}

const openDependencies = () => {
    if (!selectedDoc.value) return
    store.fetchDependencies(selectedDocId.value)
    dependenciesDialog.value = true
}

watch(() => store.filters.SearchTerm, (val) => {
    // Local filtering can be added if needed, currently it's for PageSize change in UI
})

watch(dateRange, (val) => {
    if (val && val.length === 2) {
        store.filters.FromDate = val[0]
        store.filters.ToDate = val[1]
    } else {
        store.filters.FromDate = ''
        store.filters.ToDate = ''
    }
    fetchDocs(1)
})
</script>

<style scoped lang="postcss">
.approval-system { font-family: 'Inter', system-ui, -apple-system, sans-serif; }
.approval-card { @apply relative; }
.active-card { @apply bg-blue-600 border-blue-600 shadow-lg shadow-blue-200; }
.active-card * { @apply !text-white opacity-100; }
.active-card::before { content: ''; @apply absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full shadow-sm; }
.approval-tabs :deep(.el-tabs__header) { @apply !m-0; }
.approval-tabs :deep(.el-tabs__nav-wrap::after) { @apply !h-px !bg-slate-200; }
.approval-tabs :deep(.el-tabs__item) { @apply !text-[10px] !font-black !px-6 !h-12 !uppercase !tracking-widest !text-slate-400 transition-all; }
.approval-tabs :deep(.el-tabs__item.is-active) { @apply !text-blue-600; }
.approval-tabs :deep(.el-tabs__active-bar) { @apply !bg-blue-600 !h-1 !rounded-t-full; }
.custom-scroll::-webkit-scrollbar { width: 4px; }
.custom-scroll::-webkit-scrollbar-track { @apply bg-transparent; }
.custom-scroll::-webkit-scrollbar-thumb { @apply bg-slate-200 rounded-full hover:bg-slate-300; }
</style>
