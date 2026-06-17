<template>
  <div class="mob ir-form !p-1">
    <!-- Action Header (Premium Standard Style) -->
    <el-affix :offset="60" :z-index="10">
      <div class="flex justify-between items-center mb-1 bg-white px-2 py-1 rounded shadow-sm border border-gray-200 action-header-sticky">
        <div class="flex items-center gap-3">
          <el-tooltip content="Back to List" placement="top">
            <el-button circle @click="$router.push('/issue-requisition-lists')" size="small" class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none !w-6 !h-6 !min-w-0">
              <el-icon><ArrowLeft /></el-icon>
            </el-button>
          </el-tooltip>
          <div>
            <h1 class="text-base font-bold text-gray-800 tracking-tight leading-none">Issue Requisition (IR)</h1>
            <p class="text-[9px] font-bold text-blue-500 uppercase tracking-widest mt-0.5">Departmental Stock Request</p>
          </div>
        </div>
      </div>
    </el-affix>

    <!-- IR Header Grid (bg-[#c0d5e8]) -->
    <div class="bg-[var(--form-header-bg)] px-2 py-1 rounded border border-gray-400 shadow-inner mb-1">
      <el-form :model="form" label-position="left" label-width="110px" size="small" class="dense-form">
        <el-row :gutter="15">
          <!-- Column 1 -->
          <el-col :span="8">
            <el-form-item label="Ref No:" class="!mb-1">
              <el-input v-model="form.ir_no" placeholder="IS-1857/25" class="compact-input" readonly />
            </el-form-item>
            <el-form-item label="Department:" required>
              <el-select v-model="form.department_id" class="w-full" filterable placeholder="--Select--" :disabled="isMasterReadonly">
                <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="Date:">
              <el-date-picker v-model="form.date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" :disabled="isMasterReadonly" />
            </el-form-item>
          </el-col>

          <!-- Column 2 -->
          <el-col :span="8">
            <el-form-item label="Remarks:">
              <el-input v-model="form.reason" type="textarea" :rows="3" placeholder="For Admin Dept." :disabled="isMasterReadonly" />
            </el-form-item>
          </el-col>

          <!-- Column 3 -->
          <el-col :span="8">
            <el-form-item label=" Status:">
              <el-select v-model="docStatus" class="w-full" disabled>
                <el-option label="Open" :value="0" />
                <el-option label="Partial" :value="1" />
                <el-option label="Closed" :value="2" />
              </el-select>
            </el-form-item>
            <el-form-item label="Approval :">
              <el-select v-model="approvalStatus" class="w-full" disabled>
                <el-option label="Pending" :value="0" />
              </el-select>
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
          <span class="reference-type-box bg-white border border-blue-400 rounded flex items-center px-1">
            <span class="legend-reference-label">Ref Type</span>
            <el-select v-model="form.ref_type" class="reference-type-select" placeholder="--Select--" size="small" @change="onRefTypeChange">
              <el-option label="--Select--" :value="null" />
              <el-option label="Store Requisition" value="Store Requisition" />
              <!-- <el-option label="Direct" value="Direct" /> -->
            </el-select>
            <el-tooltip content="Open SR Selection" placement="top" v-if="form.ref_type === 'Store Requisition'">
               <el-button 
                 size="small" 
                 type="primary" 
                 circle 
                 class="!w-[18px] !h-[18px] !p-0 flex items-center justify-center animate-pulse shadow-sm shadow-blue-200"
                 @click="isSRModalOpen = true"
               >
                 <el-icon :size="10"><CaretRight /></el-icon>
               </el-button>
            </el-tooltip>
          </span>
        </span>
      </legend>
      <el-form v-show="showItemEditBox" :model="itemForm" size="small" label-position="top" class="dense-item-form">
        <el-row :gutter="5">
          <el-col :span="8">
            <div class="flex items-center gap-2 mb-[-4px]">
               <h3 class="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Item Name</h3>
            </div>
            <el-select
              v-model="itemForm.item_id"
              filterable
              remote
              :remote-method="fetchItems"
              class="w-full"
              @change="onItemChange"
              :loading="itemStore.loading"
              placeholder="-Select-"
              :disabled="isItemEditMode"
            >
              <el-option v-for="i in itemStore.items" :key="i.id" :label="i.name" :value="i.id" />
            </el-select>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Code">
              <el-input v-model="itemForm.code" readonly />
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
          <el-col :span="3">
            <el-form-item label="Unit">
              <el-input v-model="itemForm.unit_name" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Quantity">
              <el-input-number v-model="itemForm.quantity" :min="1" controls-position="right" class="!w-full" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="5" class="mt-1 items-end">
          <el-col :span="4">
            <el-form-item label="Ware House">
              <el-select v-model="itemForm.warehouse_id" class="w-full" placeholder="-Select-" @change="onWarehouseChange">
                <el-option v-for="w in warehouseStore.warehouses" :key="w.id" :label="w.name" :value="w.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Rack">
              <el-select v-model="itemForm.rack_id" class="w-full" placeholder="">
                <el-option v-for="r in rackOptions" :key="r.id" :label="r.name" :value="r.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Brand/Origin">
              <el-input v-model="itemForm.brand_origin" />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Specification">
              <el-input v-model="itemForm.specification" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="Remarks">
              <el-input v-model="itemForm.item_remarks" />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Batch/Lot">
              <el-select v-model="itemForm.batch" class="w-full" placeholder="-Select-">
                <el-option label="Batch A" value="Batch A" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="C.Stock">
              <el-input v-model="itemForm.current_stock" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="4" class="flex gap-1 pb-1">
            <el-tooltip content="Add/Update Item" placement="top">
              <el-button size="small" class="flex-1 !h-6 !font-black !bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] !border-none hover:opacity-90" @click="addItem">{{ isItemEditMode ? 'Update' : 'Add' }}</el-button>
            </el-tooltip>
            <el-tooltip content="Clear Entry Form" placement="top">
              <el-button size="small" class="flex-1 !h-6 !font-black !bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 transition-all active:scale-95" @click="resetItemForm">Clear</el-button>
            </el-tooltip>
          </el-col>
        </el-row>
      </el-form>
    </fieldset>

    <!-- Detailed Table -->
    <div class="bg-white p-1 border border-gray-300 rounded shadow-sm">
      <el-tabs type="border-card" class="ir-tabs">
        <el-tab-pane label="Item List">
          <div class="max-h-[340px] overflow-auto">
            <table class="min-w-full border-collapse text-[11px]">
              <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] font-bold select-none sticky top-0 z-10">
                <tr>
                  <th class="th w-[30px]"></th>
                  <th class="th w-[80px]">Code</th>
                  <th class="th w-[75px] text-center">Status</th>
                  <th class="th">Item</th>
                  <th class="th w-[50px]">Unit</th>
                  <th class="th w-[80px] text-right">Quantity</th>
                  <th class="th w-[100px] text-right">Pending Qty</th>
                  <th class="th w-[90px] text-right">Cur. Stock</th>
                  <th class="th w-[120px]">Brand/Origin</th>
                  <th class="th w-[150px]">Ware House</th>
                  <th class="th w-[120px]">Rack</th>
                  <th class="th w-[100px]">Batch</th>
                  <th class="th w-[150px]">Remarks</th>
                  <th class="th w-[30px] text-center">X</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(item, idx) in form.items"
                  :key="idx"
                  @click="handleRowClick(item, idx)"
                  class="hover:bg-blue-50 cursor-pointer transition-colors"
                  :class="[
                    editingItemIndex === idx ? 'bg-blue-100/50' : '',
                    rowClass(item)
                  ]"
                >
                  <td class="td text-center">
                    <el-icon v-if="editingItemIndex === idx"><CaretRight /></el-icon>
                    <span v-else>{{ idx + 1 }}</span>
                  </td>
                  <td class="td font-mono">{{ item.code }}</td>
                  <td class="td text-center">
                      <span v-if="isRejectedDetail(item)" class="px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Rejected</span>
                      <span v-else-if="isApprovedDetail(item)" class="px-1.5 py-0.5 rounded bg-green-600 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Approved</span>
                      <span v-else class="px-1.5 py-0.5 rounded bg-yellow-500 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Pending</span>
                  </td>
                  <td class="td text-blue-700 font-bold bg-blue-50/30">
                    <div>{{ item.item_name }}</div>
                    <div v-if="item.referenceNo" class="text-[9px] text-red-600 font-black tracking-widest uppercase mt-0.5">REF: {{ item.referenceNo }}</div>
                  </td>
                  <td class="td text-center">{{ item.unit_name || 'Pcs' }}</td>
                  <td class="td text-right font-bold">{{ Number(item.quantity || 0).toFixed(2) }}</td>
                  <td class="td text-right">{{ Number(item.pending_qty || item.open_qty || 0).toFixed(2) }}</td>
                  <td class="td text-right font-bold" :class="Number(item.current_stock || 0) <= 0 ? 'text-red-600' : 'text-slate-700'">
                    {{ Number(item.current_stock || 0).toFixed(4) }}
                  </td>
                  <td class="td">{{ item.brand_origin }}</td>
                  <td class="td">{{ item.warehouse_name }}</td>
                  <td class="td">{{ item.rack_name }}</td>
                  <td class="td">{{ item.batch }}</td>
                  <td class="td">{{ item.item_remarks || item.remarks }}</td>
                  <td class="td text-center p-0" @click.stop>
                    <el-tooltip content="Remove Item" placement="top">
                      <button v-if="!item.isApproved" @click="removeItem(idx)" class="bg-[var(--delete-btn-bg)] text-[var(--delete-btn-color)] hover:opacity-90 px-2 rounded font-bold transition-all shadow-sm">X</button>
                      <el-icon v-else class="text-green-600 font-black"><Check /></el-icon>
                    </el-tooltip>
                  </td>
                </tr>
                <tr v-if="form.items.length === 0">
                  <td colspan="13" class="td text-center py-20 text-gray-400 italic font-black uppercase tracking-widest bg-gray-50/50">No items added to this requisition.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </el-tab-pane>
        <el-tab-pane label="Attachment">Attachment content here</el-tab-pane>
      </el-tabs>
    </div>

    <!-- Modals -->
    <SRSelectionModal v-model="isSRModalOpen" @selected="handleSRSelected" />

    <!-- Floating Action Buttons -->
    <div class="fixed bottom-6 right-6 z-[50] flex gap-3 p-3 bg-white/90 backdrop-blur-sm rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-200">
      <el-tooltip content="Save Requisition" placement="top">
        <el-button 
          v-if="isEdit"
          v-can:edit="'issueToolStripMenuItem'"
          size="small" 
          class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow" 
          @click="handleSave('Submitted')" 
          :loading="saving"
        >Update</el-button>
        <el-button 
          v-else
          v-can:add="'issueToolStripMenuItem'"
          size="small" 
          class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow" 
          @click="handleSave('Submitted')" 
          :loading="saving"
        >Save</el-button>
      </el-tooltip>
      <el-tooltip content="Print Issue Requisition" placement="top">
        <el-button 
          v-if="isEdit"
          size="small" 
          :loading="pdfLoading" 
          :icon="pdfLoading ? undefined : Printer"
          class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow" 
          @click="handlePrint(route.params.id)"
        >Print</el-button>
      </el-tooltip>
      <el-tooltip content="Back to IR List" placement="top">
        <el-button size="small" class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow" @click="$router.push('/issue-requisition-lists')">Back</el-button>
      </el-tooltip>
    </div>

  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useIRStore } from '@/stores/inventory/transaction/irStore'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { useWarehouseStore } from '@/stores/inventory/setup/warehouseStore'
import { useRackStore } from '@/stores/inventory/setup/rackStore'
import { useItemCategoryStore } from '@/stores/inventory/setup/itemCategoryStore'
import { useItemGroupStore } from '@/stores/inventory/setup/itemGroupStore'
import { useItemStore } from '@/stores/inventory/setup/itemStore'
import { ArrowLeft, CaretRight, Printer } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import SRSelectionModal from './SRSelectionModal.vue'
import { ElMessage } from 'element-plus'
import { showApiError, getApiErrorData } from '@/utils/errorHandler'
import { markRejectedItemEdited, buildApprovalResetFields, resetEditedRejectedItems } from '@/utils/approvalReset'
import Swal from 'sweetalert2'
import api from '@/plugins/axios'

const router = useRouter()
const route = useRoute()
const store = useIRStore()
const departmentStore = useDepartmentStore()
const warehouseStore = useWarehouseStore()
const rackStore = useRackStore()
const categoryStore = useItemCategoryStore()
const groupStore = useItemGroupStore()
const itemStore = useItemStore()
const saving = ref(false)
const isEdit = computed(() => !!route.params.id)
const isMasterReadonly = computed(() => isEdit.value && form.items.some(item => item.isApproved || item.isRejected))

const isApprovedDetail = (item = {}) => [true, 'true', 'True', 1, '1', 'Approved', 'approved'].includes(item.isApproved || item.IsApproved)
const isRejectedDetail = (item = {}) => [true, 'true', 'True', 1, '1', 'Rejected', 'rejected'].includes(item.isRejected || item.IsRejected)

const rowClass = (item) => {
    if (item.isStockInvalid) return 'bg-red-200 border-l-4 border-red-600'
    if (isRejectedDetail(item)) return 'bg-red-100 border-l-4 border-red-500'
    if (isApprovedDetail(item)) return 'bg-green-50 border-l-4 border-green-500'
    return ''
}
const isSRModalOpen = ref(false)
const editingItemIndex = ref(null)
const showItemEditBox = ref(false)
const isItemEditMode = computed(() => editingItemIndex.value !== null && editingItemIndex.value > -1)

// Helper functions
const toIsoDate = (date) => date ? dayjs(date).format('YYYY-MM-DDTHH:mm:ss') : null
const stringOrEmpty = (val) => val === null || val === undefined ? '' : String(val)
const numberOrZero = (val) => {
  const n = Number(val)
  return isNaN(n) ? 0 : n
}
const getCurrentCompanyId = () => normalizeId(localStorage.getItem('companyId')) || 0
const getInvStoreRequisitionId = () => normalizeId(form.items.find(i => i.referenceId)?.referenceId || null)

const docStatus = computed({
  get: () => Number(form.status ?? 0),
  set: value => { form.status = Number(value ?? 0) },
})

const approvalStatus = computed({
  get: () => Number(form.approval_status ?? form.isApproved ?? 0),
  set: value => { form.approval_status = Number(value ?? 0) },
})

const departments = computed(() => {
  const source = Array.isArray(departmentStore.departments) ? departmentStore.departments : departmentStore.departments?.items || departmentStore.departments?.Items || []
  return source.map(department => ({
    ...department,
    id: department.id ?? department.Id ?? department.departmentId ?? department.DepartmentId,
    name: department.name ?? department.Name ?? department.departmentName ?? department.DepartmentName ?? 'N/A',
  })).filter(department => department.id)
})

const rackOptions = computed(() => {
  if (!itemForm.warehouse_id) return rackStore.racks
  return rackStore.racks.map(rack => ({
    ...rack,
    warehouse_id: normalizeId(firstValue(rack, ['warehouse_id', 'warehouseId', 'WarehouseId', 'wareHouseId', 'WareHouseId', 'invWarehouseId', 'InvWarehouseId']))
  })).filter(r => r.id && String(r.warehouse_id) === String(itemForm.warehouse_id))
})

const form = reactive({
  id: null,
  ir_no: 'IS-1857/25',
  date: dayjs().format('YYYY-MM-DD'),
  department_id: null,
  reason: '',
  status: 0,
  approval_status: 0,
  cancel_reason: '',
  ref_type: null,
  items: []
})

const itemForm = reactive({
  id: 0,
  srId: null,
  srDetailId: null,
  referenceTypeId: null,
  referenceId: null,
  referenceDetailId: null,
  invItemId: null,
  itemId: null,
  item_id: null,
  item_name: '',
  code: '',
  category_id: null,
  category_name: '',
  group_id: null,
  group_name: '',
  department_id: null,
  warehouse_id: null,
  warehouseId: null,
  wareHouseId: null,
  rack_id: null,
  rackId: null,
  invRackId: null,
  quantity: 1,
  requestedQty: 0,
  alreadyIssuedQty: 0,
  openQty: 0,
  brand_origin: '',
  specification: '',
  item_remarks: '',
  batch: null,
  unit_id: null,
  unitId: null,
  invUnitId: null,
  unit_name: 'Pcs',
  current_stock: '0.0',
  isApproved: false,
  isRejected: false
})

watch(isSRModalOpen, (isOpen, wasOpen) => {
  if (!isOpen && wasOpen && form.ref_type === 'Store Requisition') {
    form.ref_type = null
  }
})

onMounted(async () => {
  await loadDropdowns()
  if (isEdit.value) {
    const data = await store.fetchIR(route.params.id)
    if (data) loadIRToForm(data)
  } else {
    form.ir_no = await store.generateIssueNo() || form.ir_no
    // if (!form.department_id && departments.value.length) form.department_id = departments.value[0].id
  }
  await fetchItems('')
})

const loadDropdowns = async () => {
  departmentStore.pagination.per_page = 1000
  warehouseStore.pagination.per_page = 1000
  rackStore.pagination.per_page = 1000
  categoryStore.pagination.per_page = 1000
  groupStore.pagination.per_page = 1000

  const results = await Promise.allSettled([
    departmentStore.fetchDepartments(1),
    warehouseStore.fetchWarehouses(1),
    rackStore.fetchRacks(1),
    categoryStore.fetchCategories(1),
    groupStore.fetchGroups(1),
  ])

  results
    .filter(result => result.status === 'rejected')
    .forEach(result => console.error('Dropdown load failed:', result.reason))
}

const firstValue = (source = {}, keys = [], fallback = '') => {
  for (const key of keys) {
    if (source?.[key] !== undefined && source?.[key] !== null && source?.[key] !== '') return source[key]
  }
  return fallback
}

const normalizeId = (value) => {
  if (value === null || value === undefined || value === '') return null
  const numeric = Number(value)
  return Number.isNaN(numeric) ? value : numeric
}

const itemIdKeys = ['item_id', 'itemId', 'ItemId', 'invItemId', 'InvItemId', 'id', 'Id']
const itemNameKeys = ['item_name', 'itemName', 'ItemName', 'invItemName', 'InvItemName', 'name', 'Name', 'description', 'Description']
const itemCodeKeys = ['code', 'Code', 'itemCode', 'ItemCode', 'item_code', 'ItemCodeNo', 'itemCodeNo', 'invItemCode', 'InvItemCode', 'inv_item_code', 'Inv_Item_Code', 'barcode', 'Barcode']
const categoryIdKeys = ['category_id', 'categoryId', 'CategoryId', 'invCategoryId', 'InvCategoryId', 'itemCategoryId', 'ItemCategoryId']
const categoryNameKeys = ['category_name', 'categoryName', 'CategoryName', 'itemCategoryName', 'ItemCategoryName', 'invCategoryName', 'InvCategoryName', 'invItemCategoryName', 'InvItemCategoryName']
const groupIdKeys = ['group_id', 'groupId', 'GroupId', 'invGroupId', 'InvGroupId', 'itemGroupId', 'ItemGroupId']
const groupNameKeys = ['group_name', 'groupName', 'GroupName', 'itemGroupName', 'ItemGroupName', 'invGroupName', 'InvGroupName', 'invItemGroupName', 'InvItemGroupName']
const unitIdKeys = ['unit_id', 'unitId', 'UnitId', 'invUnitId', 'InvUnitId']
const unitNameKeys = ['unit_name', 'unitName', 'UnitName', 'invUnitName', 'InvUnitName', 'unit']

const fetchItems = async (query = '') => {
  try {
    itemStore.filters.SearchTerm = query
    await itemStore.fetchItems(1)
  } catch (e) {
    console.error(e)
    showApiError(e, 'Failed to load items')
  }
}

const onItemChange = (val) => {
  const s = itemStore.items.find(i => String(i.id) === String(val))
  if (s) {
    itemForm.invItemId = s.id
    itemForm.itemId = s.id
    itemForm.item_name = firstValue(s, itemNameKeys, '')
    itemForm.code = firstValue(s, itemCodeKeys, '')
    itemForm.category_id = normalizeId(firstValue(s, categoryIdKeys, null))
    itemForm.category_name = firstValue(s, categoryNameKeys, '')
    itemForm.group_id = normalizeId(firstValue(s, groupIdKeys, null))
    itemForm.group_name = firstValue(s, groupNameKeys, '')
    itemForm.unit_id = normalizeId(firstValue(s, unitIdKeys, null))
    itemForm.unitId = itemForm.unit_id
    itemForm.invUnitId = itemForm.unit_id
    itemForm.unit_name = firstValue(s, unitNameKeys, 'Pcs')
    itemForm.current_stock = firstValue(s, ['current_stock', 'currentStock', 'CurrentStock', 'stock', 'Stock'], 0)
    itemForm.specification = firstValue(s, ['specification', 'Specification'], itemForm.specification)
  }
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
  if (itemForm.warehouse_id) {
    await fetchRacksForWarehouse(itemForm.warehouse_id)
  }
}

const validateItemForm = () => {
  if (!itemForm.item_id) {
    ElMessage.warning('Please select item name')
    return false
  }
  if (Number(itemForm.quantity || 0) <= 0) {
    ElMessage.warning('Quantity must be greater than 0')
    return false
  }
  const isLinked = itemForm.referenceTypeId === 1 || itemForm.referenceDetailId
  if (isLinked) {
    const openQty = Number(itemForm.pending_qty || itemForm.openQty || itemForm.open_qty || 0)
    if (openQty > 0 && Number(itemForm.quantity || 0) > openQty) {
      ElMessage.warning('Quantity cannot exceed open quantity')
      return false
    }
  }
  return true
}

const addItem = () => {
  if (hasRejectedDetailItems() && editingItemIndex.value === null) {
    ElMessage.warning('Rejected detail থাকলে নতুন item add করা যাবে না; rejected item edit করুন.')
    return
  }
  if (!validateItemForm()) return
  const wh = warehouseStore.warehouses.find(w => String(w.id) === String(itemForm.warehouse_id))
  const rk = rackStore.racks.find(r => String(r.id) === String(itemForm.rack_id))
  const row = {
    ...itemForm,
    itemId: itemForm.item_id,
    invItemId: itemForm.item_id,
    unitId: itemForm.unit_id,
    invUnitId: itemForm.unit_id,
    warehouseId: itemForm.warehouse_id,
    wareHouseId: itemForm.warehouse_id,
    rackId: itemForm.rack_id,
    invRackId: itemForm.rack_id,
    departmentId: itemForm.department_id || form.department_id,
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

const removeItem = (idx) => {
  const item = form.items[idx]
  if (item?.isApproved || !canEditRejectedDetailOnly(item)) {
    ElMessage.warning('Rejected detail থাকলে অন্য item delete করা যাবে না.')
    return
  }
  form.items.splice(idx, 1)
  if (editingItemIndex.value === idx) {
    resetItemForm()
  } else if (editingItemIndex.value !== null && editingItemIndex.value > idx) {
    editingItemIndex.value -= 1
  }
}

const ensureSelectedItemOption = (item = {}) => {
  const itemId = normalizeId(firstValue(item, itemIdKeys, null))
  if (!itemId || itemStore.items.some(i => String(i.id) === String(itemId))) return
  itemStore.items.push({
    id: itemId,
    name: firstValue(item, itemNameKeys, ''),
    code: firstValue(item, itemCodeKeys, ''),
    category_id: normalizeId(firstValue(item, categoryIdKeys, null)),
    category_name: firstValue(item, categoryNameKeys, ''),
    group_id: normalizeId(firstValue(item, groupIdKeys, null)),
    group_name: firstValue(item, groupNameKeys, ''),
    unit_id: normalizeId(firstValue(item, unitIdKeys, null)),
    unit_name: firstValue(item, unitNameKeys, 'Pcs'),
  })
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
  showItemEditBox.value = true
  ensureSelectedItemOption(item)

  const itemId = normalizeId(firstValue(item, itemIdKeys, item.item_id));
  if (itemId && (!item.code || !firstValue(item, categoryNameKeys, '') || !firstValue(item, groupNameKeys, ''))) {
    try {
      const fetchedItem = await itemStore.fetchItem(itemId);
      if (fetchedItem) {
        item.code = fetchedItem.code || item.code;
        item.category_name = fetchedItem.category_name || item.category_name;
        item.group_name = fetchedItem.group_name || item.group_name;
      }
    } catch (e) {
      console.error('Failed to fetch item details', e);
    }
  }

  Object.assign(itemForm, {
    ...item,
    item_id: itemId,
    item_name: firstValue(item, itemNameKeys, ''),
    code: firstValue(item, itemCodeKeys, ''),
    category_id: normalizeId(firstValue(item, categoryIdKeys, item.category_id)),
    category_name: firstValue(item, categoryNameKeys, ''),
    group_id: normalizeId(firstValue(item, groupIdKeys, item.group_id)),
    group_name: firstValue(item, groupNameKeys, ''),
    warehouse_id: normalizeId(firstValue(item, ['warehouse_id', 'warehouseId', 'wareHouseId'], item.warehouse_id)),
    rack_id: normalizeId(firstValue(item, ['rack_id', 'rackId', 'invRackId'], item.rack_id)),
    unit_id: normalizeId(firstValue(item, unitIdKeys, item.unit_id)),
    unit_name: firstValue(item, unitNameKeys, 'Pcs'),
    quantity: Number(item.quantity || 1),
    current_stock: item.current_stock ?? '0.0',
    isApproved: !!item.isApproved,
    isRejected: !!item.isRejected
  })

  // Rule 22: Reset rejection flags
  if (itemForm.isRejected) {
    markRejectedItemEdited(itemForm)
    itemForm.isApproved = false
    itemForm.isRejected = false
  }

  if (itemForm.warehouse_id) {
    await fetchRacksForWarehouse(itemForm.warehouse_id)
  }
  
  showItemEditBox.value = true
}

const handleRowClick = (_item, idx) => {
  editItem(idx)
}

const resetItemForm = () => {
  Object.assign(itemForm, {
    id: 0,
    srId: null,
    srDetailId: null,
    referenceTypeId: null,
    referenceId: null,
    referenceDetailId: null,
    invItemId: null,
    itemId: null,
    item_id: null,
    item_name: '',
    code: '',
    category_id: null,
    category_name: '',
    group_id: null,
    group_name: '',
    department_id: null,
    warehouse_id: null,
    warehouseId: null,
    wareHouseId: null,
    rack_id: null,
    rackId: null,
    invRackId: null,
  quantity: 1,
  requestedQty: 0,
  alreadyIssuedQty: 0,
  openQty: 0,
  brand_origin: '',
    specification: '',
    item_remarks: '',
    batch: null,
    unit_id: null,
    unitId: null,
    invUnitId: null,
    unit_name: 'Pcs',
    current_stock: '0.0',
    isApproved: false,
    isRejected: false,
    wasRejected: false,
    approvalResetRequired: false
  })
  editingItemIndex.value = null
  showItemEditBox.value = false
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

const normalizeItemRow = (item = {}) => ({
  ...item,
  id: normalizeId(firstValue(item, ['id', 'Id', 'detailId', 'DetailId'], 0)) || 0,
  srId: normalizeId(firstValue(item, ['srId', 'SrId', 'invStoreRequisitionId', 'InvStoreRequisitionId', 'storeRequisitionId', 'StoreRequisitionId', 'referenceId', 'ReferenceId'], null)),
  srDetailId: normalizeId(firstValue(item, ['srDetailId', 'SrDetailId', 'invStoreRequisitionDetailId', 'InvStoreRequisitionDetailId', 'storeRequisitionDetailId', 'StoreRequisitionDetailId', 'referenceDetailId', 'ReferenceDetailId'], null)),
  referenceTypeId: 5,
  referenceId: normalizeId(firstValue(item, ['referenceId', 'ReferenceId', 'srId', 'SrId', 'invStoreRequisitionId', 'InvStoreRequisitionId', 'storeRequisitionId', 'StoreRequisitionId'], null)),
  referenceNo: firstValue(item, ['referenceNo', 'ReferenceNo', 'referenceRefNo', 'refNo', 'RefNo', 'srNo', 'SrNo', 'srRefNo', 'SrRefNo', 'transNo', 'TransNo'], ''),
  referenceDetailId: normalizeId(firstValue(item, ['referenceDetailId', 'ReferenceDetailId', 'srDetailId', 'SrDetailId', 'invStoreRequisitionDetailId', 'InvStoreRequisitionDetailId', 'storeRequisitionDetailId', 'StoreRequisitionDetailId'], null)),
  invItemId: normalizeId(firstValue(item, ['invItemId', 'InvItemId', 'itemId', 'ItemId', 'item_id', 'invItemID'], null)),
  itemId: normalizeId(firstValue(item, ['itemId', 'ItemId', 'invItemId', 'InvItemId', 'item_id', 'invItemID'], null)),
  item_id: normalizeId(firstValue(item, itemIdKeys, null)),
  item_name: firstValue(item, itemNameKeys, ''),
  code: firstValue(item, itemCodeKeys, ''),
  category_id: normalizeId(firstValue(item, categoryIdKeys, null)),
  category_name: firstValue(item, categoryNameKeys, ''),
  group_id: normalizeId(firstValue(item, groupIdKeys, null)),
  group_name: firstValue(item, groupNameKeys, ''),
  department_id: normalizeId(firstValue(item, ['department_id', 'departmentId', 'DepartmentId'], null)),
  departmentId: normalizeId(firstValue(item, ['departmentId', 'DepartmentId', 'department_id'], null)),
  warehouse_id: normalizeId(firstValue(item, ['warehouse_id', 'warehouseId', 'WarehouseId', 'wareHouseId', 'WareHouseId'], null)),
  warehouseId: normalizeId(firstValue(item, ['warehouseId', 'WarehouseId', 'wareHouseId', 'WareHouseId', 'warehouse_id'], null)),
  wareHouseId: normalizeId(firstValue(item, ['wareHouseId', 'WareHouseId', 'warehouseId', 'WarehouseId', 'warehouse_id'], null)),
  warehouse_name: firstValue(item, ['warehouse_name', 'warehouseName', 'WarehouseName', 'wareHouseName', 'WareHouseName'], ''),
  rack_id: normalizeId(firstValue(item, ['rack_id', 'rackId', 'RackId', 'invRackId', 'InvRackId'], null)),
  rackId: normalizeId(firstValue(item, ['rackId', 'RackId', 'invRackId', 'InvRackId', 'rack_id'], null)),
  invRackId: normalizeId(firstValue(item, ['invRackId', 'InvRackId', 'rackId', 'RackId', 'rack_id'], null)),
  rack_name: firstValue(item, ['rack_name', 'rackName', 'RackName'], ''),
  quantity: (() => {
    const requestedQty = Number(firstValue(item, ['openQty', 'OpenQty', 'quantity', 'Quantity', 'reqQuantity', 'ReqQuantity', 'issueQuantity', 'IssueQuantity', 'pendingQty', 'PendingQty'], 0)) || 0
    const stockQty = Number(firstValue(item, ['current_stock', 'currentStock', 'CurrentStock', 'stock', 'Stock'], 0)) || 0
    return stockQty > 0 ? Math.min(requestedQty || stockQty, stockQty) : requestedQty
  })(),
  requestedQty: Number(firstValue(item, ['requestedQty', 'RequestedQty', 'reqQuantity', 'ReqQuantity', 'quantity', 'Quantity'], 0)) || 0,
  alreadyIssuedQty: Number(firstValue(item, ['alreadyIssuedQty', 'AlreadyIssuedQty', 'issuedQty', 'IssuedQty'], 0)) || 0,
  openQty: Number(firstValue(item, ['pendingQty', 'PendingQty', 'openQty', 'OpenQty', 'open_qty', 'balanceQty', 'BalanceQty'], 0)) || 0,
  pending_qty: Number(firstValue(item, ['pendingQty', 'PendingQty', 'pending_qty', 'openQty', 'OpenQty', 'open_qty', 'balanceQty', 'BalanceQty'], 0)) || 0,
  current_stock: firstValue(item, ['current_stock', 'currentStock', 'CurrentStock', 'stock', 'Stock'], '0.0'),
  brand_origin: firstValue(item, ['brand_origin', 'brandOrigin', 'BrandOrigin', 'brand', 'Brand', 'origin', 'Origin'], ''),
  specification: firstValue(item, ['specification', 'Specification'], ''),
  item_remarks: firstValue(item, ['item_remarks', 'itemRemarks', 'ItemRemarks', 'remarks', 'Remarks'], ''),
  batch: firstValue(item, ['batch', 'Batch', 'batchNo', 'BatchNo', 'batch_no'], null),
  unit_id: normalizeId(firstValue(item, unitIdKeys, null)),
  unitId: normalizeId(firstValue(item, unitIdKeys, null)),
  invUnitId: normalizeId(firstValue(item, unitIdKeys, null)),
  unit_name: firstValue(item, unitNameKeys, 'Pcs'),
  isApproved: !!(item.isApproved ?? item.IsApproved),
  isRejected: !!(item.isRejected ?? item.IsRejected)
})

const loadIRToForm = (data = {}) => {
  form.id = data.id ?? data.Id ?? null
  form.ir_no = firstValue(data, ['ir_no', 'refNo', 'issueNo', 'transNo'], form.ir_no)
  form.date = dayjs(firstValue(data, ['date', 'issueDate', 'receivedDate'], form.date)).format('YYYY-MM-DD')
  form.department_id = normalizeId(firstValue(data, ['department_id', 'departmentId', 'DepartmentId'], form.department_id))
  form.reason = firstValue(data, ['reason', 'remarks'], '')
  form.status = 0
  form.approval_status = Number(firstValue(data, ['approval_status', 'approvalStatus', 'ApprovalStatus', 'isApproved', 'IsApproved'], 0) || 0)
  form.cancel_reason = firstValue(data, ['cancel_reason', 'cancelReason'], '')
  form.ref_type = firstValue(data, ['ref_type', 'refType'], null)
  form.items = (data.items || data.details || []).map(normalizeItemRow)
}

const onRefTypeChange = (val) => {
  if (val === 'Store Requisition') {
    resetItemForm()
    isSRModalOpen.value = true
    return
  }

  if (val === 'Direct') {
    resetItemForm()
    showItemEditBox.value = true
    return
  }

  resetItemForm()
}

const handleSRSelected = (items = []) => {
  const rows = Array.isArray(items) ? items : []
  let addedCount = 0

  rows.forEach(item => {
    const normalized = normalizeItemRow(item)
    const detailId = normalized.referenceDetailId || normalized.srDetailId || normalized.id
    const exists = detailId && form.items.find(i => String(i.referenceDetailId || i.srDetailId || i.id) === String(detailId))

    if (!exists) {
      form.items.push({
        ...normalized,
        id: 0,
        referenceTypeId: 5,
        referenceDetailId: detailId,
        department_id: normalized.department_id || form.department_id,
        departmentId: normalized.departmentId || form.department_id,
      })
      addedCount += 1
    }
  })
  if (addedCount) {
    resetItemForm()
    ElMessage.success(`Integrated ${addedCount} items from SR`)
  } else {
    ElMessage.warning('No new item found for selected SR')
  }
}

const validateBeforeSave = () => {
  if (!form.department_id) {
    ElMessage.warning('Please select a department')
    return false
  }

  if (!form.items.length) {
    ElMessage.warning('Item list cannot be empty')
    return false
  }

  const invalidItem = form.items.find(item => !normalizeId(firstValue(item, ['item_id', 'itemId', 'invItemId'], null)))
  if (invalidItem) {
    ElMessage.warning('Each row must have item id')
    return false
  }

  const invalidQuantity = form.items.find(item => Number(item.quantity || 0) <= 0)
  if (invalidQuantity) {
    ElMessage.warning('Quantity must be greater than 0')
    return false
  }

  const overStockItem = form.items.find(item => {
    const isLinked = item.referenceTypeId === 1 || item.referenceDetailId
    if (!isLinked) return false
    const openQty = Number(item.pending_qty || item.openQty || item.open_qty || 0)
    return openQty > 0 && Number(item.quantity || 0) > openQty
  })
  if (overStockItem) {
    ElMessage.warning(`${overStockItem.item_name || 'Item'} quantity cannot exceed open quantity`)
    return false
  }

  return true
}

const pdfLoading = ref(false)

const handlePrint = async (id) => {
  if (!id) return
  try {
    pdfLoading.value = true
    const blob = await store.downloadIRPdf(id)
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
  if (!validateBeforeSave()) return

  const result = await Swal.fire({
    title: 'Are you sure?',
    text: isEdit.value ? 'Are you sure you want to update this Issue data?' : 'Are you sure you want to save this Issue data?',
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
    const payload = {
      id: isEdit.value ? numberOrZero(form.id || route.params.id) : 0,
      refNo: stringOrEmpty(form.ir_no),
      cmnCompanyId: getCurrentCompanyId(),
      date: toIsoDate(form.date),
      remarks: stringOrEmpty(form.reason),
      status: isEdit.value ? Number(form.status || 0) : 0,
      approvalStatus: Number(form.approval_status || 0),
      isApproved: 0,
      isCancel: false,
      isClose: false,
      invStoreRequisitionId: getInvStoreRequisitionId(),
      details: form.items.map(item => resetEditedRejectedApprovalFields({
        id: isEdit.value ? numberOrZero(item.id) : 0,
        invIssueId: isEdit.value ? numberOrZero(form.id || route.params.id) : 0,
        invItemId: item.item_id || item.itemId || item.invItemId,
        invUnitId: item.unit_id || item.unitId || item.invUnitId,
        wareHouseId: item.warehouse_id || item.warehouseId || item.wareHouseId,
        invRackId: item.rack_id || item.rackId || item.invRackId,
        quantity: Number(item.quantity || 0),
        remarks: item.item_remarks || item.remarks,
        referenceTypeId: 5, // SR
        referenceId: item.referenceId || item.srId || null,
        referenceDetailId: item.referenceDetailId || item.srDetailId || null,
        batchId: normalizeId(item.batchId),
        rate: Number(item.rate || 0),
        isApproved: !!item.isApproved,
        isRejected: !!item.isRejected
      }, item)),
    }
    await store.saveIR(payload)
    if (isEdit.value) await resetEditedRejectedItems('ISSUE', route.params.id || form.id, form.items)
    Swal.fire({
      title: 'Success',
      text: isEdit.value ? 'Issue Requisition updated successfully' : 'Issue Requisition saved successfully',
      icon: 'success',
      timer: 2000,
      showConfirmButton: false
    })
    router.push('/issue-requisition-lists')
  } catch (err) {
    console.error('Save IR failed:', err)
    
    const errorData = getApiErrorData(err)
    let stockErrorItemIds = []
    let stockErrorMsg = ''

    if (errorData?.errors) {
      Object.keys(errorData.errors).forEach(key => {
        if (key.startsWith('StockError_')) {
          const itemId = key.split('_')[1]
          stockErrorItemIds.push(Number(itemId))
          stockErrorMsg = errorData.errors[key][0]
        }
      })
    }

    if (stockErrorItemIds.length > 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Stock Not Available',
        text: stockErrorMsg,
        confirmButtonText: 'OK'
      })

      form.items.forEach(item => {
        const id = Number(item.item_id || item.itemId || item.invItemId)
        if (stockErrorItemIds.includes(id)) {
          item.isStockInvalid = true
        } else {
          item.isStockInvalid = false
        }
      })
    } else {
      showApiError(err, 'Failed to save issue requisition')
    }
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.ir-form {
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
.td { 
  border: 1px solid #eee; padding: 4px 6px; 
  background-color: var(--table-body-bg); color: var(--table-body-color);
}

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

.dense-item-form :deep(.el-select .el-input.is-disabled .el-input__inner),
.dense-item-form :deep(.el-input.is-disabled .el-input__inner),
.dense-item-form :deep(.el-input__inner[readonly]) {
  color: #000 !important;
  -webkit-text-fill-color: #000 !important;
  font-weight: 700 !important;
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
  .ir-form {
    max-height: 100vh;
    overflow-x: auto;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }

  .ir-form > .flex.justify-between {
    position: sticky;
    top: 0;
    left: 0;
    width: calc(100vw - 1rem);
    min-width: 0 !important;
    z-index: 50;
  }

  .ir-form > .bg-\[var\(--form-header-bg\)\],
  .ir-form > fieldset,
  .ir-form > .bg-white,
  .ir-form > .overflow-x-auto {
    min-width: 1100px;
  }

  .ir-form > .bg-white table,
  .ir-form > .overflow-x-auto table {
    min-width: 1100px;
  }
}
</style>
