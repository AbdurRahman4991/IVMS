<template>
  <div class="mob qc-form pb-10">
    <!-- Action Header (Premium Standard Style) -->
    <div class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm border border-gray-200">
      <div class="flex items-center gap-3">
        <el-tooltip content="Back to List" placement="top">
          <el-button circle @click="$router.push('/quality-control-lists')" size="small" class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
        </el-tooltip>
        <div>
          <h1 class="text-xl font-bold text-gray-800 tracking-tight">Quality Control (QC)</h1>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Laboratory Inspection Log</p>
        </div>
      </div>
      <div class="flex gap-2">
        <el-tooltip content="Save Quality Control" placement="top">
          <el-button 
            v-if="isEdit"
            v-can:edit="'qualityControlToolStripMenuItem'"
            size="small" 
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold" 
            @click="handleSave('Verified')" 
            :loading="saving"
          >Update</el-button>
          <el-button 
            v-else
            v-can:add="'qualityControlToolStripMenuItem'"
            size="small" 
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold" 
            @click="handleSave('Verified')" 
            :loading="saving"
          >Save</el-button>
        </el-tooltip>
        <el-tooltip content="Cancel and Go Back" placement="top">
          <el-button size="small" class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] shadow-sm" @click="$router.push('/quality-control-lists')">Cancel</el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- QC Header Grid (bg-[#c0d5e8]) -->
    <div class="bg-[var(--form-header-bg)] p-4 rounded border border-gray-400 shadow-inner mb-4">
      <el-form :model="form"  :rules="rules" ref="formRef"  label-position="left" label-width="110px" size="small" class="dense-form">
        <el-row :gutter="15">
          <!-- Column 1: Core Info -->
          <el-col :span="6">
            <el-form-item label="Inv. Cost Center:">
              <el-select v-model="form.cost_center_id" class="w-full" filterable placeholder="--Select--" :disabled="isMasterReadonly">
                <el-option v-for="c in costCenters" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="QC Date:" prop="date">
              <el-date-picker v-model="form.date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" :disabled="isMasterReadonly" />
            </el-form-item>
            <p v-if="store.errors?.date" class="text-xs text-red-500 mt-1">{{ store.errors.date[0] }} </p>
            <el-form-item label="QC Ref No:" prop="qc_no" >
              <el-input v-model="form.qc_no" placeholder="QC-953/25" class="compact-input" readonly />
            </el-form-item>
            <p v-if="store.errors?.qc_no" class="text-xs text-red-500 mt-1">{{ store.errors.qc_no[0] }} </p>
            <el-form-item label="MRR Ref No:">
              <el-select v-model="form.mrr_id" class="w-full" filterable placeholder="Select MRR No" @change="onMRRChange" :disabled="isMasterReadonly">
                 <el-option v-for="m in pendingMRRs" :key="m.id" :label="m.mrr_no" :value="m.id" />
              </el-select>
            </el-form-item>
          </el-col>

          <!-- Column 2: Pending QC List (Smarter Searchable Table) -->
          <el-col :span="12">
            <fieldset class="border border-blue-400 p-1 rounded bg-white/60 h-full shadow-sm">
              <legend class="px-1">
                <span class="item-list-header">
                  <span class="item-list-title-box text-xs font-bold text-blue-800 uppercase bg-white border border-blue-400 rounded">Pending QC List</span>
                  <span class="reference-type-box bg-white border border-blue-400 rounded flex items-center px-1">
                    <span class="legend-reference-label">Ref Type</span>
                    <el-select v-model="form.ref_type" class="reference-type-select" placeholder="--Select--" size="small" disabled>
                      <el-option label="Material Received" value="Material Received" />
                    </el-select>
                  </span>
                </span>
              </legend>
              <div class="flex flex-col h-full mt-1">
                <div class="flex gap-1 mb-1">
                  <el-input v-model="pendingSearch" placeholder="Search by MRR No..." size="mini" clearable class="!h-5 text-[10px]" @keyup.enter="fetchPendingMRRs(1)" @clear="fetchPendingMRRs(1)">
                    <template #prefix><el-icon class="!text-[10px]"><Search /></el-icon></template>
                  </el-input>
                  <el-popover placement="bottom-end" width="420" trigger="click">
                    <template #reference>
                      <el-button size="small" class="!h-5 !px-2 !text-[10px] font-bold">
                        <el-icon><Filter /></el-icon>
                      </el-button>
                    </template>
                    <div class="grid grid-cols-2 gap-2">
                      <el-date-picker v-model="pendingFilters.FromDate" type="date" placeholder="From" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" size="small" class="!w-full" />
                      <el-date-picker v-model="pendingFilters.ToDate" type="date" placeholder="To" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" size="small" class="!w-full" />
                      <el-select v-model="pendingFilters.DepartmentId" placeholder="Department" size="small" clearable filterable :loading="lookupLoading" class="!w-full">
                        <el-option v-for="department in pendingDepartmentOptions" :key="department.id" :label="department.name" :value="department.id" />
                      </el-select>
                      <el-select v-model="pendingFilters.OriginatorId" placeholder="Originator" size="small" clearable filterable :loading="lookupLoading" class="!w-full">
                        <el-option v-for="user in pendingOriginatorOptions" :key="user.id" :label="user.name" :value="user.id" />
                      </el-select>
                      <div class="flex gap-1 justify-end">
                        <el-button size="small" @click="resetPendingFilters">Reset</el-button>
                        <el-button size="small" type="primary" @click="fetchPendingMRRs(1)">Filter</el-button>
                      </div>
                    </div>
                  </el-popover>
                </div>
                <div class="max-h-[95px] overflow-auto border border-slate-300 rounded overflow-hidden" v-loading="pendingLoading">
                   <table class="min-w-full border-collapse text-[10px] bg-white">
                      <thead class="bg-blue-50 font-black sticky top-0 z-10 border-b border-blue-100 text-blue-900 uppercase tracking-tighter">
                         <tr>
                            <th class="p-1 text-left border-r border-slate-200">MRR No</th>
                            <th class="p-1 text-left border-r border-slate-200">Challan</th>
                            <th class="p-1 text-left border-r border-slate-200">Date</th>
                            <th class="p-1 text-center">Status</th>
                         </tr>
                      </thead>
                      <tbody>
                         <tr v-for="m in pendingMRRs" :key="m.id" 
                             class="hover:bg-blue-50 cursor-pointer border-b border-slate-100 last:border-none transition-colors"
                             :class="{'!bg-blue-600 !text-white font-bold': form.mrr_id === m.id}"
                             @click="toggleMRRSelection(m)">
                            <td class="p-1 border-r border-slate-200">{{ m.mrr_no }}</td>
                            <td class="p-1 border-r border-slate-200 truncate max-w-[80px]">{{ m.challan_no }}</td>
                            <td class="p-1 border-r border-slate-200 text-center">{{ m.date }}</td>
                            <td class="p-1 text-center">
                               <span :class="form.mrr_id === m.id ? 'text-white' : 'text-blue-500'" class="font-bold">{{ m.status }}</span>
                            </td>
                         </tr>
                         <tr v-if="pendingMRRs.length === 0">
                            <td colspan="4" class="p-4 text-center text-slate-400 italic">No matches found.</td>
                         </tr>
                      </tbody>
                   </table>
                </div>
                <div class="flex justify-end mt-1">
                  <el-pagination
                    small
                    layout="prev, pager, next"
                    :total="pendingPagination.total"
                    :current-page="pendingPagination.pageNumber"
                    :page-size="pendingPagination.pageSize"
                    @current-change="fetchPendingMRRs"
                  />
                </div>
              </div>
            </fieldset>
          </el-col>

          <!-- Column 3: Status & Remarks -->
          <el-col :span="6">
            <el-form-item label="Status:" prop="status">
              <el-select v-model="form.status" class="w-full" size="small">
                 <el-option label="Open" value="Open" />
                 <el-option label="Partial" value="Partial" />
                 <el-option label="Closed" value="Closed" />
              </el-select>
            </el-form-item>
            <p v-if="store.errors?.status" class="text-xs text-red-500 mt-1">{{ store.errors.status[0] }} </p>  
            <el-form-item label="Remarks:">
              <el-input v-model="form.remarks" type="textarea" :rows="3" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Detailed Table -->
    <div class="bg-white p-1 border border-gray-300 rounded shadow-sm">
      <div v-if="selectedItemIndex !== null" class="grid grid-cols-12 gap-2 p-2 mb-1 bg-blue-50 border border-blue-100 rounded text-[11px]">
        <el-input v-model="itemForm.code" size="small" class="col-span-1 compact-input" placeholder="Code" readonly />
        <el-input v-model="itemForm.item_name" size="small" class="col-span-2 compact-input" placeholder="Item" readonly />
        <el-input v-model="itemForm.category_name" size="small" class="col-span-1 compact-input" placeholder="Category" readonly />
        <el-input v-model="itemForm.group_name" size="small" class="col-span-1 compact-input" placeholder="Group" readonly />
        <el-input v-model="itemForm.unit_name" size="small" class="col-span-1 compact-input" placeholder="Unit" readonly />
        <el-input v-model="itemForm.warehouse_name" size="small" class="col-span-1 compact-input" placeholder="Warehouse" />
        <el-input v-model="itemForm.rack_name" size="small" class="col-span-1 compact-input" placeholder="Rack" />
        <el-input v-model="itemForm.batch" size="small" class="col-span-1 compact-input" placeholder="Batch" />
        <el-input :model-value="Number(itemForm.mrr_qty || 0).toFixed(3)" size="small" class="col-span-1 compact-input" placeholder="MRQty" readonly />
        <el-input :model-value="Number(itemForm.prev_qc_qty || 0).toFixed(3)" size="small" class="col-span-1 compact-input" placeholder="Prev QC" readonly />
        <el-input :model-value="Number(itemForm.pending_qty || 0).toFixed(3)" size="small" class="col-span-1 compact-input" placeholder="Pending" readonly />
        <el-input-number v-model="itemForm.accept_qty" :min="0" :max="itemForm.pending_qty" size="small" class="col-span-1 !w-full" controls-position="right" @change="onEditAcceptChange" />
        <el-input-number v-model="itemForm.reject_qty" :min="0" :max="itemForm.pending_qty" size="small" class="col-span-1 !w-full" controls-position="right" @change="onEditRejectChange" />
        <el-input v-model="itemForm.reason" size="small" class="col-span-9 compact-input" placeholder="Reasons" />
        <div class="col-span-3 flex gap-1 justify-end">
          <el-button size="small" type="primary" @click="updateSelectedItem">Update</el-button>
          <el-button size="small" @click="clearItemEdit">Clear</el-button>
        </div>
      </div>
      <div class="max-h-[400px] overflow-auto" v-loading="itemsLoading">
        <table class="min-w-full border-collapse text-[11px]">
          <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] font-bold select-none sticky top-0 z-10">
            <tr>
              <th class="th w-[80px]">Code</th>
              <th class="th w-[75px] text-center">Status</th>
              <th class="th">Item</th>
              <th class="th w-[50px]">Unit</th>
              <th class="th w-[100px]">Ware House</th>
              <th class="th w-[80px]">Rack</th>
              <th class="th w-[80px]">Batch</th>
              <th class="th w-[80px] text-right">MRQty</th>
              <th class="th w-[80px] text-right">Prev QC Qty</th>
              <th class="th w-[80px] text-right">Pending Qty</th>
              <th class="th w-[90px] text-right">Accept Qty</th>
              <th class="th w-[90px] text-right">Reject Qty</th>
              <th class="th w-[150px]">Reasons</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in form.items" :key="idx" 
                class="hover:bg-blue-50 cursor-pointer transition-colors" 
                :class="[
                  selectedItemIndex === idx ? '!bg-blue-50 outline outline-1 outline-blue-300' : '',
                  rowClass(item)
                ]" 
                @click="selectItemRow(item, idx)">
              <td class="td font-bold text-blue-700 bg-blue-50/30">{{ item.code }}</td>
              <td class="td text-center">
                  <span v-if="isRejectedDetail(item)" class="px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Rejected</span>
                  <span v-else-if="isApprovedDetail(item)" class="px-1.5 py-0.5 rounded bg-green-600 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Approved</span>
                  <span v-else class="px-1.5 py-0.5 rounded bg-yellow-500 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Pending</span>
              </td>
              <td class="td font-bold text-slate-700">{{ item.item_name }}</td>
              <td class="td text-center">{{ item.unit_name }}</td>
              <td class="td">{{ item.warehouse_name }}</td>
              <td class="td">{{ item.rack_name }}</td>
              <td class="td"><el-input v-model="item.batch" size="small" class="compact-input" /></td>
              <td class="td text-right font-bold">{{ Number(item.mrr_qty || 0).toFixed(3) }}</td>
              <td class="td text-right">{{ Number(item.prev_qc_qty || 0).toFixed(4) }}</td>
              <td class="td text-right font-bold text-blue-600">{{ Number(item.pending_qty || 0).toFixed(4) }}</td>
              <td class="td text-center p-0">
                <el-input-number v-model="item.accept_qty" :min="0" :max="item.pending_qty" size="small" controls-position="right" class="!w-full border-none" @change="onRowAcceptChange(item)" />
              </td>
              <td class="td text-center p-0">
                <el-input-number v-model="item.reject_qty" :min="0" :max="item.pending_qty" size="small" controls-position="right" class="!w-full border-none" @change="onRowRejectChange(item)" />
              </td>
              <td class="td p-0">
                <el-input v-model="item.reason" size="small" class="compact-input" placeholder="Reasons..." />
              </td>
            </tr>
            <tr v-if="form.items.length === 0">
              <td colspan="12" class="td text-center text-gray-400 py-20 bg-gray-50 italic font-bold">{{ emptyItemsMessage }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useQCStore } from '@/stores/inventory/transaction/qcStore'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { useUserStore } from '@/stores/user/userStore'
import { ArrowLeft, Search, Filter } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { issueReturnRules } from '@/validation/Rules'
import { ElMessage } from 'element-plus'
import { showApiError } from '@/utils/errorHandler'
import { markRejectedItemEdited, buildApprovalResetFields, resetEditedRejectedItems } from '@/utils/approvalReset'
import Swal from 'sweetalert2'

const router = useRouter()
const route = useRoute()
const store = useQCStore()
const departmentStore = useDepartmentStore()
const userStore = useUserStore()
const saving = ref(false)
const isEdit = computed(() => !!route.params.id)
const isMasterReadonly = computed(() => isEdit.value && form.items.some(item => item.isApproved || item.isRejected))

const isApprovedDetail = (item = {}) => [true, 'true', 'True', 1, '1', 'Approved', 'approved'].includes(item.isApproved || item.IsApproved)

const toApprovalStatusValue = (value) => {
  if ([true, 'true', 'True', 1, '1', 'Approved', 'approved'].includes(value)) return 1
  if ([2, '2', 'Partial Approved', 'partial approved', 'Partial', 'partial'].includes(value)) return 2
  return 0
}
const isRejectedDetail = (item = {}) => [true, 'true', 'True', 1, '1', 'Rejected', 'rejected'].includes(item.isRejected || item.IsRejected)

const rowClass = (item) => {
    if (isRejectedDetail(item)) return 'bg-red-100 border-l-4 border-red-500'
    if (isApprovedDetail(item)) return 'bg-green-50 border-l-4 border-green-500'
    return ''
}
const rules = issueReturnRules

const pendingSearch = ref('')
const costCenters = ref([{ id: 1, name: 'Aman Group QC Lab' }])
const pendingMRRs = ref([])
const pendingLoading = ref(false)
const itemsLoading = ref(false)
const lookupLoading = ref(false)
const pendingPagination = reactive({
  pageNumber: 1,
  pageSize: 10,
  total: 0,
})
const pendingFilters = reactive({
  FromDate: '',
  ToDate: '',
  DepartmentId: '',
  OriginatorId: '',
})
const selectedMRR = ref(null)
const selectedItemIndex = ref(null)
const itemForm = reactive({})

const form = reactive({
  id: null,
  cost_center_id: null,
  date: dayjs().format('YYYY-MM-DD'),
  qc_no: 'QC-953/25',
  mrr_id: null,
  invMrrId: null,
  status: 'Open',
  remarks: '',
  cancel_reason: '',
  ref_type: 'Material Received',
  invGateInfoId: 0,
  qualityController: '',
  attachment: '',
  isApproved: false,
  approvedBy: 0,
  approvedDate: null,
  approvedRemarks: '',
  qcstatus: 0,
  isCancelled: false,
  cancelReason: '',
  isClose: false,
  closeReason: '',
  items: []
})

const firstValue = (source = {}, keys = []) => {
  for (const key of keys) {
    if (source[key] !== null && source[key] !== undefined && source[key] !== '') return source[key]
  }
  return null
}

const toNumber = (value, fallback = 0) => {
  const number = Number(value)
  return Number.isFinite(number) ? number : fallback
}

const numberOrZero = (value) => {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

const numberOrNull = (value) => {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

const stringOrEmpty = (value) => {
  if (value === null || value === undefined) return ''
  return String(value)
}

const toIsoDate = (value) => {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

const formatDisplayDate = (value) => {
  if (!value) return ''
  const parsed = dayjs(value)
  return parsed.isValid() ? parsed.format('DD/MM/YYYY') : stringOrEmpty(value)
}

const statusToId = (value) => {
  if (value === null || value === undefined || value === '') return 0
  if (typeof value === 'number') return value
  const normalized = String(value).trim().toLowerCase()
  if (normalized === 'partial') return 1
  if (normalized === 'closed' || normalized === 'close') return 2
  return 0
}

const statusFromId = (value) => {
  const id = numberOrZero(value)
  if (id === 1) return 'Partial'
  if (id === 2) return 'Closed'
  return 'Open'
}

const normalizeLookupId = (value) => {
  if (value === null || value === undefined || value === '') return null
  return String(value)
}

const normalizeDepartmentOption = (item = {}) => ({
  id: firstValue(item, ['id', 'Id', 'departmentId', 'DepartmentId']),
  name: firstValue(item, ['name', 'Name', 'departmentName', 'DepartmentName', 'deptName', 'DeptName']) || '',
})

const normalizeUserOption = (item = {}) => {
  const firstName = firstValue(item, ['firstName', 'FirstName'])
  const lastName = firstValue(item, ['lastName', 'LastName'])
  const fullName = [firstName, lastName].filter(Boolean).join(' ')
  return {
    id: firstValue(item, ['id', 'Id', 'userId', 'UserId']),
    name: firstValue(item, ['name', 'Name', 'fullName', 'FullName', 'userName', 'UserName', 'username', 'Username']) || fullName || '',
  }
}

const normalizePendingMRR = (item = {}) => ({
  ...item,
  id: firstValue(item, ['id', 'Id']),
  transNo: firstValue(item, ['transNo', 'TransNo']) || '',
  transType: firstValue(item, ['transType', 'TransType']),
  departmentId: firstValue(item, ['departmentId', 'DepartmentId']),
  originatorId: firstValue(item, ['originatorId', 'OriginatorId', 'createdBy', 'CreatedBy']),
  originator: firstValue(item, ['originator', 'Originator', 'originatorName', 'OriginatorName']) || '',
  refCode: firstValue(item, ['refCode', 'RefCode']),
  remarks: firstValue(item, ['remarks', 'Remarks']) || '',
  mrr_no: firstValue(item, ['transNo', 'TransNo']) || '',
  challan_no: firstValue(item, ['refCode', 'RefCode', 'remarks', 'Remarks']) || '',
  date: formatDisplayDate(firstValue(item, ['date', 'Date'])),
  rawDate: firstValue(item, ['date', 'Date']),
  status: firstValue(item, ['status', 'Status']) || '',
})

const extractDetailRows = (source = {}) => {
  const direct = firstValue(source, ['items', 'Items', 'details', 'Details', 'invQualityControlDetails', 'InvQualityControlDetails'])
  if (Array.isArray(direct)) return direct

  const nested = firstValue(source, ['qualityControl', 'QualityControl', 'header', 'Header', 'master', 'Master', 'record', 'Record', 'item', 'Item'])
  if (!nested || typeof nested !== 'object') return []

  const nestedRows = firstValue(nested, ['items', 'Items', 'details', 'Details', 'invQualityControlDetails', 'InvQualityControlDetails'])
  return Array.isArray(nestedRows) ? nestedRows : []
}

const normalizeApprovedMRRItem = (item = {}) => {
  const mrrId = firstValue(item, ['mrrId', 'MrrId', 'invMrrId', 'InvMrrId', 'referenceId', 'ReferenceId']) || form.mrr_id
  const mrrDetailId = firstValue(item, ['mrrDetailId', 'MrrDetailId', 'invMrrDetailId', 'InvMrrDetailId', 'referenceDetailId', 'ReferenceDetailId', 'id', 'Id'])
  const mrQty = toNumber(firstValue(item, ['mrrQty', 'MrrQty', 'mrQty', 'MrQty', 'quantity', 'Quantity', 'receivedQuantity', 'ReceivedQuantity']), 0)
  const prevQcQty = toNumber(firstValue(item, ['prevQcQty', 'PrevQcQty', 'alreadyQCQty', 'AlreadyQCQty', 'alreadyQcQty', 'qcQty', 'QcQty']), 0)
  const pendingQty = toNumber(firstValue(item, ['pendingQty', 'PendingQty', 'openQty', 'OpenQty']), Math.max(mrQty - prevQcQty, 0))
  const itemId = firstValue(item, ['invItemId', 'InvItemId', 'itemId', 'ItemId'])
  const unitId = firstValue(item, ['invUnitId', 'InvUnitId', 'unitId', 'UnitId'])
  const warehouseId = firstValue(item, ['wareHouseId', 'WareHouseId', 'warehouseId', 'WarehouseId'])
  const rackId = firstValue(item, ['invRackId', 'InvRackId', 'rackId', 'RackId'])

  return {
    ...item,
    id: numberOrZero(firstValue(item, ['qcDetailId', 'QcDetailId', 'qualityControlDetailId', 'QualityControlDetailId'])),
    invQualityControlId: firstValue(item, ['invQualityControlId', 'InvQualityControlId']),
    mrrId,
    invMrrId: mrrId,
    mrrDetailId,
    invMrrDetailId: mrrDetailId,
    item_id: itemId,
    itemId,
    invItemId: itemId,
    item_name: firstValue(item, ['itemName', 'ItemName', 'item_name']) || '',
    code: firstValue(item, ['itemCode', 'ItemCode', 'code']) || '',
    categoryId: firstValue(item, ['categoryId', 'CategoryId', 'invCategoryId', 'InvCategoryId']),
    category_name: firstValue(item, ['categoryName', 'CategoryName', 'invCategoryName', 'InvCategoryName']) || '',
    groupId: firstValue(item, ['groupId', 'GroupId', 'invGroupId', 'InvGroupId']),
    group_name: firstValue(item, ['groupName', 'GroupName', 'invGroupName', 'InvGroupName']) || '',
    departmentId: firstValue(item, ['departmentId', 'DepartmentId']),
    unit_name: firstValue(item, ['unitName', 'UnitName', 'unit_name']) || '',
    invUnitId: unitId,
    unitId,
    warehouse_id: warehouseId,
    warehouseId,
    wareHouseId: warehouseId,
    warehouse_name: firstValue(item, ['warehouseName', 'WarehouseName', 'wareHouseName', 'WareHouseName']) || '',
    rack_id: rackId,
    rackId,
    invRackId: rackId,
    rack_name: firstValue(item, ['rackName', 'RackName']) || '',
    batch: firstValue(item, ['batchNo', 'BatchNo', 'batch', 'Batch']) || '',
    batchNo: firstValue(item, ['batchNo', 'BatchNo', 'batch', 'Batch']) || '',
    batchId: firstValue(item, ['batchId', 'BatchId']),
    mrr_qty: mrQty,
    mrQty,
    prev_qc_qty: prevQcQty,
    prevQcQty,
    pending_qty: pendingQty,
    pendingQty,
    accept_qty: pendingQty,
    acceptQty: pendingQty,
    reject_qty: 0,
    rejectQty: 0,
    reason: firstValue(item, ['reason', 'Reason', 'reasons', 'Reasons', 'remarks', 'Remarks']) || '',
    referenceTypeId: 3,
    referenceId: mrrId,
    referenceNo: selectedMRR.value?.transNo || selectedMRR.value?.mrr_no || firstValue(item, ['mrrNo', 'MrrNo', 'referenceNo', 'ReferenceNo']) || '',
    referenceDetailId: mrrDetailId,
    invPurchaseRequisitionId: firstValue(item, ['invPurchaseRequisitionId', 'InvPurchaseRequisitionId']),
    prcPurchaseOrderId: firstValue(item, ['prcPurchaseOrderId', 'PrcPurchaseOrderId']),
    currencyId: firstValue(item, ['currencyId', 'CurrencyId']),
    currencyRate: firstValue(item, ['currencyRate', 'CurrencyRate']),
    baseQuantity: firstValue(item, ['baseQuantity', 'BaseQuantity']) || pendingQty,
    baseUnitId: firstValue(item, ['baseUnitId', 'BaseUnitId']) || unitId,
    isApproved: !!(item.isApproved ?? item.IsApproved),
    isRejected: !!(item.isRejected ?? item.IsRejected)
  }
}

const normalizeExistingDetail = (item = {}) => {
  const receivedQuantity = firstValue(item, ['receivedQuantity', 'ReceivedQuantity', 'mrr_qty', 'quantity', 'Quantity'])
  const acceptedQuantity = firstValue(item, ['acceptedQuantity', 'AcceptedQuantity', 'accept_qty'])
  const rejectedQuantity = firstValue(item, ['rejectedQuantity', 'RejectedQuantity', 'reject_qty'])
  const warehouseId = firstValue(item, ['wareHouseId', 'WareHouseId', 'warehouseId', 'WarehouseId', 'warehouse_id', 'locationId'])
  const rackId = firstValue(item, ['invRackId', 'InvRackId', 'rackId', 'RackId', 'rack_id'])
  const unitId = firstValue(item, ['invUnitId', 'InvUnitId', 'unitId', 'UnitId'])
  const itemId = firstValue(item, ['invItemId', 'InvItemId', 'itemId', 'ItemId', 'item_id'])
  const mrrId = firstValue(item, ['invMrrId', 'InvMrrId', 'mrrId', 'MrrId', 'referenceId', 'ReferenceId'])
  const mrrDetailId = firstValue(item, ['invMrrDetailId', 'InvMrrDetailId', 'mrrDetailId', 'MrrDetailId', 'referenceDetailId', 'ReferenceDetailId'])

  return {
    ...item,
    id: firstValue(item, ['id', 'Id', 'detailId', 'DetailId']) || 0,
    invQualityControlId: firstValue(item, ['invQualityControlId', 'InvQualityControlId']),
    item_id: itemId,
    item_name: firstValue(item, ['itemName', 'ItemName', 'item_name', 'invItemName']) || '',
    code: firstValue(item, ['itemCode', 'ItemCode', 'code', 'Code']) || '',
    unit_name: firstValue(item, ['unitName', 'UnitName', 'unit_name', 'invUnitName', 'InvUnitName']) || '',
    invUnitId: unitId,
    unitId,
    warehouse_id: warehouseId,
    warehouseId,
    wareHouseId: warehouseId,
    warehouse_name: firstValue(item, ['wareHouseName', 'WareHouseName', 'warehouseName', 'WarehouseName', 'locationName', 'LocationName']) || '',
    rack_id: rackId,
    rackId,
    invRackId: rackId,
    rack_name: firstValue(item, ['rackName', 'RackName', 'invRackName', 'InvRackName']) || '',
    batch: firstValue(item, ['batchNo', 'BatchNo', 'batch', 'batchId', 'BatchId']),
    batchNo: firstValue(item, ['batchNo', 'BatchNo', 'batch']),
    batchId: firstValue(item, ['batchId', 'BatchId']),
    mrrId,
    invMrrId: mrrId,
    mrrDetailId,
    invMrrDetailId: mrrDetailId,
    mrr_qty: toNumber(receivedQuantity),
    mrQty: toNumber(receivedQuantity),
    prev_qc_qty: toNumber(firstValue(item, ['prev_qc_qty', 'prevQcQty', 'qcQty', 'QcQty']), 0),
    prevQcQty: toNumber(firstValue(item, ['prev_qc_qty', 'prevQcQty', 'qcQty', 'QcQty']), 0),
    pending_qty: toNumber(firstValue(item, ['pending_qty', 'pendingQty', 'PendingQty']) || receivedQuantity, 0),
    pendingQty: toNumber(firstValue(item, ['pending_qty', 'pendingQty', 'PendingQty']) || receivedQuantity, 0),
    accept_qty: toNumber(acceptedQuantity),
    acceptQty: toNumber(acceptedQuantity),
    reject_qty: toNumber(rejectedQuantity),
    rejectQty: toNumber(rejectedQuantity),
    reason: firstValue(item, ['reasons', 'Reasons', 'reason']) || '',
    categoryId: firstValue(item, ['categoryId', 'CategoryId', 'invCategoryId', 'InvCategoryId']),
    category_name: firstValue(item, ['categoryName', 'CategoryName', 'invCategoryName', 'InvCategoryName']) || '',
    groupId: firstValue(item, ['groupId', 'GroupId', 'invGroupId', 'InvGroupId']),
    group_name: firstValue(item, ['groupName', 'GroupName', 'invGroupName', 'InvGroupName']) || '',
    departmentId: firstValue(item, ['departmentId', 'DepartmentId']),
    invPurchaseRequisitionId: firstValue(item, ['invPurchaseRequisitionId', 'InvPurchaseRequisitionId']),
    prcPurchaseOrderId: firstValue(item, ['prcPurchaseOrderId', 'PrcPurchaseOrderId']),
    referenceTypeId: firstValue(item, ['referenceTypeId', 'ReferenceTypeId']),
    referenceId: firstValue(item, ['referenceId', 'ReferenceId']),
    referenceNo: firstValue(item, ['referenceNo', 'ReferenceNo', 'mrrNo', 'refNo']) || '',
    referenceDetailId: firstValue(item, ['referenceDetailId', 'ReferenceDetailId']),
    currencyId: firstValue(item, ['currencyId', 'CurrencyId']),
    currencyRate: firstValue(item, ['currencyRate', 'CurrencyRate']),
    baseQuantity: firstValue(item, ['baseQuantity', 'BaseQuantity']),
    baseUnitId: firstValue(item, ['baseUnitId', 'BaseUnitId']),
    isApproved: !!(item.isApproved ?? item.IsApproved),
    isRejected: !!(item.isRejected ?? item.IsRejected)
  }
}

const pendingDepartmentOptions = computed(() => {
  const mrrDepartmentIds = new Set(pendingMRRs.value.map(item => normalizeLookupId(item.departmentId)).filter(Boolean))
  return departmentStore.departments
    .map(normalizeDepartmentOption)
    .filter(department => department.id && department.name && mrrDepartmentIds.has(normalizeLookupId(department.id)))
})

const pendingOriginatorOptions = computed(() => {
  const mrrOriginatorIds = new Set(pendingMRRs.value.map(item => normalizeLookupId(item.originatorId)).filter(Boolean))
  const mrrOriginatorNames = new Set(pendingMRRs.value.map(item => stringOrEmpty(item.originator).trim().toLowerCase()).filter(Boolean))

  return userStore.filterUsers
    .map(normalizeUserOption)
    .filter(user => {
      if (!user.id || !user.name) return false
      return mrrOriginatorIds.has(normalizeLookupId(user.id)) || mrrOriginatorNames.has(user.name.trim().toLowerCase())
    })
})

const loadFilterLookups = async () => {
  lookupLoading.value = true
  try {
    await Promise.all([
      departmentStore.fetchDepartments(1),
      userStore.fetchUserFilter(''),
    ])
  } catch (err) {
    showApiError(err, 'Failed to load filter options')
  } finally {
    lookupLoading.value = false
  }
}

onMounted(async () => {
  form.ref_type = 'Material Received'
  await loadFilterLookups()
  await fetchPendingMRRs(1)
  if (isEdit.value) {
    const data = await store.fetchQC(route.params.id)
    if (data) {
      Object.assign(form, data)
      form.id = firstValue(data, ['id', 'Id', 'qualityControlId', 'QualityControlId', 'invQualityControlId', 'InvQualityControlId']) || route.params.id
      form.qc_no = firstValue(data, ['qc_no', 'qcNo', 'QcNo', 'refNo', 'RefNo']) || form.qc_no
      form.date = firstValue(data, ['date', 'receivedDate', 'ReceivedDate']) || form.date
      form.remarks = firstValue(data, ['remarks', 'Remarks']) || ''
      form.mrr_id = firstValue(data, ['mrr_id', 'invMrrId', 'InvMrrId']) || form.mrr_id
      form.invMrrId = form.mrr_id
      form.ref_type = 'Material Received'
      form.invGateInfoId = firstValue(data, ['invGateInfoId', 'InvGateInfoId'])
      form.qualityController = firstValue(data, ['qualityController', 'QualityController'])
      form.attachment = firstValue(data, ['attachment', 'Attachment'])
      form.isApproved = toApprovalStatusValue(firstValue(data, ['isApproved', 'IsApproved']))
      form.approvedBy = firstValue(data, ['approvedBy', 'ApprovedBy']) || 0
      form.approvedDate = firstValue(data, ['approvedDate', 'ApprovedDate']) || null
      form.approvedRemarks = firstValue(data, ['approvedRemarks', 'ApprovedRemarks']) || ''
      form.qcstatus = firstValue(data, ['qcstatus', 'Qcstatus', 'qcStatus', 'QcStatus']) || 0
      form.status = firstValue(data, ['status', 'Status', 'qcStatusTitle', 'QcStatusTitle']) || statusFromId(form.qcstatus)
      form.isCancelled = Boolean(firstValue(data, ['isCancelled', 'IsCancelled']) || false)
      form.cancelReason = firstValue(data, ['cancelReason', 'CancelReason', 'cancel_reason']) || ''
      form.isClose = Boolean(firstValue(data, ['isClose', 'IsClose']) || false)
      form.closeReason = firstValue(data, ['closeReason', 'CloseReason']) || ''
      form.items = extractDetailRows(data).map(normalizeExistingDetail)
    }
  } else {
    const nextNo = await store.generateQcNo()
    if (nextNo) form.qc_no = nextNo
  }
})

const formRef = ref(null)

const fetchPendingMRRs = async (page = pendingPagination.pageNumber) => {
  pendingLoading.value = true
  try {
    const result = await store.fetchApprovedMRRs({
      FromDate: pendingFilters.FromDate,
      ToDate: pendingFilters.ToDate,
      DepartmentId: pendingFilters.DepartmentId,
      OriginatorId: pendingFilters.OriginatorId,
      TransNo: pendingSearch.value,
      PageNumber: page,
      PageSize: pendingPagination.pageSize,
    })
    pendingMRRs.value = (result.items || []).map(normalizePendingMRR)
    pendingPagination.total = result.totalCount || 0
    pendingPagination.pageNumber = result.pageNumber || page
    pendingPagination.pageSize = result.pageSize || pendingPagination.pageSize
  } catch (err) {
    showApiError(err, 'Failed to load pending MRR list')
    pendingMRRs.value = []
  } finally {
    pendingLoading.value = false
  }
}

const resetPendingFilters = () => {
  Object.assign(pendingFilters, {
    FromDate: '',
    ToDate: '',
    DepartmentId: '',
    OriginatorId: '',
  })
  fetchPendingMRRs(1)
}

const emptyItemsMessage = computed(() => {
  if (itemsLoading.value) return 'Loading MRR items...'
  if (form.mrr_id) return 'No items found for selected MRR.'
  return 'No records found. Select an MRR from the pending list.'
})

const onMRRChange = (id) => {
  const row = pendingMRRs.value.find(m => String(m.id) === String(id))
  if (row) toggleMRRSelection(row)
}

const toggleMRRSelection = async (row) => {
  const mrr = typeof row === 'object' ? row : pendingMRRs.value.find(m => String(m.id) === String(row))
  if (!mrr?.id) return
  selectedMRR.value = mrr
  form.mrr_id = mrr.id
  form.invMrrId = mrr.id
  form.ref_type = 'Material Received'
  form.items = []
  clearItemEdit()
  await fetchApprovedMRRItems(mrr.id)
}

const fetchApprovedMRRItems = async (mrrId) => {
  itemsLoading.value = true
  try {
    const data = await store.fetchApprovedMRRItems(mrrId)
    const records = Array.isArray(data) ? data : (data.items || data.Items || [])
    form.items = records.map(normalizeApprovedMRRItem)
    if (!form.items.length) {
      ElMessage.warning('No approved MRR items found')
    }
  } catch (err) {
    showApiError(err, 'Failed to load approved MRR items')
    form.items = []
  } finally {
    itemsLoading.value = false
  }
}

const copyToItemForm = (item = {}) => {
  Object.keys(itemForm).forEach(key => delete itemForm[key])
  Object.assign(itemForm, JSON.parse(JSON.stringify(item)))
}

const selectItemRow = (item, index) => {
  if (!canEditRejectedDetailOnly(item)) {
    ElMessage.warning('Rejected detail থাকলে শুধু rejected item edit করা যাবে.')
    clearItemEdit()
    return
  }
  // Rule 21: Block editing approved items
  if (item.isApproved) {
    ElMessage.warning("Approved item edit/delete করা যাবে না.")
    clearItemEdit()
    return
  }

  selectedItemIndex.value = index
  copyToItemForm(item)

  // Rule 22: Reset rejection flags
  if (itemForm.isRejected) {
    markRejectedItemEdited(itemForm)
    itemForm.isApproved = false
    itemForm.isRejected = false
  }
}

const clearItemEdit = () => {
  selectedItemIndex.value = null
  Object.keys(itemForm).forEach(key => delete itemForm[key])
}

const hasRejectedDetailItems = () => isEdit.value && form.items.some(item => item.isRejected)

const canEditRejectedDetailOnly = (item = {}) => {
  if (!hasRejectedDetailItems()) return true
  return !!item.isRejected && !isDetailUsedInNextStep(item)
}

const isDetailUsedInNextStep = (item = {}) => Number(firstValue(item, [
  'alreadyPOQty', 'alreadyPoQty', 'usedPOQty', 'usedPoQty',
  'alreadyMRRQty', 'alreadyMrrQty', 'usedMRRQty', 'usedMrrQty',
  'alreadyQCQty', 'alreadyQcQty', 'usedQCQty', 'usedQcQty',
  'alreadyIssuedQty', 'usedIssueQty', 'alreadyReturnQty', 'usedReturnQty'
], 0)) > 0

const resetEditedRejectedApprovalFields = (payload = {}, item = {}) => {
  const resetFields = buildApprovalResetFields(item)
  if (!item.isRejected && !resetFields.approvalResetRequired) {
    return {
      ...payload,
      ...resetFields,
    }
  }
  return {
    ...payload,
    ...resetFields,
    isApproved: false,
    isRejected: false,
    approvedBy: null,
    approveDate: null,
    approvedDate: null,
    rejectedBy: null,
    rejectDate: null,
  }
}

const clampQcQuantities = (item = {}, changed = 'accept') => {
  const pendingQty = toNumber(item.pending_qty)
  item.accept_qty = Math.max(toNumber(item.accept_qty), 0)
  item.reject_qty = Math.max(toNumber(item.reject_qty), 0)
  if (item.accept_qty + item.reject_qty > pendingQty) {
    if (changed === 'accept') {
      item.reject_qty = Math.max(pendingQty - item.accept_qty, 0)
    } else {
      item.accept_qty = Math.max(pendingQty - item.reject_qty, 0)
    }
  }
  item.acceptQty = item.accept_qty
  item.rejectQty = item.reject_qty
  item.receivedQuantity = toNumber(item.accept_qty) + toNumber(item.reject_qty)
}

const onRowAcceptChange = (item) => clampQcQuantities(item, 'accept')
const onRowRejectChange = (item) => clampQcQuantities(item, 'reject')
const onEditAcceptChange = () => clampQcQuantities(itemForm, 'accept')
const onEditRejectChange = () => clampQcQuantities(itemForm, 'reject')

const updateSelectedItem = () => {
  if (selectedItemIndex.value === null || !form.items[selectedItemIndex.value]) return
  clampQcQuantities(itemForm, 'accept')
  form.items.splice(selectedItemIndex.value, 1, {
    ...form.items[selectedItemIndex.value],
    ...JSON.parse(JSON.stringify(itemForm)),
  })
  ElMessage.success('QC item updated')
}

const getInvMrrId = () => numberOrZero(form.invMrrId || form.mrr_id)

const getDetailInvItemId = (item = {}) => numberOrZero(item.invItemId || item.itemId || item.item_id)

const getDetailReceivedQuantity = (item = {}) => toNumber(item.mrQty || item.mrr_qty || item.receivedQuantity)

const getDetailAcceptedQuantity = (item = {}) => toNumber(item.accept_qty ?? item.acceptQty ?? item.acceptedQuantity)

const getDetailRejectedQuantity = (item = {}) => toNumber(item.reject_qty ?? item.rejectQty ?? item.rejectedQuantity)

const getDetailPendingQuantity = (item = {}) => toNumber(item.pending_qty ?? item.pendingQty)

const validateQuantities = () => {
  if (!getInvMrrId()) {
    ElMessage.warning('Please select MRR')
    return false
  }

  if (!form.items.length) {
    ElMessage.warning('Please add at least one item')
    return false
  }

  const missingItem = form.items.find(item => !getDetailInvItemId(item))
  if (missingItem) {
    ElMessage.warning('Each QC item must have item id')
    return false
  }

  const invalidReceivedQuantity = form.items.find(item => getDetailReceivedQuantity(item) <= 0)
  if (invalidReceivedQuantity) {
    ElMessage.warning(`${invalidReceivedQuantity.item_name || invalidReceivedQuantity.itemName || 'QC item'} quantity must be greater than 0`)
    return false
  }

  const invalidItem = form.items.find(item => {
    const pendingQuantity = getDetailPendingQuantity(item)
    const acceptedQuantity = getDetailAcceptedQuantity(item)
    const rejectedQuantity = getDetailRejectedQuantity(item)
    return acceptedQuantity < 0 || rejectedQuantity < 0 || acceptedQuantity + rejectedQuantity > pendingQuantity
  })

  if (invalidItem) {
    ElMessage.warning(`${invalidItem.item_name || 'QC item'} accepted plus rejected quantity cannot exceed pending quantity`)
    return false
  }

  const hasQcQuantity = form.items.some(item => getDetailAcceptedQuantity(item) > 0 || getDetailRejectedQuantity(item) > 0)
  if (!hasQcQuantity) {
    ElMessage.warning('At least one item must have accepted or rejected quantity')
    return false
  }

  return true
}

const toApiDetail = (item = {}) => {
  const invMrrId = getInvMrrId()
  const invUnitId = numberOrZero(item.invUnitId || item.unitId)
  const acceptedQuantity = getDetailAcceptedQuantity(item)

  return resetEditedRejectedApprovalFields({
    id: isEdit.value ? numberOrZero(item.id) : 0,
    invQualityControlId: isEdit.value ? numberOrZero(form.id || route.params.id) : 0,
    invItemId: getDetailInvItemId(item),
    itemName: stringOrEmpty(item.itemName || item.item_name),
    wareHouseId: numberOrZero(item.wareHouseId || item.warehouseId || item.warehouse_id),
    invRackId: numberOrZero(item.invRackId || item.rackId || item.rack_id),
    invUnitId,
    receivedQuantity: toNumber(item.accept_qty) + toNumber(item.reject_qty),
    acceptedQuantity: acceptedQuantity,
    rejectedQuantity: getDetailRejectedQuantity(item),
    reasons: stringOrEmpty(item.reason || item.reasons),
    invPurchaseRequisitionId: numberOrNull(item.invPurchaseRequisitionId),
    prcPurchaseOrderId: numberOrNull(item.prcPurchaseOrderId || item.poId),
    referenceTypeId: 3, // MRR
    referenceId: numberOrNull(item.mrrId || item.invMrrId || item.referenceId || invMrrId),
    referenceDetailId: numberOrNull(item.mrrDetailId || item.invMrrDetailId || item.referenceDetailId),
    batchId: numberOrNull(item.batchId),
    currencyId: numberOrNull(item.currencyId),
    currencyRate: numberOrNull(item.currencyRate),
    baseQuantity: acceptedQuantity,
    baseUnitId: numberOrNull(item.unitId || item.invUnitId),
    isApproved: !!item.isApproved,
    isRejected: !!item.isRejected
  }, item)
}

const buildPayload = () => {
  const basePayload = {
    qcstatus: isEdit.value ? statusToId(form.status || form.qcstatus) : 0,
    receivedDate: toIsoDate(form.date),
    qualityController: stringOrEmpty(form.qualityController),
    remarks: stringOrEmpty(form.remarks),
    attachment: stringOrEmpty(form.attachment),
    invMrrId: getInvMrrId(),
    invGateInfoId: numberOrNull(form.invGateInfoId),
    details: form.items.map(toApiDetail)
  }

  if (!isEdit.value) {
    return {
      refNo: stringOrEmpty(form.qc_no),
      isApproved: toApprovalStatusValue(form.isApproved),
      isRejected: Boolean(form.isRejected || false),
      ...basePayload
    }
  }

  return {
    id: numberOrZero(form.id || route.params.id),
    refNo: stringOrEmpty(form.qc_no),
    ...basePayload,
    isApproved: toApprovalStatusValue(form.isApproved),
    approvedBy: numberOrNull(form.approvedBy),
    approvedDate: form.approvedDate || null,
    approvedRemarks: stringOrEmpty(form.approvedRemarks || ''),
    isRejected: Boolean(form.isRejected || false),
    isCancelled: Boolean(form.isCancelled || false),
    cancelReason: stringOrEmpty(form.cancelReason || form.cancel_reason || ''),
    isClose: Boolean(form.isClose || false),
    closeReason: stringOrEmpty(form.closeReason || '')
  }
}

const handleSave = async (status) => {
  if (!formRef.value) return
  if (!validateQuantities()) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    const result = await Swal.fire({
      title: 'Are you sure?',
      text: isEdit.value ? 'আপনি কি এই data update করতে চান?' : 'আপনি কি এই data save করতে চান?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No',
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
    })

    if (!result.isConfirmed) return

    saving.value = true
    try {
      if (['Open', 'Partial', 'Closed'].includes(status)) form.status = status
      await store.saveQC(buildPayload(), isEdit.value ? route.params.id : null)
      if (isEdit.value) await resetEditedRejectedItems('QC', route.params.id || form.id, form.items)
      Swal.fire({
        title: 'Success',
        text: isEdit.value ? 'Quality Control updated successfully' : 'Quality Control saved successfully',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
      })
      router.push('/quality-control-lists')
    } catch (err) {
      console.error('Save QC failed:', err)
      showApiError(err, 'Failed to save Quality Control')
    } finally {
      saving.value = false
    }
  })
}

let pendingSearchTimer = null
watch(pendingSearch, () => {
  clearTimeout(pendingSearchTimer)
  pendingSearchTimer = setTimeout(() => fetchPendingMRRs(1), 350)
})
</script>

<style scoped>
.qc-form {
  background-color: #f8fafc;
  padding: 0.5rem;
  min-height: 100vh;
  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
}
.dense-form :deep(.el-form-item) {
  margin-bottom: 0.25rem !important;
}
.dense-form :deep(.el-form-item__label) {
  font-size: 11px !important;
  padding-bottom: 0 !important;
  font-weight: 700 !important;
  color: #334155 !important;
}
.compact-input :deep(.el-input__inner) {
  height: 1.5rem !important;
  font-size: 0.75rem !important;
}

.th { 
  border: 1px solid #ccc; padding: 4px 6px; text-align: left; 
  background-color: var(--table-header-bg); color: var(--table-header-color); font-weight: 800; text-transform: uppercase;
}
.td { border: 1px solid #eee; padding: 4px 6px; }

.rejected-detail-row > .td {
  background-color: #fef2f2 !important;
}

.rejected-detail-row:hover > .td {
  background-color: #fee2e2 !important;
}

.legacy-btn {
  border-radius: 0 !important;
  border: 1px solid var(--save-btn-bg) !important;
  color: var(--save-btn-bg) !important;
  font-weight: 700 !important;
  transition: color 0.15s ease-in-out, background-color 0.15s ease-in-out;
  min-width: 80px;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}
.legacy-btn:hover {
  background-color: var(--save-btn-bg) !important;
  color: #fff !important;
}

:deep(.el-input__wrapper) {
  box-shadow: none !important;
  border: 1px solid #cbd5e1 !important;
  border-radius: 0 !important;
}
:deep(.el-input-number.is-controls-right .el-input__wrapper) {
  padding-left: 0 !important;
  padding-right: 0 !important;
}

.item-list-header {
  display: inline-flex;
  align-items: stretch;
  gap: 0;
  max-width: 100%;
}

.item-list-title-box {
  display: inline-flex;
  align-items: center;
  min-height: 1.85rem;
  padding: 0 0.7rem;
  border-right: 0 !important;
  border-top-right-radius: 0 !important;
  border-bottom-right-radius: 0 !important;
  white-space: nowrap;
}

.reference-type-box {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 1.85rem;
  margin-bottom: -1px;
  padding: 0.18rem 0.5rem 0.18rem 0.42rem;
  border-bottom-color: #fff !important;
  border-left-color: #93c5fd !important;
  border-top-left-radius: 0 !important;
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
  box-shadow: 0 -1px 0 rgba(37, 99, 235, 0.12) inset;
}

.legend-reference-label {
  display: inline-flex;
  align-items: center;
  align-self: stretch;
  color: #1d4ed8;
  font-size: 10px;
  font-weight: 900;
  line-height: 1;
  padding: 0 0.45rem;
  border-radius: 4px;
  background: #dbeafe;
  white-space: nowrap;
}

.reference-type-box .reference-type-select {
  width: 10.75rem;
}

.reference-type-select :deep(.el-select__wrapper) {
  min-height: 1.35rem;
  border-color: #2563eb !important;
  border-radius: 4px !important;
  box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.75) inset !important;
  background-color: #f8fbff !important;
}

.reference-type-select :deep(.el-select__placeholder),
.reference-type-select :deep(.el-select__selected-item) {
  color: #1d4ed8 !important;
  font-weight: 700 !important;
}

@media (max-width: 768px) {
  .qc-form {
    max-height: 100vh;
    overflow-x: auto;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }

  .qc-form > .flex.justify-between {
    position: sticky;
    top: 0;
    left: 0;
    width: calc(100vw - 1rem);
    min-width: 0 !important;
    z-index: 50;
  }

  .qc-form > .bg-\[var\(--form-header-bg\)\],
  .qc-form > fieldset,
  .qc-form > .bg-white,
  .qc-form > .overflow-x-auto {
    min-width: 1100px;
  }

  .qc-form > .bg-white table,
  .qc-form > .overflow-x-auto table {
    min-width: 1100px;
  }
}
</style>
