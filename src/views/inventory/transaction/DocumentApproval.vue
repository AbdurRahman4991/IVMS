<template>
  <div class="approval-system h-screen flex flex-col bg-slate-50">
    <!-- Top Search & Filter Bar (Smart Dashboard Style) -->
    <div class="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-sm z-20">
      <div class="flex items-center gap-4">
        <h1 class="text-lg font-black text-slate-800 uppercase tracking-tighter italic">Document Approval</h1>
        <div class="h-6 w-px bg-slate-200"></div>
        <div class="flex gap-2">
          <el-select v-model="store.filters.TransactionType" size="small" class="!w-44" @change="onSearch" placeholder="Type">
            <el-option 
              v-for="t in store.types" 
              :key="getTypeCode(t)" 
              :label="`${getTypeName(t)} (${getTypeCode(t)})`" 
              :value="getTypeCode(t)" 
            />
          </el-select>
          <el-select
            v-if="showDepartmentFilter"
            v-model="store.filters.DepartmentId"
            placeholder="Department"
            clearable
            filterable
            size="small"
            class="!w-40"
            @change="onSearch"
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
            v-model="store.filters.SupplierId"
            placeholder="Supplier"
            clearable
            filterable
            size="small"
            class="!w-40"
            @change="onSearch"
          >
            <el-option
              v-for="supplier in supplierOptions"
              :key="supplier.id"
              :label="supplier.name"
              :value="supplier.id"
            />
          </el-select>
          <el-select v-model="store.filters.WarehouseId" placeholder="Warehouse" clearable filterable size="small" class="!w-40" @change="onSearch">
            <el-option
              v-for="warehouse in warehouseOptions"
              :key="warehouse.id"
              :label="warehouse.name"
              :value="warehouse.id"
            />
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
    </div>

    <!-- Main Content: Master-Detail Layout -->
    <div class="flex-1 flex overflow-hidden">
      <!-- Master: Pending List (Left Sidebar) -->
      <div class="w-80 border-r border-slate-200 bg-white flex flex-col shadow-inner">
        <div class="p-3 bg-slate-50 border-b border-slate-200">
          <div class="flex justify-between items-center">
            <span class="text-[10px] font-black text-slate-500 uppercase tracking-widest">Pending Documents: {{ store.pendingItems.length }}</span>
            <el-tag size="small" type="warning" effect="dark" round class="!text-[9px] !font-bold">Needs Review</el-tag>
          </div>
          <div class="ref-filter-row mt-2 flex gap-2">
            <el-input v-model="store.filters.RefNo" placeholder="Ref No" size="small" class="ref-filter-input flex-1" />
            <el-select v-model="store.pagination.per_page" size="small" class="page-size-select !w-16" @change="onSearch">
              <el-option v-for="size in [10, 20, 50, 100]" :key="size" :label="`${size}`" :value="size" />
            </el-select>
          </div>
        </div>
        <div v-loading="store.loading" class="flex-1 overflow-auto p-2 space-y-2 custom-scroll">
          <div
            v-for="(doc, idx) in store.pendingItems"
            :key="idx"
            class="approval-card p-3 rounded-xl border transition-all cursor-pointer group"
            :class="selectedDocId === getMap(doc, 'documentId') ? 'active-card' : 'bg-white border-slate-100 hover:border-blue-400 hover:shadow-md'"
            @click="selectDoc(doc)"
          >
            <div class="flex justify-between items-start mb-1">
              <span class="text-xs font-black" :class="selectedDocId === getMap(doc, 'documentId') ? 'text-white' : 'text-slate-800'">{{ getMap(doc, 'refNo') }}</span>
              <span class="text-[9px] font-bold" :class="selectedDocId === getMap(doc, 'documentId') ? 'text-blue-100' : 'text-slate-400'">{{ formatDate(getMap(doc, 'date')) }}</span>
            </div>
            <p class="text-[10px] font-bold truncate" :class="selectedDocId === getMap(doc, 'documentId') ? 'text-blue-200' : 'text-blue-600'">{{ getMap(doc, 'supplier') || getMap(doc, 'warehouse') || 'N/A' }}</p>
            <div class="mt-2 flex items-center justify-between">
              <span class="text-[9px] px-1.5 py-0.5 rounded font-bold" :class="selectedDocId === getMap(doc, 'documentId') ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-600'">{{ getMap(doc, 'department') || getMap(doc, 'type') }}</span>
              <el-icon class="transform transition-all" :class="selectedDocId === getMap(doc, 'documentId') ? 'text-white' : 'text-slate-300 group-hover:text-blue-500'"><ArrowRight /></el-icon>
            </div>
          </div>
          <div v-if="!store.loading && store.pendingItems.length === 0" class="py-20 text-center opacity-30 italic text-sm">No pending items.</div>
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
                         <h2 class="text-2xl font-black text-slate-800 tracking-tighter uppercase italic">{{ getMap(selectedDoc, 'refNo') }}</h2>
                         <el-tag size="small" effect="plain" class="!bg-blue-50 !text-blue-600 !border-blue-200 font-bold">{{ getMap(selectedDoc, 'approvalStatus') || 'Pending Approval' }}</el-tag>
                      </div>
                      <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Type: {{ getMap(selectedDoc, 'type') }} | Date: {{ formatDate(getMap(selectedDoc, 'date')) }}</p>
                   </div>
                </div>
                <!-- Action Buttons -->
                <div class="flex gap-2">
                   <el-button-group>
                      <el-button size="small" class="!bg-green-600 !text-white !border-none" :disabled="selectedDoc.canApprove === false" @click="openActionModal('Approve')">Approve</el-button>
                      <el-button size="small" class="!bg-red-600 !text-white !border-none" :disabled="selectedDoc.canReject === false" @click="openActionModal('Reject')">Reject</el-button>
                      <el-button size="small" class="!bg-orange-500 !text-white !border-none" :disabled="selectedDoc.canSendBack === false" @click="openActionModal('SendBack')">Back</el-button>
                   </el-button-group>
                </div>
             </div>
             
             <!-- Master Info Stats -->
             <div class="grid grid-cols-4 gap-4 mt-6">
                <div class="bg-blue-50/50 p-3 rounded-xl border border-blue-100/50">
                    <span class="text-[9px] font-black text-blue-400 uppercase tracking-widest block mb-1">Party</span>
                    <span class="text-xs font-bold text-slate-700 truncate block">{{ getMap(selectedDoc, 'supplier') || getMap(selectedDoc, 'warehouse') || 'N/A' }}</span>
                </div>
                <div class="bg-blue-50/50 p-3 rounded-xl border border-blue-100/50">
                    <span class="text-[9px] font-black text-blue-400 uppercase tracking-widest block mb-1">Department</span>
                    <span class="text-xs font-bold text-slate-700 truncate block">{{ getMap(selectedDoc, 'department') || 'N/A' }}</span>
                </div>
                <div class="bg-blue-50/50 p-3 rounded-xl border border-blue-100/50">
                    <span class="text-[9px] font-black text-blue-400 uppercase tracking-widest block mb-1">Requested By</span>
                    <span class="text-xs font-bold text-slate-700 truncate block">{{ getMap(selectedDoc, 'requestedBy') || 'N/A' }}</span>
                </div>
                <div class="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100/50">
                    <span class="text-[9px] font-black text-emerald-400 uppercase tracking-widest block mb-1">Status</span>
                    <span class="text-xs font-black text-emerald-700 uppercase tracking-tighter">{{ getMap(selectedDoc, 'status') || 'N/A' }}</span>
                </div>
             </div>
          </div>

          <!-- Tabs -->
          <div class="flex-1 flex flex-col p-6 overflow-hidden">
             <el-tabs v-model="activeTab" class="approval-tabs flex-1 flex flex-col h-full overflow-hidden">
                <el-tab-pane label="ITEM DETAILS" name="items" class="h-full overflow-hidden flex flex-col">
                   <div v-loading="detailsLoading" class="flex-1 overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden custom-scroll mt-2">
                      <table class="min-w-full border-collapse text-[11px]">
                         <thead class="bg-[var(--table-header-bg)] font-black text-[var(--table-header-color)] uppercase tracking-tighter sticky top-0 z-10 border-b border-slate-100">
                            <tr>
                               <th class="p-3 text-center w-12">#</th>
                               <th class="p-3 text-center w-20">
                                   Approve
                                   <div class="mt-1">
                                       <el-checkbox v-model="selectAllApprove" :indeterminate="isApproveIndeterminate" @change="handleSelectAllApprove" />
                                   </div>
                               </th>
                               <th class="p-3 text-center w-20">
                                   Reject
                                   <div class="mt-1">
                                       <el-checkbox v-model="selectAllReject" :indeterminate="isRejectIndeterminate" @change="handleSelectAllReject" />
                                   </div>
                               </th>
                               <th class="p-3 text-left">Category / Group</th>
                               <th class="p-3 text-left">Code</th>
                               <th class="p-3 text-left">Item Name</th>
                               <th class="p-3 text-left">Warehouse / Rack</th>
                               <th class="p-3 text-left">Unit</th>
                               <th class="p-3 text-right">Qty</th>
                               <th class="p-3 text-right">Rate</th>
                               <th class="p-3 text-right">Amount</th>
                               <th class="p-3 text-center w-24">Status</th>
                               <th class="p-3 text-left">Remarks</th>
                            </tr>
                         </thead>
                          <tbody>
                             <tr v-for="(item, idx) in detailsData" :key="idx" 
                                class="border-b last:border-0 hover:bg-gray-50 transition-colors"
                                :class="{
                                  'bg-green-50': item.isApproved && item.alreadyApproved,
                                  '!bg-red-50': item.isRejected
                                }">
                               <td class="p-3 text-center text-slate-300 font-bold">{{ idx + 1 }}</td>
                               <td class="p-3 text-center">
                                   <el-checkbox 
                                      v-model="item.isApproved" 
                                      :disabled="isItemReadonly(item)"
                                      @change="onItemApproveChange(item)"
                                   />
                               </td>
                               <td class="p-3 text-center">
                                   <el-checkbox 
                                      v-model="item.isRejected" 
                                      :disabled="isItemReadonly(item)"
                                      @change="onItemRejectChange(item)"
                                   />
                               </td>
                               <td class="p-3">
                                   <div class="font-bold text-slate-700">{{ item.categoryName || '-' }}</div>
                                   <div class="text-[9px] text-slate-400">{{ item.groupName || '-' }}</div>
                               </td>
                               <td class="p-3 font-bold text-blue-600">{{ item.itemCode || 'N/A' }}</td>
                               <td class="p-3 text-slate-800 font-semibold">{{ item.itemName || 'N/A' }}</td>
                               <td class="p-3">
                                   <div class="font-medium text-slate-600">{{ item.warehouseName || '-' }}</div>
                                   <div class="text-[9px] text-slate-400">{{ item.rackName || '-' }}</div>
                               </td>
                               <td class="p-3 text-slate-500">{{ item.unitName || item.unit || 'N/A' }}</td>
                               <td class="p-3 text-right font-bold text-slate-700">{{ item.quantity || 0 }}</td>
                               <td class="p-3 text-right text-slate-500">{{ item.rate || 0 }}</td>
                               <td class="p-3 text-right font-black text-slate-800">{{ (item.quantity * item.rate).toFixed(2) }}</td>
                               <td class="p-3 text-center">
                                  <el-tag size="small" :type="getItemStatusTagType(item)" effect="plain" class="!text-[9px] !font-black">
                                    {{ getItemApprovalStatus(item) }}
                                  </el-tag>
                               </td>
                               <td class="p-3 text-slate-400 italic italic whitespace-normal break-words max-w-[200px]">{{ item.remarks || '-' }}</td>
                            </tr>
                            <tr v-if="!detailsData || detailsData.length === 0">
                                <td colspan="13" class="p-10 text-center text-gray-400 italic">No detailed items found.</td>
                            </tr>
                         </tbody>
                      </table>
                   </div>
                </el-tab-pane>
                <el-tab-pane label="APPROVAL HISTORY" name="history">
                   <div v-loading="historyLoading" class="approval-history-wrap h-full overflow-auto custom-scroll mt-2">
                      <ApprovalTimeline
                        v-if="selectedDoc"
                        :key="`${getMap(selectedDoc, 'type')}-${getMap(selectedDoc, 'documentId')}`"
                        :document-type="getMap(selectedDoc, 'type')"
                        :document-id="getMap(selectedDoc, 'documentId')"
                        :record="selectedTimelineRecord"
                      />
                      <div v-else class="text-center py-10 text-gray-400 italic">No history available.</div>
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
           <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Pick a pending document to review details and history</p>
        </div>
      </div>
    </div>

    <!-- Action Modal -->
    <el-dialog v-model="actionModal.open" :title="actionModal.title" width="90%" :style="{ maxWidth: '450px' }" destroy-on-close>
      <div class="p-2">
        <div class="mb-4 bg-gray-50 p-3 rounded border border-gray-100">
            <p class="text-xs uppercase font-bold text-gray-400 mb-1">Transaction</p>
            <p class="text-sm font-black text-blue-700">{{ actionModal.refNo }} <span class="ml-2 px-2 py-0.5 rounded bg-blue-100 text-blue-600 text-[10px]">{{ actionModal.typeName }}</span></p>
        </div>

        <el-form label-position="top">
            <el-form-item v-if="actionModal.action === 'Reassign'" label="Reassign To User" required>
                <el-select v-model="actionModal.reassignToUserId" placeholder="Select User" class="w-full" filterable>
                    <el-option v-for="u in userStore.users" :key="u.id" :label="u.username || u.name" :value="u.id" />
                </el-select>
            </el-form-item>

            <el-form-item v-if="actionModal.action === 'SendBack'" label="Send Back To Stage">
                <el-select v-model="actionModal.toStage" placeholder="Default: previous stage" class="w-full" clearable>
                    <el-option v-for="s in sendBackStageOptions" :key="s.level" :label="`Stage ${s.level}`" :value="s.level" />
                </el-select>
            </el-form-item>

            <el-form-item label="Remarks" :required="isRemarksRequired">
                <el-input 
                    v-model="actionModal.remarks" 
                    type="textarea" 
                    :rows="3" 
                    placeholder="Enter remarks..." 
                />
                <p v-if="actionModal.error" class="text-xs text-red-500 font-bold mt-1">{{ actionModal.error }}</p>
            </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="actionModal.open = false">Cancel</el-button>
        <el-button 
          :class="actionModal.btnClass" 
          class="!text-white !border-none font-bold" 
          :loading="store.submitting"
          @click="submitAction"
        >
          Confirm {{ actionModal.action }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useCommonApprovalStore } from '@/stores/commonApprovalStore'
import { useUserStore } from '@/stores/user/userStore'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { useSupplierStore } from '@/stores/inventory/setup/supplierStore'
import { useWarehouseStore } from '@/stores/inventory/setup/warehouseStore'
import { ArrowRight, Document, Check } from '@element-plus/icons-vue'
import commonApprovalService from '@/services/commonApprovalService'
import ApprovalTimeline from '@/components/approval/ApprovalTimeline.vue'
import toastr from 'toastr'
import Swal from 'sweetalert2'

const store = useCommonApprovalStore()
const userStore = useUserStore()
const departmentStore = useDepartmentStore()
const supplierStore = useSupplierStore()
const warehouseStore = useWarehouseStore()

const activeTab = ref('items')
const dateRange = ref([])
const selectedDoc = ref(null)
const selectedDocId = ref(null)

const detailsLoading = ref(false)
const detailsData = ref([])
const historyLoading = ref(false)
const historyList = ref([])

const selectAllApprove = ref(false)
const selectAllReject = ref(false)

const isItemReadonly = (item = {}) => !!(item.alreadyApproved || item.alreadyRejected)
const isItemActionable = (item = {}) => !isItemReadonly(item)

const getItemApprovalStatus = (item = {}) => {
  if (item.alreadyApproved) return 'Approved'
  if (item.alreadyRejected) return 'Rejected'
  if (item.isApproved) return 'Approve'
  if (item.isRejected) return 'Reject'
  return 'Pending'
}

const getItemStatusTagType = (item = {}) => {
  if (item.alreadyApproved || item.isApproved) return 'success'
  if (item.alreadyRejected || item.isRejected) return 'danger'
  return 'warning'
}

const isApproveIndeterminate = computed(() => {
  const checkable = detailsData.value.filter(isItemActionable)
  if (checkable.length === 0) return false
  const approvedCount = checkable.filter(i => i.isApproved).length
  return approvedCount > 0 && approvedCount < checkable.length
})

const isRejectIndeterminate = computed(() => {
  const checkable = detailsData.value.filter(isItemActionable)
  if (checkable.length === 0) return false
  const rejectedCount = checkable.filter(i => i.isRejected).length
  return rejectedCount > 0 && rejectedCount < checkable.length
})

const actionModal = reactive({ 
    open: false, action: '', title: '', btnClass: '', 
    remarks: '', error: '', refNo: '', typeName: '',
    approvalId: null, documentId: null, type: '', reassignToUserId: null,
    currentLevel: 1, toStage: null
})

const isRemarksRequired = computed(() => ['Reject', 'SendBack', 'Reassign'].includes(actionModal.action))
const defaultSendBackStage = computed(() => Math.max(Number(actionModal.currentLevel || 1) - 1, 1))
const sendBackStageOptions = computed(() => Array.from(
  { length: Math.max(Number(actionModal.currentLevel || 1) - 1, 0) },
  (_, idx) => ({ level: idx + 1 })
))

const showDepartmentFilter = computed(() => ['PR', 'SR', 'IS'].includes(store.filters.TransactionType))
const showSupplierFilter = computed(() => ['PO', 'MR', 'MRR', 'QC'].includes(store.filters.TransactionType))

const selectedTimelineRecord = computed(() => {
  if (!selectedDoc.value) return {}

  return {
    ...selectedDoc.value,
    refNo: getMap(selectedDoc.value, 'refNo'),
    transactionNo: getMap(selectedDoc.value, 'refNo'),
    transactionDate: getMap(selectedDoc.value, 'date'),
    departmentName: getMap(selectedDoc.value, 'department'),
    requestedByName: getMap(selectedDoc.value, 'requestedBy'),
    supplierName: getMap(selectedDoc.value, 'supplier'),
    warehouseName: getMap(selectedDoc.value, 'warehouse'),
    items: detailsData.value,
    history: historyList.value,
  }
})

const normalizeTypeCode = (type) => {
  const value = String(type || '').trim().toUpperCase()
  return value === 'MR' ? 'MRR' : value
}

const getTypeCode = (type = {}) => normalizeTypeCode(type.transactionType ?? type.TransactionType ?? type.type ?? type.Type)
const getTypeName = (type = {}) => type.transactionName ?? type.TransactionName ?? type.name ?? type.Name ?? 'N/A'

const departmentOptions = computed(() => {
  return departmentStore.departments.map((d) => ({
    id: d.id || d.Id || d.departmentId,
    name: d.name || d.Name || d.departmentName || 'N/A'
  })).filter((d) => d.id)
})

const supplierOptions = computed(() => {
  return supplierStore.suppliers.map((s) => ({
    id: s.id || s.Id || s.supplierId,
    name: s.name || s.Name || s.supplierName || 'N/A'
  })).filter((s) => s.id)
})

const warehouseOptions = computed(() => {
  return warehouseStore.warehouses.map((w) => ({
    id: w.id || w.Id || w.warehouseId,
    name: w.name || w.Name || w.warehouseName || 'N/A'
  })).filter((w) => w.id)
})

const getMap = (row, field) => {
  if (!row) return ''
    const map = {
    approvalId: ['transactionApprovalId', 'TransactionApprovalId', 'approvalId', 'masterId', 'id'],
    documentId: ['documentId', 'DocumentId', 'transactionPKId', 'transactionPkid', 'TransactionPKId', 'TransactionPkid', 'transactionId', 'TransactionId', 'refId', 'RefId', 'pkid', 'PKId', 'id', 'Id'],
    type: ['transactionType', 'TransactionType', 'type', 'Type'],
    refNo: ['refNo', 'RefNo', 'referenceNo', 'ReferenceNo', 'transactionNo', 'TransactionNo', 'no', 'No'],
    date: ['date', 'Date', 'transactionDate', 'TransactionDate', 'requisitionDate', 'RequisitionDate', 'entryDate', 'EntryDate', 'createdDate', 'CreatedDate'],
    department: ['departmentName', 'DepartmentName', 'DeptName'],
    supplier: ['supplierName', 'partyName', 'PartyName', 'SupplierName', 'partyCode', 'PartyCode'],
    warehouse: ['warehouseName', 'WarehouseName'],
    requestedBy: ['requestedByName', 'RequestedByName', 'originator', 'Originator', 'requestedBy'],
    status: ['status', 'Status', 'approvalStatus', 'ApprovalStatus'],
    approvalStatus: ['approvalStatusTitle', 'approvalStatus', 'approvalStatusName'],
    currentLevel: ['currentLevel', 'CurrentLevel', 'approvalStage', 'ApprovalStage']
  }
  const keys = map[field] || []
  for (const k of keys) {
    if (row[k] !== undefined && row[k] !== null) {
      return field === 'type' ? normalizeTypeCode(row[k]) : row[k]
    }
  }
  return ''
}

const formatDate = (d) => {
  if (!d) return 'N/A'
  try { return new Date(d).toLocaleDateString() } catch { return d }
}

const formatKey = (k) => k.replace(/([A-Z])/g, ' $1').toUpperCase()

const onSearch = () => {
  selectedDoc.value = null
  selectedDocId.value = null
  store.fetchPending(1)
}

const selectDoc = async (doc) => {
  selectedDoc.value = doc
  selectedDocId.value = getMap(doc, 'documentId')
  activeTab.value = 'items'
  
  detailsLoading.value = true
  historyLoading.value = true
  detailsData.value = []
  historyList.value = []
  
  try {
    const type = getMap(doc, 'type')
    const id = getMap(doc, 'documentId')
    const [detailsRes, historyRes] = await Promise.all([
      commonApprovalService.getApprovalDetails(type, id),
      commonApprovalService.getApprovalHistory(type, id)
    ])
    const data = detailsRes.data?.data || detailsRes.data
    if (data) {
      detailsData.value = (data.items || []).map(item => {
        const isApprovedFromDb = !!(item.isApproved || item.IsApproved)
        const isRejectedFromDb = !!(item.isRejected || item.IsRejected)
        return {
          ...item,
          isApproved: isApprovedFromDb,
          isRejected: isRejectedFromDb,
          alreadyApproved: isApprovedFromDb,
          alreadyRejected: isRejectedFromDb
        }
      })
      updateSelectAllStates()
    }
    historyList.value = historyRes.data?.data || historyRes.data || []
  } catch (err) {
    console.error('Error loading details:', err)
    toastr.error("Failed to load details")
  } finally {
    detailsLoading.value = false
    historyLoading.value = false
  }
}

const onItemApproveChange = (item) => {
  if (item.isApproved) item.isRejected = false
  updateSelectAllStates()
}

const onItemRejectChange = (item) => {
  if (item.isRejected) item.isApproved = false
  updateSelectAllStates()
}

const updateSelectAllStates = () => {
  const checkableItems = detailsData.value.filter(isItemActionable)
  if (checkableItems.length === 0) {
    selectAllApprove.value = false
    selectAllReject.value = false
    return
  }

  selectAllApprove.value = checkableItems.every(i => i.isApproved)
  selectAllReject.value = checkableItems.every(i => i.isRejected)
}

const handleSelectAllApprove = (val) => {
  detailsData.value.forEach(item => {
    if (isItemActionable(item)) {
      item.isApproved = val
      if (val) item.isRejected = false
    }
  })
  selectAllReject.value = false
}

const handleSelectAllReject = (val) => {
  detailsData.value.forEach(item => {
    if (isItemActionable(item)) {
      item.isRejected = val
      if (val) item.isApproved = false
    }
  })
  selectAllApprove.value = false
}

const fetchHistory = async () => {
    if (!selectedDoc.value) return
    historyLoading.value = true
    historyList.value = []
    try {
        const type = getMap(selectedDoc.value, 'type')
        const id = getMap(selectedDoc.value, 'documentId')
        const res = await commonApprovalService.getApprovalHistory(type, id)
        historyList.value = Array.isArray(res.data) ? res.data : (res.data?.data || [])
    } catch {
        toastr.error("Failed to load history")
    } finally {
        historyLoading.value = false
    }
}

const getActionTagType = (action) => {
    if (!action) return 'info'
    const a = action.toLowerCase()
    if (a.includes('approve')) return 'success'
    if (a.includes('reject')) return 'danger'
    if (a.includes('hold')) return 'warning'
    if (a.includes('forward')) return 'primary'
    return 'info'
}

const getActionTimelineType = (action) => {
    if (!action) return 'primary'
    const a = action.toLowerCase()
    if (a.includes('approve')) return 'success'
    if (a.includes('reject')) return 'danger'
    if (a.includes('hold')) return 'warning'
    return 'primary'
}

const toApiAction = (action) => {
  const value = String(action || '').toUpperCase()
  if (value === 'APPROVE') return 'APPROVE'
  if (value === 'REJECT') return 'REJECT'
  if (value === 'SENDBACK' || value === 'BACK') return 'RETURN'
  return value
}

const openActionModal = (action) => {
    if (!selectedDoc.value) return
    actionModal.action = action
    actionModal.remarks = ''
    actionModal.error = ''
    actionModal.reassignToUserId = null
    actionModal.toStage = null
    actionModal.refNo = getMap(selectedDoc.value, 'refNo')
    actionModal.typeName = getMap(selectedDoc.value, 'type')
    actionModal.approvalId = getMap(selectedDoc.value, 'approvalId')
    actionModal.documentId = getMap(selectedDoc.value, 'documentId')
    actionModal.type = getMap(selectedDoc.value, 'type')
    actionModal.currentLevel = Number(getMap(selectedDoc.value, 'currentLevel') || 1)

    const configs = {
        Approve: { title: 'Approve Transaction', btn: '!bg-green-600' },
        Reject: { title: 'Reject Transaction', btn: '!bg-red-600' },
        SendBack: { title: 'Send Back Transaction', btn: '!bg-orange-500' },
        Reassign: { title: 'Reassign Transaction', btn: '!bg-blue-600' }
    }
    const c = configs[action]
    actionModal.title = c.title
    actionModal.btnClass = c.btn
    actionModal.open = true
}

const submitAction = async () => {
    const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'আপনি কি এই data save করতে চান?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
    })

    if (!result.isConfirmed) return

    if (isRemarksRequired.value && !actionModal.remarks.trim()) {
        actionModal.error = 'Remarks are required for this action'
        return
    }
    if (actionModal.action === 'Reassign' && !actionModal.reassignToUserId) {
        actionModal.error = 'Please select a user'
        return
    }

    const actionableItems = detailsData.value.filter(isItemActionable)
    const anyChecked = actionableItems.some(item => item.isApproved || item.isRejected)
    const apiAction = toApiAction(actionModal.action)

    let finalItems = actionableItems
      .filter(item => item.isApproved || item.isRejected)
      .map(item => ({
        id: item.transactionDetailId || item.id,
        documentDetailId: item.documentDetailId || null,
        transactionDetailId: item.transactionDetailId || item.id,
        isApproved: item.isApproved || false,
        isRejected: item.isRejected || false,
        remarks: actionModal.remarks || '',
        rejectRemarks: item.isRejected ? actionModal.remarks : null
    }))

    // Rule 15 & 17: If nothing checked, master action applies to all
    if (!anyChecked) {
        if (apiAction === 'APPROVE') {
            finalItems = actionableItems.map(item => ({
                id: item.transactionDetailId || item.id,
                documentDetailId: item.documentDetailId || null,
                transactionDetailId: item.transactionDetailId || item.id,
                isApproved: true, 
                isRejected: false, 
                remarks: actionModal.remarks || '',
                rejectRemarks: null
            }))
        } else if (apiAction === 'REJECT') {
            finalItems = actionableItems.map(item => ({
                id: item.transactionDetailId || item.id,
                documentDetailId: item.documentDetailId || null,
                transactionDetailId: item.transactionDetailId || item.id,
                isApproved: false, 
                isRejected: true, 
                remarks: actionModal.remarks || '',
                rejectRemarks: actionModal.remarks
            }))
        }
    }

    const payload = {
        type: actionModal.type,
        transactionId: actionModal.documentId,
        action: apiAction,
        remarks: actionModal.remarks || '',
        toUserId: actionModal.action === 'Reassign' ? actionModal.reassignToUserId : null,
        toStage: actionModal.action === 'SendBack'
          ? (actionModal.toStage || defaultSendBackStage.value)
          : null,
        attachmentPath: null,
        items: finalItems
    }

    try {
        await store.submitAction(payload)
        actionModal.open = false
        selectedDoc.value = null
        selectedDocId.value = null
        onSearch()
    } catch (err) {
        console.error(err)
    }
}

const ensureDefaultTransactionType = () => {
  if (store.filters.TransactionType || !store.types.length) return
  const firstType = store.types[0]
  if (firstType) {
    const code = getTypeCode(firstType)
    if (code) store.filters.TransactionType = code
  }
}

onMounted(async () => {
    await store.fetchTypes()
    ensureDefaultTransactionType()
    
    departmentStore.fetchDepartments(1)
    supplierStore.fetchSuppliers(1)
    warehouseStore.fetchWarehouses(1)
    userStore.pagination.per_page = 1000
    userStore.fetchUsers()
    onSearch()
})

watch(dateRange, (range) => {
  store.filters.FromDate = Array.isArray(range) && range[0] ? range[0] : ''
  store.filters.ToDate = Array.isArray(range) && range[1] ? range[1] : ''
  onSearch()
})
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
</style>
