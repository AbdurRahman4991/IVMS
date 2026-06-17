<template>
  <div class="mob store-requisition-form !p-1">
    <!-- Action Header (Premium Standard Style) -->
    <el-affix :offset="60" :z-index="10">
      <div class="flex justify-between items-center mb-1 bg-white px-2 py-1 rounded shadow-sm border border-gray-200 action-header-sticky">
        <div class="flex items-center gap-3">
          <el-tooltip content="Back to List" placement="top">
            <el-button circle @click="$router.push('/store-requisition-lists')" size="small" class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none !w-6 !h-6 !min-w-0">
              <el-icon><ArrowLeft /></el-icon>
            </el-button>
          </el-tooltip>
          <div>
            <h1 class="text-base font-bold text-gray-800 tracking-tight leading-none">Store Requisition</h1>
            <p class="text-[9px] font-bold text-blue-500 uppercase tracking-widest mt-0.5">Inventory Request</p>
          </div>
        </div>
      </div>
    </el-affix>

    <!-- SR Header Grid (bg-[#c0d5e8]) -->
    <div class="bg-[var(--form-header-bg)] px-2 py-1 rounded border border-gray-400 shadow-inner mb-1">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="110px" size="small" class="dense-form">
        <el-row :gutter="15">
          <!-- Column 1 -->
          <el-col :span="8">
            <el-form-item label="Requisition No:" class="!mb-1"> 
              <el-input v-model="form.sr_no" placeholder="SRQ-2214/25" class="compact-input" readonly />
            </el-form-item>
             <p v-if="store.errors?.sr_no" class="text-xs text-red-500 mt-1">{{ store.errors.sr_no[0] }} </p>
            <el-form-item label="Department:">
              <el-select v-model="form.department_id" class="w-full" filterable clearable placeholder="Select Department" :disabled="isMasterReadonly">
                <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="Remarks:">
              <el-input v-model="form.remarks" type="textarea" :rows="2" :disabled="isMasterReadonly" />
            </el-form-item>
          </el-col>
          

          <!-- Column 2 -->
          <el-col :span="8">
            <el-form-item label="Date:" prop="date">
              <el-date-picker v-model="form.date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" :disabled="isMasterReadonly" />
            </el-form-item>
              <p v-if="store.errors?.date" class="text-xs text-red-500 mt-1">{{ store.errors.date[0] }} </p>
            
            <el-form-item label="Pref. Delivery Date:">
              <el-date-picker v-model="form.preferred_delivery_date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" :disabled="isMasterReadonly" />
            </el-form-item>
          </el-col>
        

          <!-- Column 3 -->
          <el-col :span="8">
            <el-form-item label="Project:">
              <el-select v-model="form.project_id" class="w-full" filterable placeholder="--Select--" :disabled="isMasterReadonly">
                <el-option v-for="p in projects" :key="p.id" :label="p.name" :value="p.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="Cost Center:">
              <el-select v-model="form.cost_center_id" class="w-full" filterable placeholder="--Select--" :disabled="isMasterReadonly">
                <el-option v-for="c in costCenters" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="Doc. Status:" prop="doc_status">
              <el-input v-model="form.doc_status" readonly class="compact-input font-bold" />
            </el-form-item>
              <p v-if="store.errors?.status" class="text-xs text-red-500 mt-1">{{ store.errors.status[0] }} </p>
            <el-form-item label="App. Status:">
              <el-input v-model="form.approval_status" readonly class="compact-input" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Item List Inline Input (Fieldset Style) -->
    <fieldset class="border border-blue-400 p-1.5 rounded mb-1 bg-white/50">
      <legend class="px-1">
        <span class="item-list-header">
          <span class="item-list-title-box text-xs font-bold text-blue-800 uppercase bg-white border border-blue-400 rounded">Item List</span>
          <span class="reference-type-box bg-white border border-blue-400 rounded">
            <span class="legend-reference-label">Ref Type</span>
            <el-select v-model="itemForm.reference_type" class="reference-type-select" placeholder="--Select--" size="small" @change="onReferenceTypeChange">
              <el-option label="Store Requisition" value="Store Requisition" />
            </el-select>
          </span>
        </span>
      </legend>
      <el-form :model="itemForm" size="small" label-position="top" class="dense-item-form">
        <el-row :gutter="5">
          <el-col :span="6">
            <el-form-item label="Item Name">
              <el-select v-model="itemForm.item_id" filterable remote :remote-method="fetchItems" class="w-full" @change="onItemChange" placeholder="-Select-">
                <el-option v-for="i in items" :key="getItemId(i)" :label="getItemLabel(i)" :value="getItemId(i)" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="Category">
              <el-input v-model="itemForm.category_name" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="Group">
              <el-input v-model="itemForm.group_name" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="Ware House">
              <el-select v-model="itemForm.warehouse_id" class="w-full" filterable clearable placeholder="-Select-" @change="onWarehouseChange">
                <el-option v-for="w in warehouses" :key="w.id" :label="w.name" :value="w.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Rack">
              <el-select v-model="itemForm.rack_id" class="w-full" placeholder="-Optional-" clearable @change="onRackChange">
                <el-option v-for="r in racks" :key="r.id" :label="r.name" :value="r.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Req Quantity">
              <el-input-number v-model="itemForm.quantity" :min="1" controls-position="right" class="!w-full" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="5" class="mt-2 items-end">
          <el-col :span="5">
            <el-form-item label="Specification">
              <el-input v-model="itemForm.specification" />
            </el-form-item>
          </el-col>
          <el-col :span="7">
            <el-form-item label="Remarks">
              <el-input v-model="itemForm.item_remarks" />
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Unit">
              <el-input v-model="itemForm.unit_name" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Current Stock">
              <el-input v-model="itemForm.current_stock" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="&nbsp;">
              <div class="flex gap-2">
                <el-tooltip content="Add Item to Table" placement="top">
                  <el-button class="flex-1 !h-[24px] !font-black !bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] !border-none hover:opacity-90 transition-all font-bold" @click="addItem">{{ editingItemIndex === null ? 'Add' : 'Update' }}</el-button>
                </el-tooltip>
                <el-tooltip content="Clear Entry Form" placement="top">
                  <el-button class="flex-1 !h-[24px] !font-black !bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 transition-all font-bold" @click="resetItemForm">Clear</el-button>
                </el-tooltip>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </fieldset>

    <!-- Detailed Table -->
    <div class="bg-white p-1 border border-gray-300 rounded shadow-sm">
      <div class="max-h-[400px] overflow-auto">
        <table class="min-w-full border-collapse text-[11px]">
          <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] font-bold select-none sticky top-0 z-10">
            <tr>
              <th class="th w-[100px]">Code</th>
              <th class="th w-[75px] text-center">Status</th>
              <th class="th">Item Name</th>
              <th class="th w-[80px] text-right">Quantity</th>
              <th class="th w-[80px] text-right">Open Qty</th>
              <th class="th w-[60px]">Unit</th>
              <th class="th w-[120px]">Ware House</th>
              <th class="th w-[150px]">Remarks</th>
              <th class="th w-[100px]">Rack</th>
              <th class="th w-[150px]">Specification</th>
              <th class="th w-[30px] text-center">X</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in form.items" :key="idx" 
                class="hover:bg-blue-50 cursor-pointer transition-colors" 
                :class="[
                  editingItemIndex === idx ? '!bg-blue-50 outline outline-1 outline-blue-300' : '',
                  rowClass(item)
                ]" 
                @click="editItem(idx)">
              <td class="td font-bold text-blue-700 bg-blue-50/30">{{ item.code }}</td>
              <td class="td text-center">
                  <span v-if="isRejectedDetail(item)" class="px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Rejected</span>
                  <span v-else-if="isApprovedDetail(item)" class="px-1.5 py-0.5 rounded bg-green-600 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Approved</span>
                  <span v-else class="px-1.5 py-0.5 rounded bg-yellow-500 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Pending</span>
              </td>
              <td class="td font-bold text-slate-700">
                <div>{{ item.item_name }}</div>
                <div v-if="item.referenceNo" class="text-[9px] text-red-600 font-black tracking-widest uppercase mt-0.5">REF: {{ item.referenceNo }}</div>
              </td>
              <td class="td text-right">{{ Number(item.quantity).toFixed(0) }}</td>
              <td class="td text-right font-bold text-blue-600">{{ Number(item.open_qty || item.quantity || 0).toFixed(0) }}</td>
              <td class="td text-center">{{ item.unit_name || 'Pcs' }}</td>
              <td class="td">{{ item.warehouse_name }}</td>
              <td class="td italic text-slate-500">{{ item.item_remarks }}</td>
              <td class="td">{{ item.rack_name }}</td>
              <td class="td">{{ item.specification }}</td>
              <td class="td text-center p-0">
                <el-tooltip content="Remove Item" placement="top">
                  <el-button
                    v-if="!item.isApproved"
                    @click.stop="removeItem(idx)"
                    size="small"
                    class="!w-6 !h-6 !p-0 !min-w-0 !bg-[var(--delete-btn-bg)] !border-none hover:opacity-90 !text-[var(--delete-btn-color)] !font-black !rounded shadow-sm transition-all"
                  >
                    X
                  </el-button>
                  <el-icon v-else class="text-green-600 font-black"><Check /></el-icon>
                </el-tooltip>
              </td>
            </tr>
            <tr v-if="form.items.length === 0">
              <td colspan="10" class="td text-center text-gray-400 py-20 bg-gray-50 italic font-bold">No records found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Floating Action Buttons -->
    <div class="fixed bottom-6 right-6 z-[50] flex gap-3 p-3 bg-white/90 backdrop-blur-sm rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-200">
      <el-tooltip content="Save Store Requisition" placement="top">
        <el-button
          v-if="isEdit"
          v-can:edit="'storeRequisitionToolStripMenuItem'"
          size="small"
          :loading="saving"
          class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow"
          @click="handleSave('Open')"
        >Update</el-button>
        <el-button
          v-else
          v-can:add="'storeRequisitionToolStripMenuItem'"
          size="small"
          :loading="saving"
          class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow"
          @click="handleSave('Open')"
        >Save</el-button>
      </el-tooltip>
      <el-tooltip content="Print Store Requisition" placement="top">
        <el-button 
          v-if="isEdit"
          size="small" 
          :loading="pdfLoading" 
          :icon="pdfLoading ? undefined : Printer"
          class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow" 
          @click="handlePrint(route.params.id)"
        >Print</el-button>
      </el-tooltip>
      <el-tooltip content="Back to SR List" placement="top">
        <el-button size="small" class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow" @click="$router.push('/store-requisition-lists')">Back</el-button>
      </el-tooltip>
    </div>

  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStoreRequisitionStore } from '@/stores/inventory/transaction/storeRequisitionStore'
import { ArrowLeft, Printer } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import Swal from 'sweetalert2'
import { showApiError } from '@/utils/errorHandler'
import { markRejectedItemEdited, buildApprovalResetFields, resetEditedRejectedItems } from '@/utils/approvalReset'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { useProjectSegmentStore } from '@/stores/inventory/setup/projectSegmentStore'
import { useCostCenterStore } from '@/stores/inventory/setup/costCenterStore'
import { useWarehouseStore } from '@/stores/inventory/setup/warehouseStore'
import { useRackStore } from '@/stores/inventory/setup/rackStore'
import { useItemUnitStore } from '@/stores/inventory/setup/itemUnitStore'
import { issueReturnRules } from '@/validation/Rules'
import api from '@/plugins/axios'

const router = useRouter()
const route = useRoute()
const store = useStoreRequisitionStore()
const departmentStore = useDepartmentStore()
const projectStore = useProjectSegmentStore()
const costCenterStore = useCostCenterStore()
const warehouseStore = useWarehouseStore()
const rackStore = useRackStore()
const itemUnitStore = useItemUnitStore()
const saving = ref(false)
const isEdit = computed(() => !!route.params.id)
const isMasterReadonly = computed(() => isEdit.value && form.items.some(item => item.isApproved || item.isRejected))

const isApprovedDetail = (item = {}) => [true, 'true', 'True', 1, '1', 'Approved', 'approved'].includes(item.isApproved || item.IsApproved)
const isRejectedDetail = (item = {}) => [true, 'true', 'True', 1, '1', 'Rejected', 'rejected'].includes(item.isRejected || item.IsRejected)

const rowClass = (item) => {
    if (isRejectedDetail(item)) return 'bg-red-100 border-l-4 border-red-500'
    if (isApprovedDetail(item)) return 'bg-green-50 border-l-4 border-green-500'
    return ''
}

const items = ref([])
const lastItemQuery = ref('')
const editingItemIndex = ref(null)
const originalDetailItems = ref([])
const removedDetailKeys = ref([])
const removedDetailIds = ref([])

// validation
const rules = issueReturnRules

const firstValue = (row = {}, keys = [], fallback = '') => {
  for (const key of keys) {
    const value = row?.[key]
    if (value !== null && value !== undefined && value !== '') return value
  }
  return fallback
}

const firstArray = (row = {}, keys = []) => {
  for (const key of keys) {
    const value = row?.[key]
    if (Array.isArray(value)) return value
  }
  return []
}

const normalizeId = (value) => value === null || value === undefined || value === '' ? null : Number(value)

const normalizeDate = (date) => date && dayjs(date).isValid() ? dayjs(date).format('YYYY-MM-DDTHH:mm:ss') : null

const detailIdKeys = [
  'invStoreRequisitionDetailsId',
  'InvStoreRequisitionDetailsId',
  'invStoreRequisitionDetailId',
  'InvStoreRequisitionDetailId',
  'storeRequisitionDetailsId',
  'StoreRequisitionDetailsId',
  'storeRequisitionDetailId',
  'StoreRequisitionDetailId',
  'transactionDetailsPKId',
  'TransactionDetailsPKId',
  'transactionDetailsPkid',
  'TransactionDetailsPkid',
  'transactionDetailId',
  'TransactionDetailId',
  'detailId',
  'DetailId',
  'id',
  'Id',
]

const getDetailId = (item = {}) => normalizeId(firstValue(item, detailIdKeys, null))

const getDetailKey = (item = {}) => {
  const detailId = getDetailId(item)
  if (detailId) return `detail:${detailId}`

  const itemId = normalizeId(firstValue(item, ['item_id', 'itemId', 'ItemId', 'invItemId', 'InvItemId']))
  const warehouseId = normalizeId(firstValue(item, ['warehouse_id', 'warehouseId', 'WarehouseId', 'wareHouseId', 'WareHouseId', 'invWarehouseId', 'InvWarehouseId']))
  const rackId = normalizeId(firstValue(item, ['rack_id', 'rackId', 'RackId', 'invRackId', 'InvRackId']))
  const referenceDetailId = normalizeId(firstValue(item, ['reference_detail_id', 'referenceDetailId', 'ReferenceDetailId']))

  return `item:${itemId || 0}:warehouse:${warehouseId || 0}:rack:${rackId || 0}:refdetail:${referenceDetailId || 0}`
}

const getApprovalStatusText = (value, isRejected = false) => {
  const normalized = normalizeId(value) || 0
  if (isRejected) return 'Rejected'
  if (normalized === 1) return 'Approved'
  if (normalized === 2) return 'Partial Approved'
  return 'Pending'
}

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}') || {}
  } catch (_error) {
    return {}
  }
}

const getCurrentUserId = () => normalizeId(firstValue(getStoredUser(), ['id', 'Id', 'userId', 'UserId', 'employeeId', 'EmployeeId'], 0)) || 0
const getCurrentCompanyId = () => normalizeId(localStorage.getItem('companyId')) || normalizeId(firstValue(getStoredUser(), ['companyId', 'CompanyId', 'cmnCompanyId', 'CmnCompanyId'], 0)) || 0

const departments = computed(() => {
  const source = Array.isArray(departmentStore.departments) ? departmentStore.departments : departmentStore.departments?.items || departmentStore.departments?.Items || []
  return source.map(department => ({
    id: normalizeId(firstValue(department, ['id', 'Id', 'departmentId', 'DepartmentId'])),
    name: firstValue(department, ['name', 'Name', 'departmentName', 'DepartmentName'], 'N/A'),
  })).filter(department => department.id)
})

const projects = computed(() => {
  const source = Array.isArray(projectStore.projectSegments) ? projectStore.projectSegments : projectStore.projectSegments?.items || projectStore.projectSegments?.Items || []
  return source.map(project => ({
    id: normalizeId(firstValue(project, ['id', 'Id', 'projectId', 'ProjectId', 'projectSegmentId', 'ProjectSegmentId'])),
    name: firstValue(project, ['name', 'Name', 'projectName', 'ProjectName', 'projectSegmentName', 'ProjectSegmentName'], 'N/A'),
  })).filter(project => project.id)
})

const costCenters = computed(() => costCenterStore.costCenters.map(costCenter => ({
  id: normalizeId(firstValue(costCenter, ['id', 'Id', 'costCenterId', 'CostCenterId'])),
  name: firstValue(costCenter, ['name', 'Name', 'costCenterName', 'CostCenterName'], 'N/A'),
})).filter(costCenter => costCenter.id))

const warehouses = computed(() => warehouseStore.warehouses.map(warehouse => ({
  id: normalizeId(firstValue(warehouse, ['id', 'Id', 'warehouseId', 'WarehouseId', 'wareHouseId', 'WareHouseId', 'invWarehouseId', 'InvWarehouseId'])),
  name: firstValue(warehouse, ['name', 'Name', 'warehouseName', 'WarehouseName', 'warehouse_name'], 'N/A'),
})).filter(warehouse => warehouse.id))

const racks = computed(() => rackStore.racks.map(rack => ({
  id: normalizeId(firstValue(rack, ['id', 'Id', 'rackId', 'RackId', 'invRackId', 'InvRackId'])),
  warehouse_id: normalizeId(firstValue(rack, ['warehouse_id', 'warehouseId', 'WarehouseId', 'wareHouseId', 'WareHouseId', 'invWarehouseId', 'InvWarehouseId'])),
  name: firstValue(rack, ['name', 'Name', 'rackName', 'RackName', 'rack_name'], 'N/A'),
})).filter(rack => rack.id && (!itemForm.warehouse_id || String(rack.warehouse_id) === String(itemForm.warehouse_id))))

const itemUnits = computed(() => (itemUnitStore.uoms || itemUnitStore.items_units || []).map(unit => ({
  id: normalizeId(firstValue(unit, ['id', 'Id', 'unitId', 'UnitId', 'invUnitId', 'InvUnitId'])),
  name: firstValue(unit, ['name', 'Name', 'unitName', 'UnitName']),
  short_name: firstValue(unit, ['short_name', 'shortName', 'ShortName', 'code', 'Code']),
})).filter(unit => unit.id))

const form = reactive({
  id: null,
  sr_no: '',
  company_id: getCurrentCompanyId(),
  date: dayjs().format('YYYY-MM-DD'),
  department_id: null,
  preferred_delivery_date: dayjs().format('YYYY-MM-DD'),
  project_id: null,
  project_segment_id: null,
  cost_center_id: null,
  remarks: '',
  doc_status: 'Open',
  approval_status: 'Pending',
  status: 0,
  approvalStatus: 0,
  requisitor: getCurrentUserId(),
  cancel_reason: '',
  ref_type: 'Store Requisition',
  items: []
})

const itemForm = reactive({
  item_id: null,
  item_name: '',
  code: '',
  category_name: '',
  group_name: '',
  warehouse_id: null,
  rack_id: null,
  quantity: 1,
  specification: '',
  item_remarks: '',
  unit_id: null,
  unit_name: 'Pcs',
  current_stock: '0.0000',
  reference_type: 'Store Requisition',
  isApproved: false,
  isRejected: false
})

onMounted(async () => {
  await loadDropdowns()
  if (isEdit.value) {
    const data = await store.fetchStoreRequisition(route.params.id)
    if (data) loadSRToForm(data)
  } else {
    const nextNo = await store.generateSrNo()
    if (nextNo) form.sr_no = nextNo
  }
  hydrateItemUnitIds()
  await fetchItems('')
})

const loadDropdowns = async () => {
  departmentStore.pagination.per_page = 1000
  projectStore.pagination.per_page = 1000
  costCenterStore.pagination.per_page = 1000
  warehouseStore.pagination.per_page = 1000
  rackStore.pagination.per_page = 1000
  itemUnitStore.pagination.per_page = 1000

  const results = await Promise.allSettled([
    departmentStore.fetchDepartments(1),
    projectStore.fetchProjectSegments(1),
    costCenterStore.fetchCostCenters(1),
    warehouseStore.fetchWarehouses(1),
    rackStore.fetchRacks(1),
    itemUnitStore.fetchItemUnits(1),
  ])

  results
    .filter(result => result.status === 'rejected')
    .forEach(result => console.error('Dropdown load failed:', result.reason))

  // if (!form.department_id && departments.value.length) form.department_id = departments.value[0].id
}

const fetchItems = async (query = '') => {
  lastItemQuery.value = query
  if (!itemForm.reference_type) {
    items.value = []
    return
  }
  items.value = await store.fetchItemLookup(query, {
    WarehouseId: itemForm.warehouse_id,
    RackId: itemForm.rack_id,
  })
}

const getItemId = (item = {}) => normalizeId(firstValue(item, ['id', 'Id', 'item_id', 'itemId', 'itemID', 'ItemId', 'ItemID', 'inv_item_id', 'invItemId', 'invItemID', 'InvItemId', 'InvItemID']))
const getItemName = (item = {}) => firstValue(item, ['name', 'Name', 'itemName', 'ItemName', 'item_name', 'invItemName', 'InvItemName', 'description', 'Description'], 'N/A')
const getItemCode = (item = {}) => firstValue(item, ['code', 'Code', 'itemCode', 'ItemCode', 'item_code', 'Item_Code', 'invItemCode', 'InvItemCode', 'barcode', 'Barcode', 'ItemCodeNo', 'itemCodeNo', 'inv_item_code', 'Inv_Item_Code'])
const getItemLabel = (item = {}) => {
  const name = getItemName(item)
  const code = getItemCode(item)
  return code ? `${name} (${code})` : name
}

const ensureSelectedItemOption = (item = {}) => {
  const itemId = getItemId(item)
  if (!itemId || items.value.some(option => getItemId(option) === itemId)) return

  const itemName = firstValue(item, ['item_name', 'itemName', 'ItemName', 'name', 'Name'], '')
  const itemCode = getItemCode(item)
  items.value.push({
    ...item,
    id: itemId,
    itemId,
    item_id: itemId,
    name: itemName,
    itemName,
    item_name: itemName,
    code: itemCode,
    itemCode,
    item_code: itemCode,
    unitName: firstValue(item, ['unit_name', 'unitName', 'UnitName'], 'Pcs'),
    unit_name: firstValue(item, ['unit_name', 'unitName', 'UnitName'], 'Pcs'),
    categoryName: firstValue(item, ['category_name', 'categoryName', 'CategoryName'], ''),
    category_name: firstValue(item, ['category_name', 'categoryName', 'CategoryName'], ''),
    groupName: firstValue(item, ['group_name', 'groupName', 'GroupName'], ''),
    group_name: firstValue(item, ['group_name', 'groupName', 'GroupName'], ''),
  })
}

const getUnitId = (item = {}) => normalizeId(firstValue(item, ['unit_id', 'unitId', 'UnitId', 'invUnitId', 'InvUnitId', 'inv_unit_id', 'itemUnitId', 'ItemUnitId']))
const resolveUnitId = (item = {}) => {
  const directUnitId = getUnitId(item)
  if (directUnitId) return directUnitId

  const unitName = String(firstValue(item, ['unit_name', 'unitName', 'UnitName', 'unit'], '') || '').trim().toLowerCase()
  if (!unitName) return null

  return itemUnits.value.find(unit => {
    const name = String(unit.name || '').trim().toLowerCase()
    const shortName = String(unit.short_name || '').trim().toLowerCase()
    return name === unitName || shortName === unitName
  })?.id || null
}

const hydrateItemUnitIds = () => {
  form.items = form.items.map(item => ({
    ...item,
    unit_id: item.unit_id || resolveUnitId(item),
  }))
}

const applyMetadata = (metadata = {}) => {
  itemForm.item_name = firstValue(metadata, ['item_name', 'itemName', 'ItemName', 'invItemName', 'InvItemName', 'name', 'Name'], itemForm.item_name)
  itemForm.code = getItemCode(metadata) || itemForm.code
  itemForm.category_name = firstValue(metadata, ['category_name', 'categoryName', 'CategoryName', 'category'], itemForm.category_name || 'General')
  itemForm.group_name = firstValue(metadata, ['group_name', 'groupName', 'GroupName', 'itemGroupName'], itemForm.group_name || 'Standard')
  itemForm.unit_id = resolveUnitId(metadata) || itemForm.unit_id
  itemForm.unit_name = firstValue(metadata, ['unit_name', 'unitName', 'UnitName', 'unit'], itemForm.unit_name || 'Pcs')
  itemForm.specification = firstValue(metadata, ['specification', 'Specification'], itemForm.specification)

  const stock = Number(firstValue(metadata, ['current_stock', 'currentStock', 'CurrentStock', 'stock', 'Stock', 'stockQty', 'StockQty'], 0)) || 0
  itemForm.current_stock = stock.toFixed(4)
}

const refreshItemMetadata = async () => {
  if (!itemForm.item_id || !itemForm.warehouse_id) {
    itemForm.current_stock = '0.0000'
    return
  }

  const metadata = await store.fetchItemMetadata(itemForm.item_id, {
    warehouseId: itemForm.warehouse_id,
    companyId: localStorage.getItem('companyId'),
    rackId: itemForm.rack_id,
  })
  applyMetadata(metadata || {})
}

const onItemChange = async (val) => {
  const selected = items.value.find(i => getItemId(i) === val)
  if (selected) {
    itemForm.item_name = getItemName(selected)
    itemForm.code = getItemCode(selected)
    itemForm.category_name = firstValue(selected, ['category_name', 'categoryName', 'CategoryName'], 'General')
    itemForm.group_name = firstValue(selected, ['group_name', 'groupName', 'GroupName'], 'Standard')
    itemForm.unit_name = firstValue(selected, ['unit_name', 'unitName', 'UnitName'], 'Pcs')
    itemForm.unit_id = resolveUnitId({ ...selected, unit_name: itemForm.unit_name }) || null
  }
  await refreshItemMetadata()
}

const onReferenceTypeChange = async () => {
  Object.assign(itemForm, {
    item_id: null,
    item_name: '',
    code: '',
    category_name: '',
    group_name: '',
    unit_id: null,
    unit_name: 'Pcs',
    current_stock: '0.0000',
  })
  await fetchItems('')
}

const fetchRacksForWarehouse = async (warehouseId) => {
  const normalizedWarehouseId = normalizeId(warehouseId)
  if (!normalizedWarehouseId) return
  
  try {
    const res = await api.get(`inv-racks/by-warehouse/${normalizedWarehouseId}`)
    const newRacks = res.data?.data || res.data?.Data || res.data || []
    
    const existingIds = new Set(rackStore.racks.map(r => String(r.id)))
    for (const r of newRacks) {
      if (!existingIds.has(String(r.id))) {
        rackStore.racks.push(r)
      }
    }
  } catch (error) {
    console.error('Rack load failed:', error)
  }
}

const onWarehouseChange = async () => {
  itemForm.rack_id = null
  itemForm.current_stock = '0.0000'
  await fetchRacksForWarehouse(itemForm.warehouse_id)
  await fetchItems(lastItemQuery.value)
  await refreshItemMetadata()
}

const onRackChange = async () => {
  await fetchItems(lastItemQuery.value)
  await refreshItemMetadata()
}

const addItem = () => {
  if (hasRejectedDetailItems() && editingItemIndex.value === null) {
    ElMessage.warning('Rejected detail থাকলে নতুন item add করা যাবে না; rejected item edit করুন.')
    return
  }
  if (!itemForm.item_id) {
    ElMessage.warning('Please select item name')
    return
  }

  const duplicateIndex = form.items.findIndex((item, index) => {
    const leftItem = normalizeId(item.item_id || item.itemId || item.invItemId || item.inv_item_id)
    const rightItem = normalizeId(itemForm.item_id || itemForm.itemId || itemForm.invItemId || itemForm.inv_item_id)
    return index !== editingItemIndex.value && leftItem === rightItem
  })

  if (duplicateIndex !== -1) {
    ElMessage.warning('This item is already added.')
    return
  }

  const wh = warehouses.value.find(w => w.id === itemForm.warehouse_id)
  const rk = racks.value.find(r => r.id === itemForm.rack_id)
  const existingRow = editingItemIndex.value !== null ? form.items[editingItemIndex.value] : null
  const row = {
    ...(existingRow || {}),
    ...itemForm,
    warehouse_name: wh?.name || '',
    rack_name: rk?.name || '',
    isApproved: !!itemForm.isApproved,
    isRejected: !!itemForm.isRejected
  }

  if (editingItemIndex.value !== null && form.items[editingItemIndex.value]) {
    form.items.splice(editingItemIndex.value, 1, row)
  } else {
    form.items.push(row)
  }
  resetItemForm()
}

const removeItem = async (idx) => {
  const item = form.items[idx]
  if (item?.isApproved || !canEditRejectedDetailOnly(item)) {
    ElMessage.warning('Rejected detail থাকলে অন্য item delete করা যাবে না.')
    return
  }
  const detailId = getDetailId(item)
  if (isEdit.value && detailId) {
    const result = await Swal.fire({
      title: 'Remove item?',
      text: 'This existing SR item will be removed after update.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No',
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
    })
    if (!result.isConfirmed) return
    removedDetailIds.value = [...new Set([...removedDetailIds.value, detailId])]
  }
  const detailKey = getDetailKey(item)
  if (detailKey) removedDetailKeys.value = [...new Set([...removedDetailKeys.value, detailKey])]
  form.items.splice(idx, 1)
  if (editingItemIndex.value === idx) {
    resetItemForm()
  } else if (editingItemIndex.value !== null && editingItemIndex.value > idx) {
    editingItemIndex.value -= 1
  }
}

const editItem = async (idx) => {
  const item = form.items[idx]
  if (!item) return
  if (!canEditRejectedDetailOnly(item)) {
    ElMessage.warning('Rejected detail থাকলে শুধু rejected item edit করা যাবে.')
    resetItemForm()
    return
  }

  // Rule 21: Block editing approved items
  if (item.isApproved) {
    ElMessage.warning("Approved item edit/delete করা যাবে না.")
    resetItemForm()
    return
  }

  editingItemIndex.value = idx
  ensureSelectedItemOption(item)
  Object.assign(itemForm, {
    ...item,
    reference_type: item.reference_type || 'Store Requisition',
    quantity: Number(item.quantity || 1),
    current_stock: item.current_stock ?? '0.0000',
    isApproved: !!item.isApproved,
    isRejected: !!item.isRejected
  })

  // Rule 22: Reset rejection flags
  if (itemForm.isRejected) {
    markRejectedItemEdited(itemForm)
    itemForm.isApproved = false
    itemForm.isRejected = false
  }
  await fetchRacksForWarehouse(itemForm.warehouse_id)
  await refreshItemMetadata()
}

const resetItemForm = () => {
  Object.assign(itemForm, {
    id: null,
    detailId: null,
    storeRequisitionDetailId: null,
    invStoreRequisitionDetailId: null,
    item_id: null,
    item_name: '',
    code: '',
    category_name: '',
    group_name: '',
    warehouse_id: null,
    rack_id: null,
    quantity: 1,
    specification: '',
    item_remarks: '',
    unit_id: null,
    unit_name: 'Pcs',
    current_stock: '0.0000',
    reference_type: 'Store Requisition',
    reference_id: null,
    reference_detail_id: null,
    referenceNo: '',
    disburse_qty: 0,
    open_qty: 0,
    close_qty: 0,
    isApproved: false,
    isRejected: false,
    wasRejected: false,
    approvalResetRequired: false
  })
  editingItemIndex.value = null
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

// const handleSave = async (status) => {
//   saving.value = true
//   try {
//     await store.saveStoreRequisition(form)
//     router.push('/store-requisition-lists')
//   } catch (err) {
//     console.error('Save Store Requisition failed:', err)
//   } finally {
//     saving.value = false
//   }
// }
const formRef = ref(null)

const buildDetailPayload = (item = {}) => {
  const detailId = getDetailId(item) || 0
  const invItemId = normalizeId(firstValue(item, ['item_id', 'itemId', 'ItemId', 'invItemId', 'InvItemId']))
  const invUnitId = resolveUnitId(item)
  const warehouseId = normalizeId(firstValue(item, ['warehouse_id', 'warehouseId', 'WarehouseId', 'wareHouseId', 'WareHouseId', 'invWarehouseId', 'InvWarehouseId']))
  const rackId = normalizeId(firstValue(item, ['rack_id', 'rackId', 'RackId', 'invRackId', 'InvRackId']))
  const quantity = Number(item.quantity || 0)
  const disburseQty = Number(firstValue(item, ['disburse_qty', 'disburseQty', 'DisburseQty', 'issueQty', 'IssueQty'], 0)) || 0
  const openQty = Number(firstValue(item, ['open_qty', 'openQty', 'OpenQty'], Math.max(quantity - disburseQty, 0))) || 0
  const closeQty = Number(firstValue(item, ['close_qty', 'closeQty', 'CloseQty'], 0)) || 0

  return resetEditedRejectedApprovalFields({
    id: detailId,
    Id: detailId,
    detailId,
    DetailId: detailId,
    storeRequisitionDetailId: detailId,
    StoreRequisitionDetailId: detailId,
    invStoreRequisitionDetailId: detailId,
    InvStoreRequisitionDetailId: detailId,
    invStoreRequisitionDetailsId: detailId,
    InvStoreRequisitionDetailsId: detailId,
    transactionDetailsPKId: detailId,
    TransactionDetailsPKId: detailId,
    transactionDetailsPkid: detailId,
    TransactionDetailsPkid: detailId,
    transactionDetailId: detailId,
    TransactionDetailId: detailId,
    invItemId,
    InvItemId: invItemId,
    invUnitId,
    InvUnitId: invUnitId,
    wareHouseId: warehouseId,
    WareHouseId: warehouseId,
    ...(rackId ? { invRackId: rackId, InvRackId: rackId } : { invRackId: null, InvRackId: null }),
    quantity,
    Quantity: quantity,
    disburseQty,
    DisburseQty: disburseQty,
    openQty,
    OpenQty: openQty,
    closeQty,
    CloseQty: closeQty,
    specification: item.specification || '',
    Specification: item.specification || '',
    remarks: item.item_remarks || item.remarks || '',
    Remarks: item.item_remarks || item.remarks || '',
    referenceTypeId: 5,
    ReferenceTypeId: 5,
    referenceId: item.reference_id || item.referenceId || null,
    ReferenceId: item.reference_id || item.referenceId || null,
    referenceDetailId: item.reference_detail_id || item.referenceDetailId || null,
    ReferenceDetailId: item.reference_detail_id || item.referenceDetailId || null,
    isApproved: !!item.isApproved,
    IsApproved: !!item.isApproved,
    isRejected: !!item.isRejected,
    IsRejected: !!item.isRejected
  }, item)
}

const buildPayload = () => {
  const currentItems = form.items || []
  const currentKeys = new Set(currentItems.map(getDetailKey))
  const removedKeys = new Set(removedDetailKeys.value)
  const preservedOriginalItems = isEdit.value
    ? originalDetailItems.value.filter(item => {
      const key = getDetailKey(item)
      return key && !currentKeys.has(key) && !removedKeys.has(key)
    })
    : []
  const details = [...currentItems, ...preservedOriginalItems].map(buildDetailPayload)
  const id = normalizeId(form.id) || 0
  const companyId = normalizeId(form.company_id) || getCurrentCompanyId() || 0
  const departmentId = normalizeId(form.department_id) || 0
  const projectSegmentId = normalizeId(form.project_segment_id || form.project_id) || 0
  const costCenterId = normalizeId(form.cost_center_id) || 0
  const requisitor = normalizeId(form.requisitor) || getCurrentUserId() || 0
  const requisitionDate = normalizeDate(form.date)
  const preferredDeliveryDate = normalizeDate(form.preferred_delivery_date || form.date)
  const status = isEdit.value ? Number(form.status || 0) : 0

  return {
    id,
    Id: id,
    refNo: form.sr_no || '',
    RefNo: form.sr_no || '',
    cmnCompanyId: companyId,
    CmnCompanyId: companyId,
    hrmCompanyDepartmentId: departmentId,
    HrmCompanyDepartmentId: departmentId,
    cmnProjectSegmentId: projectSegmentId,
    CmnProjectSegmentId: projectSegmentId,
    anfCostCenterId: costCenterId,
    AnfCostCenterId: costCenterId,
    requisitor,
    Requisitor: requisitor,
    requisitionDate,
    RequisitionDate: requisitionDate,
    prefferedDeliveryDate: preferredDeliveryDate,
    PrefferedDeliveryDate: preferredDeliveryDate,
    status,
    Status: status,
    approvalStatus: 0,
    ApprovalStatus: 0,
    isApproved: 0,
    IsApproved: 0,
    isRejected: false,
    IsRejected: false,
    remarks: form.remarks || '',
    Remarks: form.remarks || '',
    details,
    Details: details,
    deletedDetailIds: removedDetailIds.value,
    DeletedDetailIds: removedDetailIds.value,
  }
}

const loadSRToForm = (data = {}) => {
  const record = firstValue(data, ['storeRequisition', 'StoreRequisition', 'header', 'Header', 'master', 'Master'], data)
  const details = firstArray(data, [
    'details',
    'Details',
    'items',
    'Items',
    'storeRequisitionDetails',
    'StoreRequisitionDetails',
    'invStoreRequisitionDetails',
    'InvStoreRequisitionDetails',
  ])
  const recordDetails = firstArray(record, [
    'details',
    'Details',
    'items',
    'Items',
    'storeRequisitionDetails',
    'StoreRequisitionDetails',
    'invStoreRequisitionDetails',
    'InvStoreRequisitionDetails',
  ])
  const detailRows = details.length ? details : recordDetails
  const mappedDetailRows = detailRows.map(item => {
    const detailId = getDetailId(item)
    return {
      id: detailId,
      Id: detailId,
      detailId,
      DetailId: detailId,
      storeRequisitionDetailId: detailId,
      StoreRequisitionDetailId: detailId,
      invStoreRequisitionDetailId: detailId,
      InvStoreRequisitionDetailId: detailId,
      invStoreRequisitionDetailsId: detailId,
      InvStoreRequisitionDetailsId: detailId,
      transactionDetailsPKId: detailId,
      TransactionDetailsPKId: detailId,
      transactionDetailsPkid: detailId,
      TransactionDetailsPkid: detailId,
      transactionDetailId: detailId,
      TransactionDetailId: detailId,
      item_id: normalizeId(firstValue(item, ['item_id', 'itemId', 'ItemId', 'invItemId', 'InvItemId'])),
      item_name: firstValue(item, ['item_name', 'itemName', 'ItemName', 'invItemName', 'InvItemName', 'name', 'Name', 'description', 'Description']),
      code: getItemCode(item),
      category_name: firstValue(item, ['category_name', 'categoryName', 'CategoryName', 'itemCategoryName', 'ItemCategoryName', 'invItemCategoryName', 'InvItemCategoryName']),
      group_name: firstValue(item, ['group_name', 'groupName', 'GroupName', 'itemGroupName', 'ItemGroupName', 'invItemGroupName', 'InvItemGroupName']),
      warehouse_id: normalizeId(firstValue(item, ['warehouse_id', 'warehouseId', 'WarehouseId', 'wareHouseId', 'WareHouseId', 'invWarehouseId', 'InvWarehouseId'])),
      warehouse_name: firstValue(item, ['warehouse_name', 'warehouseName', 'WarehouseName']),
      rack_id: normalizeId(firstValue(item, ['rack_id', 'rackId', 'RackId', 'invRackId', 'InvRackId'])),
      rack_name: firstValue(item, ['rack_name', 'rackName', 'RackName']),
      quantity: Number(firstValue(item, ['quantity', 'Quantity'], 1)) || 1,
      disburse_qty: Number(firstValue(item, ['disburse_qty', 'disburseQty', 'DisburseQty', 'issueQty', 'IssueQty'], 0)),
      open_qty: Number(firstValue(item, ['openQty', 'OpenQty', 'open_qty'], 0)),
      close_qty: Number(firstValue(item, ['closeQty', 'CloseQty', 'close_qty'], 0)),
      specification: firstValue(item, ['specification', 'Specification']),
      item_remarks: firstValue(item, ['item_remarks', 'itemRemarks', 'ItemRemarks', 'remarks', 'Remarks']),
      unit_id: resolveUnitId(item),
      unit_name: firstValue(item, ['unit_name', 'unitName', 'UnitName', 'uomName', 'UomName', 'unit'], 'Pcs'),
      current_stock: Number(firstValue(item, ['current_stock', 'currentStock', 'CurrentStock', 'stock', 'Stock'], 0)).toFixed(4),
      reference_type: firstValue(item, ['reference_type', 'referenceType', 'ReferenceType'], 'Store Requisition'),
      reference_id: firstValue(item, ['reference_id', 'referenceId', 'ReferenceId']),
      reference_detail_id: firstValue(item, ['reference_detail_id', 'referenceDetailId', 'ReferenceDetailId']),
      referenceNo: firstValue(item, ['referenceNo', 'ReferenceNo', 'referenceRefNo', 'refNo', 'RefNo']),
      isApproved: !!(item.isApproved ?? item.IsApproved),
      isRejected: !!(item.isRejected ?? item.IsRejected)
    }
  })

  Object.assign(form, {
    id: firstValue(record, ['id', 'Id', 'storeRequisitionId', 'StoreRequisitionId']),
    sr_no: firstValue(record, ['sr_no', 'srNo', 'SrNo', 'refNo', 'RefNo'], form.sr_no),
    company_id: normalizeId(firstValue(record, ['company_id', 'companyId', 'CompanyId', 'cmnCompanyId', 'CmnCompanyId'], getCurrentCompanyId())),
    department_id: normalizeId(firstValue(record, ['department_id', 'departmentId', 'DepartmentId', 'hrmCompanyDepartmentId', 'HrmCompanyDepartmentId'])),
    date: dayjs(firstValue(record, ['date', 'Date', 'requisitionDate', 'RequisitionDate'], form.date)).format('YYYY-MM-DD'),
    preferred_delivery_date: dayjs(firstValue(record, ['preferred_delivery_date', 'preferredDeliveryDate', 'prefferedDeliveryDate', 'PrefferedDeliveryDate', 'prefferedDate', 'PrefferedDate'], form.preferred_delivery_date)).format('YYYY-MM-DD'),
    project_id: normalizeId(firstValue(record, ['project_id', 'projectId', 'ProjectId', 'cmnProjectSegmentId', 'CmnProjectSegmentId'])),
    project_segment_id: normalizeId(firstValue(record, ['project_segment_id', 'projectSegmentId', 'ProjectSegmentId', 'cmnProjectSegmentId', 'CmnProjectSegmentId'])),
    cost_center_id: normalizeId(firstValue(record, ['cost_center_id', 'costCenterId', 'CostCenterId', 'anfCostCenterId', 'AnfCostCenterId'])),
    remarks: firstValue(record, ['remarks', 'Remarks'], ''),
    doc_status: firstValue(record, ['statusTitle', 'StatusTitle'], 'Open'),
    approval_status: getApprovalStatusText(
      firstValue(record, ['isApproved', 'IsApproved', 'approvalStatus', 'ApprovalStatus'], 0),
      !!firstValue(record, ['isRejected', 'IsRejected'], false)
    ),
    status: normalizeId(firstValue(record, ['status', 'Status'], 0)),
    approvalStatus: normalizeId(firstValue(record, ['approvalStatus', 'ApprovalStatus'], 0)),
    requisitor: normalizeId(firstValue(record, ['requisitor', 'Requisitor', 'userId', 'UserId'], getCurrentUserId())),
    cancel_reason: firstValue(record, ['cancel_reason', 'cancelReason', 'CancelReason'], ''),
    ref_type: firstValue(record, ['ref_type', 'referenceType', 'ReferenceType'], 'Store Requisition'),
    items: mappedDetailRows,
  })
  originalDetailItems.value = mappedDetailRows.map(item => ({ ...item }))
  removedDetailKeys.value = []
  removedDetailIds.value = []
}

const pdfLoading = ref(false)

const handlePrint = async (id) => {
  if (!id) return
  try {
    pdfLoading.value = true
    const blob = await store.downloadSRPdf(id)
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
    ElMessage.success('PDF opened successfully!')
  } catch (error) {
    ElMessage.error('Failed to open PDF')
  } finally {
    pdfLoading.value = false
  }
}

const handleSave = async (status) => {
  if (!formRef.value) return

  const valid = await formRef.value.validate()
  if (!valid) return
  if (!form.items.length) {
    ElMessage.warning('Please add at least one item')
    return
  }

  const result = await Swal.fire({
    title: 'Are you sure?',
    text: isEdit.value ? 'Are you sure you want to update this Store Requisition data?' : 'Are you sure you want to save this Store Requisition data?',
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
    form.status = isEdit.value ? form.status : 0
    form.approvalStatus = 0
    await store.saveStoreRequisition(buildPayload())
    if (isEdit.value) await resetEditedRejectedItems('SR', route.params.id || form.id, form.items)
    Swal.fire({
      title: 'Success',
      text: isEdit.value ? 'Store Requisition updated successfully' : 'Store Requisition saved successfully',
      icon: 'success',
      timer: 2000,
      showConfirmButton: false
    })
    router.push('/store-requisition-lists')
  } catch (err) {
    showApiError(err, 'Failed to save Store Requisition')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.store-requisition-form {
  background-color: #f9fafb;
}

.action-header-sticky {
  position: -webkit-sticky;
  position: sticky;
  top: 4px;
  z-index: 10;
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

.dense-item-form :deep(.el-form-item) {
  margin-bottom: 0 !important;
}
.dense-item-form :deep(.el-form-item__label) {
  font-size: 10px !important;
  font-weight: 900 !important;
  padding-bottom: 0 !important;
  margin-bottom: -4px !important;
  text-transform: uppercase !important;
  color: #64748b !important;
  letter-spacing: -0.025em !important;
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
  .store-requisition-form {
    max-height: 100vh;
    overflow-x: auto;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }

  .store-requisition-form > .flex.justify-between {
    position: sticky;
    top: 0;
    left: 0;
    width: calc(100vw - 1rem);
    min-width: 0 !important;
    z-index: 50;
  }

  .store-requisition-form > .bg-\[var\(--form-header-bg\)\],
  .store-requisition-form > .bg-\[\#c0d5e8\],
  .store-requisition-form > fieldset,
  .store-requisition-form > .bg-white,
  .store-requisition-form > .overflow-x-auto {
    min-width: 1100px;
  }

  .store-requisition-form > .bg-white table,
  .store-requisition-form > .overflow-x-auto table {
    min-width: 1100px;
  }
}
</style>
