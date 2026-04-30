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
              <el-select v-model="form.cost_center_id" class="w-full" filterable placeholder="--Select--">
                <el-option v-for="c in costCenters" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="QC Date:" prop="date">
              <el-date-picker v-model="form.date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" />
            </el-form-item>
            <p v-if="store.errors?.date" class="text-xs text-red-500 mt-1">{{ store.errors.date[0] }} </p>
            <el-form-item label="QC Ref No:" prop="qc_no" >
              <el-input v-model="form.qc_no" placeholder="QC-953/25" class="compact-input" readonly />
            </el-form-item>
            <p v-if="store.errors?.qc_no" class="text-xs text-red-500 mt-1">{{ store.errors.qc_no[0] }} </p>
            <el-form-item label="MRR Ref No:">
              <el-select v-model="form.mrr_id" class="w-full" filterable placeholder="Select MRR No" @change="onMRRChange">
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
                    <el-select v-model="form.ref_type" class="reference-type-select" placeholder="--Select--" size="small" @change="onRefTypeChange">
                      <el-option label="--Select--" :value="null" />
                      <el-option label="Material Received" value="Material Received" />
                      <el-option label="Direct" value="Direct" />
                    </el-select>
                    <el-tooltip content="Open MRR Selection" placement="top" v-if="form.ref_type === 'Material Received'">
                       <el-button 
                         size="small" 
                         type="primary" 
                         circle 
                         class="!w-[18px] !h-[18px] !p-0 flex items-center justify-center animate-pulse shadow-sm shadow-blue-200"
                         @click="isMRRModalOpen = true"
                       >
                         <el-icon :size="10"><CaretRight /></el-icon>
                       </el-button>
                    </el-tooltip>
                  </span>
                </span>
              </legend>
              <div class="flex flex-col h-full mt-1">
                <el-input v-model="pendingSearch" placeholder="Search by MRR No or Challan..." size="mini" class="mb-1 !h-5 text-[10px]">
                  <template #prefix><el-icon class="!text-[10px]"><Search /></el-icon></template>
                </el-input>
                <div class="max-h-[95px] overflow-auto border border-slate-300 rounded overflow-hidden">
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
                         <tr v-for="m in filteredPendingMRRs" :key="m.id" 
                             class="hover:bg-blue-50 cursor-pointer border-b border-slate-100 last:border-none transition-colors"
                             :class="{'!bg-blue-600 !text-white font-bold': form.mrr_id === m.id}"
                             @click="toggleMRRSelection(m.id)">
                            <td class="p-1 border-r border-slate-200">{{ m.mrr_no }}</td>
                            <td class="p-1 border-r border-slate-200 truncate max-w-[80px]">{{ m.challan_no }}</td>
                            <td class="p-1 border-r border-slate-200 text-center">{{ m.date }}</td>
                            <td class="p-1 text-center">
                               <span :class="form.mrr_id === m.id ? 'text-white' : 'text-blue-500'" class="font-bold">{{ m.status }}</span>
                            </td>
                         </tr>
                         <tr v-if="filteredPendingMRRs.length === 0">
                            <td colspan="4" class="p-4 text-center text-slate-400 italic">No matches found.</td>
                         </tr>
                      </tbody>
                   </table>
                </div>
              </div>
            </fieldset>
          </el-col>

          <!-- Column 3: Status & Remarks -->
          <el-col :span="6">
            <el-form-item label="Status:" prop="status">
              <el-select v-model="form.status" class="w-full" size="small">
                 <el-option label="Open" value="Open" />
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
      <div class="max-h-[400px] overflow-auto">
        <table class="min-w-full border-collapse text-[11px]">
          <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] font-bold select-none sticky top-0 z-10">
            <tr>
              <th class="th w-[80px]">Code</th>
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
            <tr v-for="(item, idx) in form.items" :key="idx" class="hover:bg-blue-50">
              <td class="td font-bold text-blue-700 bg-blue-50/30">{{ item.code }}</td>
              <td class="td font-bold text-slate-700">{{ item.item_name }}</td>
              <td class="td text-center">{{ item.unit_name }}</td>
              <td class="td">{{ item.warehouse_name }}</td>
              <td class="td">{{ item.rack_name }}</td>
              <td class="td"><el-input v-model="item.batch" size="small" class="compact-input" /></td>
              <td class="td text-right font-bold">{{ Number(item.mrr_qty || 0).toFixed(3) }}</td>
              <td class="td text-right">{{ Number(item.prev_qc_qty || 0).toFixed(4) }}</td>
              <td class="td text-right font-bold text-blue-600">{{ Number(item.pending_qty || 0).toFixed(4) }}</td>
              <td class="td text-center p-0">
                <el-input-number v-model="item.accept_qty" :min="0" :max="item.pending_qty" size="small" controls-position="right" class="!w-full border-none" />
              </td>
              <td class="td text-center p-0">
                <el-input-number v-model="item.reject_qty" :min="0" :max="item.pending_qty - item.accept_qty" size="small" controls-position="right" class="!w-full border-none" />
              </td>
              <td class="td p-0">
                <el-input v-model="item.reason" size="small" class="compact-input" placeholder="Reasons..." />
              </td>
            </tr>
            <tr v-if="form.items.length === 0">
              <td colspan="12" class="td text-center text-gray-400 py-20 bg-gray-50 italic font-bold">No records found. Select an MRR from the pending list.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <!-- Modals -->
    <MRRSelectionModal v-model="isMRRModalOpen" @selected="handleMRRSelected" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useQCStore } from '@/stores/inventory/transaction/qcStore'
import { ArrowLeft, CaretRight, Search, Loading } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import api from '@/plugins/axios'
import { issueReturnRules } from '@/validation/Rules'
import MRRSelectionModal from './MRRSelectionModal.vue'
import { useMRRStore } from '@/stores/inventory/transaction/mrrStore'
import { ElMessage } from 'element-plus'

const router = useRouter()
const route = useRoute()
const store = useQCStore()
const mrrStore = useMRRStore()
const saving = ref(false)
const isEdit = computed(() => !!route.params.id)
const isMRRModalOpen = ref(false)
const rules = issueReturnRules

const pendingSearch = ref('')
const costCenters = ref([{ id: 1, name: 'Aman Group QC Lab' }])
const pendingMRRs = ref([
  { id: 1, mrr_no: 'MR-781/24', challan_no: 'B-3456', date: '16/09/2024', status: 'Initial' },
  { id: 2, mrr_no: 'MR-2/25', challan_no: '17459', date: '02/01/2025', status: 'Initial' },
  { id: 3, mrr_no: 'MR-968/25', challan_no: '1150,1000', date: '22/10/2025', status: 'Initial' },
  { id: 4, mrr_no: 'MR-1017/25', challan_no: '2975,3138, 31...', date: '29/10/2025', status: 'Initial' },
  { id: 5, mrr_no: 'MR-1018/25', challan_no: '6041, 016, 011,', date: '29/10/2025', status: 'Initial' },
  { id: 6, mrr_no: 'MR-1043/25', challan_no: '123456', date: '20/11/2025', status: 'Initial' },
])

const filteredPendingMRRs = computed(() => {
  if (!pendingSearch.value) return pendingMRRs.value
  const q = pendingSearch.value.toLowerCase()
  return pendingMRRs.value.filter(m => 
    m.mrr_no.toLowerCase().includes(q) || 
    m.challan_no.toLowerCase().includes(q)
  )
})

const form = reactive({
  id: null,
  cost_center_id: null,
  date: dayjs().format('YYYY-MM-DD'),
  qc_no: 'QC-953/25',
  mrr_id: null,
  status: 'Open',
  remarks: '',
  cancel_reason: '',
  ref_type: null,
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

const stringOrEmpty = (value) => {
  if (value === null || value === undefined) return ''
  return String(value)
}

const toIsoDate = (value) => {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

const normalizeExistingDetail = (item = {}) => {
  const receivedQuantity = firstValue(item, ['receivedQuantity', 'ReceivedQuantity', 'mrr_qty', 'quantity', 'Quantity'])
  const acceptedQuantity = firstValue(item, ['acceptedQuantity', 'AcceptedQuantity', 'accept_qty'])
  const rejectedQuantity = firstValue(item, ['rejectedQuantity', 'RejectedQuantity', 'reject_qty'])
  const warehouseId = firstValue(item, ['wareHouseId', 'WareHouseId', 'warehouseId', 'WarehouseId', 'warehouse_id', 'locationId'])
  const rackId = firstValue(item, ['invRackId', 'InvRackId', 'rackId', 'RackId', 'rack_id'])
  const unitId = firstValue(item, ['invUnitId', 'InvUnitId', 'unitId', 'UnitId'])
  const itemId = firstValue(item, ['invItemId', 'InvItemId', 'itemId', 'ItemId', 'item_id'])

  return {
    ...item,
    id: firstValue(item, ['id', 'Id', 'detailId', 'DetailId']) || 0,
    invQualityControlId: firstValue(item, ['invQualityControlId', 'InvQualityControlId']),
    item_id: itemId,
    item_name: firstValue(item, ['itemName', 'ItemName', 'item_name', 'invItemName']) || '',
    code: firstValue(item, ['itemCode', 'ItemCode', 'code']) || '',
    unit_name: firstValue(item, ['unitName', 'UnitName', 'unit_name']) || '',
    invUnitId: unitId,
    warehouse_id: warehouseId,
    warehouse_name: firstValue(item, ['warehouseName', 'WarehouseName', 'locationName', 'LocationName']) || '',
    rack_id: rackId,
    rack_name: firstValue(item, ['rackName', 'RackName']) || '',
    batch: firstValue(item, ['batch', 'batchId', 'BatchId']),
    batchId: firstValue(item, ['batchId', 'BatchId']),
    mrr_qty: toNumber(receivedQuantity),
    prev_qc_qty: toNumber(firstValue(item, ['prev_qc_qty', 'prevQcQty', 'qcQty', 'QcQty']), 0),
    pending_qty: toNumber(firstValue(item, ['pending_qty', 'pendingQty', 'PendingQty']) || receivedQuantity, 0),
    accept_qty: toNumber(acceptedQuantity),
    reject_qty: toNumber(rejectedQuantity),
    reason: firstValue(item, ['reasons', 'Reasons', 'reason']) || '',
    invPurchaseRequisitionId: firstValue(item, ['invPurchaseRequisitionId', 'InvPurchaseRequisitionId']),
    prcPurchaseOrderId: firstValue(item, ['prcPurchaseOrderId', 'PrcPurchaseOrderId']),
    referenceTypeId: firstValue(item, ['referenceTypeId', 'ReferenceTypeId']),
    referenceId: firstValue(item, ['referenceId', 'ReferenceId']),
    referenceNo: firstValue(item, ['referenceNo', 'ReferenceNo', 'mrrNo', 'refNo']) || '',
    referenceDetailId: firstValue(item, ['referenceDetailId', 'ReferenceDetailId']),
    currencyId: firstValue(item, ['currencyId', 'CurrencyId']),
    currencyRate: firstValue(item, ['currencyRate', 'CurrencyRate']),
    baseQuantity: firstValue(item, ['baseQuantity', 'BaseQuantity']),
    baseUnitId: firstValue(item, ['baseUnitId', 'BaseUnitId'])
  }
}

onMounted(async () => {
  if (isEdit.value) {
    const data = await store.fetchQC(route.params.id)
    if (data) {
      Object.assign(form, data)
      form.id = firstValue(data, ['id', 'Id', 'qualityControlId', 'QualityControlId', 'invQualityControlId', 'InvQualityControlId']) || route.params.id
      form.qc_no = firstValue(data, ['qc_no', 'qcNo', 'QcNo', 'refNo', 'RefNo']) || form.qc_no
      form.date = firstValue(data, ['date', 'receivedDate', 'ReceivedDate']) || form.date
      form.remarks = firstValue(data, ['remarks', 'Remarks']) || ''
      form.mrr_id = firstValue(data, ['mrr_id', 'invMrrId', 'InvMrrId']) || form.mrr_id
      form.invGateInfoId = firstValue(data, ['invGateInfoId', 'InvGateInfoId'])
      form.qualityController = firstValue(data, ['qualityController', 'QualityController'])
      form.attachment = firstValue(data, ['attachment', 'Attachment'])
      form.items = (data.items || data.details || []).map(normalizeExistingDetail)
    }
  } else {
    const nextNo = await store.generateQcNo()
    if (nextNo) form.qc_no = nextNo
  }
})

const formRef = ref(null)

const onRefTypeChange = (val) => {
  if (val === 'Material Received') {
    isMRRModalOpen.value = true
  }
}

const handleMRRSelected = (items) => {
  items.forEach(item => {
    const exists = form.items.find(i => i.referenceDetailId === (item.id || item.mrrDetailId))
    if (!exists) {
      const mrrQuantity = toNumber(firstValue(item, ['quantity', 'Quantity', 'receivedQuantity', 'ReceivedQuantity']), 0)
      const previousQcQuantity = toNumber(firstValue(item, ['qcQty', 'QcQty', 'prevQcQty']), 0)
      const pendingQuantity = toNumber(firstValue(item, ['pendingQty', 'PendingQty']), mrrQuantity - previousQcQuantity)
      form.items.push({
        id: 0,
        invQualityControlId: 0,
        item_id: firstValue(item, ['invItemId', 'InvItemId', 'itemId', 'ItemId']),
        item_name: firstValue(item, ['itemName', 'ItemName', 'item_name']) || '',
        code: firstValue(item, ['itemCode', 'ItemCode', 'code']) || '',
        unit_name: firstValue(item, ['unitName', 'UnitName', 'unit_name']) || '',
        invUnitId: firstValue(item, ['invUnitId', 'InvUnitId', 'unitId', 'UnitId']),
        warehouse_id: firstValue(item, ['warehouseId', 'WarehouseId', 'locationId', 'LocationId', 'wareHouseId']),
        warehouse_name: firstValue(item, ['warehouseName', 'WarehouseName', 'locationName', 'LocationName']) || '',
        rack_id: firstValue(item, ['rackId', 'RackId', 'invRackId']),
        rack_name: firstValue(item, ['rackName', 'RackName']) || '',
        batch: firstValue(item, ['batch', 'batchId', 'BatchId']),
        batchId: firstValue(item, ['batchId', 'BatchId']),
        mrr_qty: mrrQuantity,
        prev_qc_qty: previousQcQuantity,
        pending_qty: pendingQuantity,
        accept_qty: pendingQuantity,
        reject_qty: 0,
        reason: '',
        referenceTypeId: 3, // MRR Type
        referenceId: firstValue(item, ['mrrId', 'MrrId', 'invMrrId', 'InvMrrId', 'referenceId']),
        referenceNo: firstValue(item, ['refNo', 'RefNo', 'mrrNo', 'MrrNo']) || '',
        referenceDetailId: firstValue(item, ['id', 'Id', 'mrrDetailId', 'MrrDetailId', 'referenceDetailId']),
        invPurchaseRequisitionId: firstValue(item, ['invPurchaseRequisitionId', 'InvPurchaseRequisitionId', 'prId']),
        prcPurchaseOrderId: firstValue(item, ['prcPurchaseOrderId', 'PrcPurchaseOrderId', 'poId']),
        currencyId: firstValue(item, ['currencyId', 'CurrencyId']),
        currencyRate: firstValue(item, ['currencyRate', 'CurrencyRate']),
        baseQuantity: firstValue(item, ['baseQuantity', 'BaseQuantity']),
        baseUnitId: firstValue(item, ['baseUnitId', 'BaseUnitId'])
      })
    }
  })
  ElMessage.success(`Integrated ${items.length} items from MRR`)
}

// Watch for modal close to unselect Ref Type
watch(isMRRModalOpen, (newVal) => {
  if (!newVal) form.ref_type = null
})

const validateQuantities = () => {
  const invalidItem = form.items.find(item => {
    const receivedQuantity = toNumber(item.pending_qty || item.mrr_qty)
    const acceptedQuantity = toNumber(item.accept_qty)
    const rejectedQuantity = toNumber(item.reject_qty)
    return Math.abs((acceptedQuantity + rejectedQuantity) - receivedQuantity) > 0.000001
  })

  if (invalidItem) {
    ElMessage.warning(`${invalidItem.item_name || 'QC item'} accepted plus rejected quantity must equal received quantity`)
    return false
  }

  return true
}

const toApiDetail = (item = {}) => {
  const receivedQuantity = toNumber(item.pending_qty || item.mrr_qty)
  const acceptedQuantity = toNumber(item.accept_qty)
  const rejectedQuantity = toNumber(item.reject_qty)
  const unitId = numberOrZero(item.invUnitId)

  return {
    id: numberOrZero(item.id),
    invQualityControlId: numberOrZero(item.invQualityControlId || form.id || route.params.id),
    invItemId: numberOrZero(item.item_id || item.invItemId),
    itemName: stringOrEmpty(item.item_name || item.itemName),
    wareHouseId: numberOrZero(item.warehouse_id || item.wareHouseId),
    invRackId: numberOrZero(item.rack_id || item.invRackId),
    invUnitId: unitId,
    receivedQuantity,
    acceptedQuantity,
    rejectedQuantity,
    reasons: stringOrEmpty(item.reason || item.reasons),
    invPurchaseRequisitionId: numberOrZero(item.invPurchaseRequisitionId),
    prcPurchaseOrderId: numberOrZero(item.prcPurchaseOrderId),
    referenceTypeId: numberOrZero(item.referenceTypeId),
    referenceId: numberOrZero(item.referenceId),
    referenceDetailId: numberOrZero(item.referenceDetailId),
    batchId: numberOrZero(item.batchId || item.batch),
    currencyId: numberOrZero(item.currencyId),
    currencyRate: numberOrZero(item.currencyRate),
    baseQuantity: numberOrZero(item.baseQuantity || receivedQuantity),
    baseUnitId: numberOrZero(item.baseUnitId || unitId)
  }
}

const buildPayload = () => ({
  refNo: stringOrEmpty(form.qc_no || form.refNo),
  receivedDate: toIsoDate(form.date),
  qualityController: stringOrEmpty(form.qualityController),
  remarks: stringOrEmpty(form.remarks),
  attachment: stringOrEmpty(form.attachment),
  invMrrId: numberOrZero(form.mrr_id || form.invMrrId),
  invGateInfoId: numberOrZero(form.invGateInfoId),
  details: form.items.map(toApiDetail)
})

const handleSave = async (status) => {
  if (!formRef.value) return
  if (!form.items.length) {
    ElMessage.warning('Please add at least one item')
    return
  }
  if (!validateQuantities()) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    saving.value = true
    try {
      form.status = status || form.status
      await store.saveQC(buildPayload(), isEdit.value ? route.params.id : null)
      router.push('/quality-control-lists')
    } catch (err) {
      console.error('Save QC failed:', err)
    } finally {
      saving.value = false
    }
  })
}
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
