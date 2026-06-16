<template>
  <div class="mob pr-form !p-1">
    <!-- Action Header -->
    <el-affix :offset="60" :z-index="10">
      <div class="flex justify-between items-center mb-1 bg-white px-2 py-1 rounded shadow-sm border border-gray-200 action-header-sticky">
        <div class="flex items-center gap-3">
          <el-tooltip content="Back to PR List" placement="top">
            <el-button circle @click="$router.push('/purchase-requisition-lists')" size="small" class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none !w-6 !h-6 !min-w-0">
              <el-icon><ArrowLeft /></el-icon>
            </el-button>
          </el-tooltip>
          <div>
            <h1 class="text-base font-bold text-gray-800 tracking-tight leading-none">Purchase Requisition</h1>
            <p class="text-[9px] font-bold text-blue-500 uppercase tracking-widest mt-0.5">Aman Group Inventory System</p>
          </div>
        </div>
      </div>
    </el-affix>

    <!-- Main Form Grid (Dense Screenshot Style - Refined) -->
    <div class="bg-[var(--form-header-bg)] px-2 py-1 rounded border border-gray-400 shadow-inner mb-1">
      <el-form :model="form" :rules="rules" ref="formRef" label-position="left" label-width="100px" size="small" class="dense-form">
        <el-row :gutter="20">
          <!-- Left Col -->
          <el-col :span="6">
            <el-form-item label="Ref No:" prop="pr_no" class="!mb-1">
              <el-input v-model="form.pr_no" readonly placeholder="PR-XXXX/XX" class="compact-input" />
            </el-form-item>
            <p v-if="getError('pr_no')" class="text-[10px] text-red-500 mt-0"> {{ getError('pr_no') }} </p>
            <el-form-item label="Department:" prop="department_id" class="!mb-1">
              <el-select v-model="form.department_id" class="w-full" filterable placeholder="--Select--" :disabled="isMasterReadonly">
                <el-option
                  v-if="form.department_id && !departments.some(d => String(d.id) === String(form.department_id))"
                  :label="form.department_name || 'Selected Department'"
                  :value="form.department_id"
                />
                <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
              </el-select>
            </el-form-item>
            <p v-if="getError('department_id')" class="text-[10px] text-red-500 mt-0"> {{ getError('department_id') }} </p>
            <el-form-item label="Date:" prop="date" class="!mb-1">
              <el-date-picker v-model="form.date" type="date" class="!w-full" format="DD-MMMM-YYYY" :disabled="isMasterReadonly" />
            </el-form-item>
            <p v-if="getError('date')" class="text-[10px] text-red-500 mt-0"> {{ getError('date') }} </p>
            <el-form-item label="Delivery Date:" prop="delivery_date" class="!mb-1">
              <el-date-picker v-model="form.delivery_date" type="date" class="!w-full" format="DD-MMMM-YYYY" :disabled="isMasterReadonly" />
            </el-form-item>
            <p v-if="getError('delivery_date')" class="text-[10px] text-red-500 mt-0"> {{ getError('delivery_date') }} </p>
          </el-col>
          
          <!-- Mid Col -->
          <el-col :span="4">
            <el-form-item v-if="showVehicleField" label="Veh No:" class="!mb-1">
              <el-select v-model="form.inv_vehicle_id" class="w-full" filterable clearable placeholder="--Select Vehicle--" :disabled="isMasterReadonly" :loading="vehicalStore.loading">
                <el-option v-for="v in vehicalStore.vehicals" :key="v.id" :label="`${v.vehical_no || v.vehical_reg_no} ${v.name_of_driver ? '('+v.name_of_driver+')' : ''}`" :value="v.id" />
              </el-select>
            </el-form-item>
            <div :class="['py-0', showVehicleField ? 'pl-[100px]' : 'pl-0']">
              <el-checkbox v-model="form.is_direct" label="Is Direct" :disabled="isMasterReadonly" />
            </div>
          </el-col>

          <!-- Remarks Col -->
          <el-col :span="8">
            <el-form-item label="Remarks:" class="!mb-1">
              <el-input v-model="form.remarks" type="textarea" :rows="4" placeholder="Enter remarks..." :disabled="isMasterReadonly" />
            </el-form-item>
          </el-col>

          <!-- Right Col -->
          <el-col :span="6">
            <el-form-item label="Doc. Status:" prop="status" class="!mb-1">
              <el-input v-model="form.status" readonly class="compact-input font-bold" />
            </el-form-item>
            <p v-if="getError('status')" class="text-[10px] text-red-500 mt-0"> {{ getError('status') }} </p>

            <el-form-item label="App. Status:" class="!mb-1">
              <span class="compact-approval-status" :class="approvalBadgeClass">
                {{ approvalStatusText }}
              </span>
            </el-form-item>
            <el-form-item label="Project:" prop="project_id" class="!mb-1">
              <el-select v-model="form.project_id" class="w-full" filterable placeholder="--Select--" :disabled="isMasterReadonly">
                <el-option v-for="p in projects" :key="p.id" :label="p.name" :value="p.id" />
              </el-select>
            </el-form-item>
            <p v-if="getError('project_id')" class="text-[10px] text-red-500 mt-0"> {{ getError('project_id') }} </p>
            <el-form-item label="Cost Center:" prop="cost_center_id" class="!mb-1">
              <el-select v-model="form.cost_center_id" class="w-full" filterable placeholder="--Select--" :disabled="isMasterReadonly">
                <el-option v-for="c in costCenters" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
            <p v-if="getError('cost_center_id')" class="text-[10px] text-red-500 mt-0"> {{ getError('cost_center_id') }} </p>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Item List Inline Input (Screenshot Grid) -->
    <fieldset class="border border-blue-400 p-1.5 rounded mb-1 bg-white/50">
      <legend class="px-1">
        <span class="item-list-header">
          <span class="item-list-title-box text-xs font-bold text-blue-800 uppercase bg-white border border-blue-400 rounded">
            Item List
          </span>
          <span class="reference-type-box bg-white border border-blue-400 rounded">
            <span class="legend-reference-label">Ref Type</span>
            <el-select v-model="itemForm.reference_type" class="reference-type-select" placeholder="--Select--" size="small" @change="onReferenceTypeChange">
              <el-option label="Purchase Requisition" value="Purchase Requisition" />
            </el-select>
          </span>
        </span>
      </legend>
      <el-form :model="itemForm" ref="itemFormRef" size="small" label-position="top" class="dense-item-form">
        <el-row :gutter="5">
          <el-col :span="6">
            <el-form-item label="Item Name" prop="item_id" :error="itemErrors.item_id" :show-message="false">
              <el-select v-model="itemForm.item_id" filterable remote :remote-method="fetchItems" class="w-full" placeholder="--Select--" @change="onItemChange">
                <el-option
                  v-if="itemForm.item_id && !items.some(i => String(getItemId(i)) === String(itemForm.item_id))"
                  :label="itemForm.item_name ? (itemForm.code ? `${itemForm.item_name} (${itemForm.code})` : itemForm.item_name) : 'Selected Item'"
                  :value="itemForm.item_id"
                />
                <el-option v-for="i in items" :key="getItemId(i)" :label="getItemLabel(i)" :value="getItemId(i)" />
              </el-select>
            </el-form-item>
            <p v-if="itemErrors.item_id" class="text-xs text-red-500 mt-1">{{ itemErrors.item_id }}</p>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Code">
              <el-input v-model="itemForm.code" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Category">
              <el-input v-model="itemForm.category_name" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Group">
              <el-input v-model="itemForm.group_name" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="Ware House" prop="warehouse_id" :error="itemErrors.warehouse_id" :show-message="false">
              <el-select v-model="itemForm.warehouse_id" filterable class="w-full" placeholder="--Select--" @change="onWarehouseChange">
                <el-option
                  v-if="itemForm.warehouse_id && !warehouses.some(w => String(w.id) === String(itemForm.warehouse_id))"
                  :label="itemForm.warehouse_name || 'Selected Warehouse'"
                  :value="itemForm.warehouse_id"
                />
                <el-option v-for="w in warehouses" :key="w.id" :label="w.name" :value="w.id" />
              </el-select>
            </el-form-item>
            <p v-if="itemErrors.warehouse_id" class="text-xs text-red-500 mt-1">{{ itemErrors.warehouse_id }}</p>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Rack">
              <el-select v-model="itemForm.rack_id" class="w-full" placeholder="--Select--" :disabled="!itemForm.warehouse_id" :loading="rackStore.loading" @change="onRackChange">
                <el-option v-for="r in racks" :key="r.id" :label="r.name" :value="r.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Req Quantity" prop="quantity" :error="itemErrors.quantity" :show-message="false">
              <el-input-number v-model="itemForm.quantity" :min="1" controls-position="right" class="!w-full" @change="onQuantityChange" />
            </el-form-item>
            <p v-if="itemErrors.quantity" class="text-xs text-red-500 mt-1">{{ itemErrors.quantity }}</p>
          </el-col>
        </el-row>
        
        <el-row :gutter="5" class="mt-2">
          <el-col :span="2">
            <el-form-item label="Brand/Origin">
              <el-input v-model="itemForm.brand_origin" />
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Specification">
              <el-input v-model="itemForm.specification" />
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Remarks">
              <el-input v-model="itemForm.item_remarks" />
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Last Pur. Price">
              <el-input v-model="itemForm.last_purchase_price" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Proposed Rate">
              <el-input-number v-model="itemForm.proposed_rate" :min="0" :precision="2" controls-position="right" class="!w-full" />
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Unit">
              <el-input v-model="itemForm.unit_name" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="C.Stock">
              <el-input v-model="itemForm.current_stock" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Priority" prop="priority" :error="itemErrors.priority" :show-message="false">
              <el-select v-model="itemForm.priority" class="w-full" placeholder="--Select--" @change="onPriorityChange">
                <el-option label="Low" :value="0" />
                <el-option label="Medium" :value="1" />
                <el-option label="High" :value="2" />
              </el-select>
            </el-form-item>
            <p v-if="itemErrors.priority" class="text-xs text-red-500 mt-1">{{ itemErrors.priority }}</p>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Required Date" prop="required_date" :error="itemErrors.required_date" :show-message="false">
              <el-date-picker v-model="itemForm.required_date" type="date" size="small" class="!w-full" format="DD-MMMM-YYYY" @change="onRequiredDateChange" />
            </el-form-item>
            <p v-if="itemErrors.required_date" class="text-xs text-red-500 mt-1">{{ itemErrors.required_date }}</p>
          </el-col>
          <el-col :span="2">
            <el-form-item label="&nbsp;">
              <div class="flex gap-2">
                <el-tooltip :content="editingItemIndex === null ? 'Add Item to List' : 'Update Item in List'" placement="top">
                <el-button class="flex-1 !h-[24px] !font-black !bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 transition-all font-bold" @click="editingItemIndex === null ? addItem() : updateItem()">{{ editingItemIndex === null ? 'Add' : 'Update' }}</el-button>
                </el-tooltip>
                <el-tooltip content="Clear Form Inputs" placement="top">
                  <el-button class="flex-1 !h-[24px] !font-black !bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] border-none hover:opacity-90 transition-all font-bold" @click="resetItemForm">Clear</el-button>
                </el-tooltip>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </fieldset>

    <!-- Result Table (Matches ItemList style) -->
    <div class="overflow-x-auto border border-gray-300 rounded shadow-sm">
      <table class="min-w-full border-collapse text-xs">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] font-bold select-none">
          <tr>
            <th class="th w-[80px]">Code</th>
            <th class="th w-[80px] text-center">Status</th>
            <th class="th">Item</th>
            <th class="th w-[100px] text-right">Unit Price</th>
            <th class="th w-[80px] text-center">Quantity</th>
            <th class="th w-[80px] text-center">OpenQty</th>
            <th class="th w-[60px] text-center">Unit</th>
            <th class="th w-[100px]">Brand/Origin</th>
            <th class="th w-[80px]">Req. Date</th>
            <th class="th w-[100px]">Ware House</th>
            <th class="th w-[30px] text-center"></th>
            <th class="th w-[100px]">Rack</th>
            <th class="th w-[120px]">Reference Type</th>
            <th class="th w-[120px]">Remarks</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, idx) in form.items" :key="idx" 
            class="bg-white cursor-pointer hover:bg-blue-50/30 transition-colors" 
            :class="rowClass(item)"
            @click="editItem(idx)">
            <td class="td font-mono text-blue-600 bg-blue-50/30">{{ item.code }}</td>
            <td class="td text-center">
                <span v-if="isRejectedDetail(item)" class="px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Rejected</span>
                <span v-else-if="isApprovedDetail(item)" class="px-1.5 py-0.5 rounded bg-green-600 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Approved</span>
                <span v-else class="px-1.5 py-0.5 rounded bg-yellow-500 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Pending</span>
            </td>
            <td class="td">{{ getItemDisplayName(item) }}</td>
            <td class="td text-right font-mono">{{ Number(item.proposed_rate || 0).toFixed(2) }}</td>
            <td class="td text-center font-bold">{{ item.quantity }}</td>
            <td class="td text-center">{{ item.quantity }}</td>
            <td class="td text-center">{{ item.unit_name || 'Pcs' }}</td>
            <td class="td">{{ item.brand_origin }}</td>
            <td class="td text-center">{{ item.required_date }}</td>
            <td class="td">{{ item.warehouse_name }}</td>
            <td class="td text-center">
              <el-tooltip content="Remove Item" placement="top">
                <el-button
                  v-if="!item.isApproved"
                  @click.stop="removeItem(idx)"
                  type="danger"
                  size="small"
                  class="!w-6 !h-6 !p-0 !min-w-0 !bg-red-500 !border-none hover:!bg-red-600 !text-white !font-black !rounded shadow-sm transition-all"
                >
                  X
                </el-button>
                <el-icon v-else class="text-green-600 font-black"><Check /></el-icon>
              </el-tooltip>
            </td>
            <td class="td">{{ item.rack_name }}</td>
            <td class="td">{{ item.reference_type }}</td>
            <td class="td text-gray-500 italic">{{ item.item_remarks }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <!-- Floating Action Buttons -->
    <div class="fixed bottom-6 right-6 z-[50] flex gap-3 p-3 bg-white/90 backdrop-blur-sm rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-200">
      <el-tooltip content="Save Requisition" placement="top">
        <el-button 
          v-if="isEdit"
          v-can:edit="'purchaseRequisitionTSMI'"
          size="small" 
          :loading="saving" 
          class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow" 
          @click="handleSave('Open')"
        >Update</el-button>
        <el-button 
          v-else
          v-can:add="'purchaseRequisitionTSMI'"
          size="small" 
          :loading="saving" 
          class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow" 
          @click="handleSave('Open')"
        >Save</el-button>
      </el-tooltip>
      <el-tooltip content="Print Requisition" placement="top">
        <el-button 
          v-if="isEdit"
          v-can:print="'purchaseRequisitionTSMI'"
          size="small" 
          :loading="pdfLoading" 
          :icon="pdfLoading ? undefined : Printer"
          class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow" 
          @click="handlePrint(route.params.id)"
        >Print</el-button>
      </el-tooltip>
      <el-tooltip content="Back to PR List" placement="top">
        <el-button size="small" class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow" @click="$router.push('/purchase-requisition-lists')">Back</el-button>
      </el-tooltip>
    </div>

  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { usePRStore } from '@/stores/inventory/transaction/prStore'
import { ArrowLeft, Check, Plus, Printer } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import Swal from 'sweetalert2'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import { showApiError } from '@/utils/errorHandler'
import { markRejectedItemEdited, buildApprovalResetFields, resetEditedRejectedItems } from '@/utils/approvalReset'
import {
  getTransactionApprovalBadgeClass,
  getTransactionApprovalText,
  getTransactionApprovalValue,
} from '@/utils/transactionApprovalStatus'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { useProjectSegmentStore } from '@/stores/inventory/setup/projectSegmentStore'
import { useCostCenterStore } from '@/stores/inventory/setup/costCenterStore'
import { useWarehouseStore } from '@/stores/inventory/setup/warehouseStore'
import { useRackStore } from '@/stores/inventory/setup/rackStore'
import { useItemUnitStore } from '@/stores/inventory/setup/itemUnitStore'
import { useVehicalStore } from '@/stores/inventory/setup/vehicalStore'
import { issueReturnRules } from '@/validation/Rules'

dayjs.extend(customParseFormat)

const router = useRouter()
const route = useRoute()
const store = usePRStore()
const departmentStore = useDepartmentStore()
const projectStore = useProjectSegmentStore()
const costCenterStore = useCostCenterStore()
const warehouseStore = useWarehouseStore()
const rackStore = useRackStore()
const itemUnitStore = useItemUnitStore()
const vehicalStore = useVehicalStore()

const isEdit = ref(false)
const saving = ref(false)
const items = ref([])
const editingItemIndex = ref(null)
const lastItemQuery = ref('')

const isApprovedDetail = (item = {}) => [true, 'true', 'True', 1, '1', 'Approved', 'approved'].includes(item.isApproved || item.IsApproved)
const isRejectedDetail = (item = {}) => [true, 'true', 'True', 1, '1', 'Rejected', 'rejected'].includes(item.isRejected || item.IsRejected)

const rowClass = (item) => {
    if (isRejectedDetail(item)) return 'bg-red-100 border-l-4 border-red-500'
    if (isApprovedDetail(item)) return 'bg-green-50 border-l-4 border-green-500'
    return ''
}
const rules = {
  ...issueReturnRules,
  department_id: [{ required: true, message: 'Department is required', trigger: 'change' }],
  delivery_date: [{ required: true, message: 'Delivery Date is required', trigger: 'change' }],
}
const itemRules = {
  item_id: [{
    validator: (_rule, value, callback) => {
      if (!normalizeId(value)) callback(new Error('Item Name is required'))
      else callback()
    },
    trigger: ['change', 'blur'],
  }],
  warehouse_id: [{
    validator: (_rule, value, callback) => {
      if (!normalizeId(value)) callback(new Error('Ware House is required'))
      else callback()
    },
    trigger: ['change', 'blur'],
  }],
  priority: [{
    validator: (_rule, value, callback) => {
      if (!isPriorityValid(value)) callback(new Error('Priority is required'))
      else callback()
    },
    trigger: ['change', 'blur'],
  }],
  required_date: [{
    validator: (_rule, value, callback) => {
      if (!value || !dayjs(value).isValid()) callback(new Error('Required Date is required'))
      else callback()
    },
    trigger: ['change', 'blur'],
  }],
  quantity: [
    { required: true, message: 'Req Quantity is required', trigger: 'change' },
    {
      validator: (_rule, value, callback) => {
        if (Number(value || 0) <= 0) callback(new Error('Req Quantity must be greater than 0'))
        else callback()
      },
      trigger: 'change',
    },
  ],
}

const firstValue = (row = {}, keys = [], fallback = '') => {
  for (const key of keys) {
    const value = row?.[key]
    if (value !== null && value !== undefined && value !== '') return value
  }
  return fallback
}

const firstTextValue = (row = {}, keys = [], fallback = '') => {
  const value = firstValue(row, keys, fallback)
  if (value && typeof value === 'object') {
    return firstValue(value, ['name', 'Name', 'categoryName', 'CategoryName', 'groupName', 'GroupName'], fallback)
  }
  return value ?? fallback
}

const dateFormats = [
  'YYYY-MM-DDTHH:mm:ss',
  'YYYY-MM-DDTHH:mm:ss.SSS',
  'YYYY-MM-DD',
  'DD/MM/YYYY',
  'D/M/YYYY',
  'DD-MM-YYYY',
  'D-M-YYYY',
  'DD-MMMM-YYYY',
]

const parseDateValue = (date) => {
  if (!date) return null
  if (date instanceof Date) return dayjs(date).isValid() ? dayjs(date) : null

  const text = String(date).trim()
  if (!text) return null

  const parsed = dayjs(text)
  if (parsed.isValid()) return parsed

  for (const format of dateFormats) {
    const strictParsed = dayjs(text, format, true)
    if (strictParsed.isValid()) return strictParsed
  }

  return null
}

const normalizeDate = (date) => {
  const parsed = parseDateValue(date)
  return parsed ? parsed.format('YYYY-MM-DDTHH:mm:ss') : null
}

const normalizeDateOnly = (date, fallback = '') => {
  const parsed = parseDateValue(date)
  return parsed ? parsed.format('YYYY-MM-DD') : fallback
}

const normalizeId = (value) => value === null || value === undefined || value === '' ? null : Number(value)
const allowedPriorities = [0, 1, 2]
const normalizePriority = (priority) => {
  if (priority === null || priority === undefined || priority === '') return null
  if (typeof priority === 'string') {
    const priorityText = priority.trim().toLowerCase()
    if (priorityText === 'low') return 0
    if (priorityText === 'medium') return 1
    if (priorityText === 'high') return 2
  }
  const numericPriority = Number(priority)
  return allowedPriorities.includes(numericPriority) ? numericPriority : null
}
const isPriorityValid = (priority) => normalizePriority(priority) !== null
const getItemPayloadValues = (item = {}) => ({
  invItemId: firstValue(item, ['invItemId', 'InvItemId', 'InvItemID', 'item_id', 'itemId', 'ItemId', 'itemID', 'ItemID', 'inv_item_id']),
  wareHouseId: firstValue(item, ['wareHouseId', 'WareHouseId', 'wareHouseID', 'warehouse_id', 'warehouseId', 'WarehouseId', 'invWarehouseId', 'InvWarehouseId', 'locationId', 'LocationId']),
  priorityLevel: firstValue(item, ['priorityLevel', 'PriorityLevel', 'priority', 'Priority']),
  requiredDate: firstValue(item, ['requiredDate', 'RequiredDate', 'required_date', 'requiredDate']),
  quantity: firstValue(item, ['quantity', 'Quantity', 'reqQuantity', 'ReqQuantity']),
})

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}') || {}
  } catch (_error) {
    return {}
  }
}

const getCurrentUserId = () => {
  const user = getStoredUser()
  return normalizeId(firstValue(user, ['id', 'Id', 'userId', 'UserId', 'user_id', 'UserID', 'employeeId', 'EmployeeId'], 0)) || 0
}

const getCurrentCompanyId = () => normalizeId(localStorage.getItem('companyId')) || normalizeId(firstValue(getStoredUser(), ['companyId', 'CompanyId', 'cmnCompanyId', 'CmnCompanyId'], 0)) || 0

const departments = computed(() => {
  const source = Array.isArray(departmentStore.departments)
    ? departmentStore.departments
    : departmentStore.departments?.items || departmentStore.departments?.Items || []

  return source.map((department) => ({
  id: normalizeId(firstValue(department, ['id', 'Id', 'departmentId', 'DepartmentId', 'hrmCompanyDepartmentId', 'HrmCompanyDepartmentId'])),
  name: firstValue(department, ['name', 'Name', 'departmentName', 'DepartmentName', 'deptName', 'DeptName', 'hrmCompanyDepartmentName', 'HrmCompanyDepartmentName'], 'N/A'),
  })).filter((department) => department.id)
})

const projects = computed(() => {
  const source = Array.isArray(projectStore.projectSegments)
    ? projectStore.projectSegments
    : projectStore.projectSegments?.items || projectStore.projectSegments?.Items || []

  return source.map((project) => ({
    id: normalizeId(firstValue(project, ['id', 'Id', 'projectId', 'ProjectId', 'projectSegmentId', 'ProjectSegmentId'])),
    name: firstValue(project, ['name', 'Name', 'projectName', 'ProjectName', 'projectSegmentName', 'ProjectSegmentName'], 'N/A'),
  })).filter((project) => project.id)
})

const costCenters = computed(() => costCenterStore.costCenters.map((costCenter) => ({
  id: normalizeId(firstValue(costCenter, ['id', 'Id', 'costCenterId', 'CostCenterId'])),
  name: firstValue(costCenter, ['name', 'Name', 'costCenterName', 'CostCenterName'], 'N/A'),
})).filter((costCenter) => costCenter.id))

const getWarehouseIdFromRow = (row = {}) => normalizeId(firstValue(row, [
  'warehouse_id',
  'warehouseId',
  'WarehouseId',
  'wareHouseId',
  'WareHouseId',
  'invWarehouseId',
  'InvWarehouseId',
  'invWareHouseId',
  'InvWareHouseId',
  'locationId',
  'LocationId',
]))

const getCompanyIdFromRow = (row = {}) => normalizeId(firstValue(row, [
  'company_id',
  'companyId',
  'CompanyId',
  'cmnCompanyId',
  'CmnCompanyId',
]))

const getWarehouseOptionId = (warehouse = {}) => normalizeId(firstValue(warehouse, [
  'id',
  'Id',
  'warehouse_id',
  'warehouseId',
  'WarehouseId',
  'wareHouseId',
  'WareHouseId',
  'invWarehouseId',
  'InvWarehouseId',
  'invWareHouseId',
  'InvWareHouseId',
]))

const warehouses = computed(() => warehouseStore.warehouses.map((warehouse) => ({
  id: getWarehouseOptionId(warehouse),
  company_id: getCompanyIdFromRow(warehouse),
  name: firstValue(warehouse, ['name', 'Name', 'warehouseName', 'WarehouseName', 'warehouse_name'], 'N/A'),
})).filter((warehouse) => warehouse.id && (!warehouse.company_id || warehouse.company_id === getCurrentCompanyId())))

const racks = computed(() => rackStore.racks.map((rack) => ({
  id: normalizeId(firstValue(rack, ['id', 'Id', 'rackId', 'RackId', 'invRackId', 'InvRackId'])),
  warehouse_id: getWarehouseIdFromRow(rack),
  name: firstValue(rack, ['name', 'Name', 'rackName', 'RackName', 'rack_name'], 'N/A'),
})).filter((rack) => rack.id && (!itemForm.warehouse_id || !rack.warehouse_id || String(rack.warehouse_id) === String(itemForm.warehouse_id))))

const itemUnits = computed(() => (itemUnitStore.uoms || itemUnitStore.items_units || []).map((unit) => ({
  id: normalizeId(firstValue(unit, ['id', 'Id', 'unitId', 'UnitId', 'invUnitId', 'InvUnitId'])),
  name: firstValue(unit, ['name', 'Name', 'unitName', 'UnitName']),
  short_name: firstValue(unit, ['short_name', 'shortName', 'ShortName', 'code', 'Code']),
})).filter((unit) => unit.id))

const form = reactive({
  id: null,
  pr_no: '',
  company_id: getCurrentCompanyId(),
  department_id: null,
  department_name: '',
  date: dayjs().format('YYYY-MM-DD'),
  delivery_date: dayjs().format('YYYY-MM-DD'),
  vehicle_no: '',
  is_direct: true,
  is_local: true,
  remarks: '',
  status: 'Open',
  approval_status: 'Pending',
  approvalStatus: 0,
  isApproved: 0,
  requisitor: getCurrentUserId(),
  project_id: null,
  project_segment_id: null,
  cost_center_id: null,
  use_transaction_type_id: null,
  equipment_item_id: null,
  inv_vehicle_id: null,
  isCancelled: false,
  cancelReason: '',
  isClose: false,
  closeReason: '',
  items: []
})

const isMasterReadonly = computed(() => isEdit.value && form.items.some(item => item.isApproved || item.isRejected))
const approvalStatusText = computed(() => getTransactionApprovalText(form.approvalStatus))
const approvalBadgeClass = computed(() => getTransactionApprovalBadgeClass(form.approvalStatus))

const itemForm = reactive({
    item_id: null,
    invItemId: null,
    item_name: '',
    code: '',
    category_name: '',
    group_name: '',
    warehouse_id: null,
    wareHouseId: null,
    warehouse_name: '',
    rack_id: null,
    rack_name: '',
    quantity: 1,
    unit_id: null,
    invUnitId: null,
    unit_name: '',
    specification: '',
    brand_origin: '',
    item_remarks: '',
    priority: 1,
    priorityLevel: '1',
    required_date: dayjs().format('YYYY-MM-DD'),
    requiredDate: null,
    RequiredDate: null,
    current_stock: '0.0000',
    last_purchase_price: '0.00',
    id: 0,
    isRejected: false,
    isApproved: false,
    proposed_rate: 0,
    reference_type: 'Purchase Requisition',
    has_date: true
})

const itemErrors = reactive({
  item_id: '',
  warehouse_id: '',
  quantity: '',
  required_date: '',
  priority: ''
})

const formErrors = reactive({})

const showVehicleField = computed(() => {
  return form.department_id === 82 || form.department_id === 99
})

watch(() => form.department_id, async (newVal) => {
  if (newVal === 82 || newVal === 99) {
    vehicalStore.filters.DepartmentId = newVal
    try {
      await vehicalStore.fetchVehicals(1)
    } catch (e) {
      console.error(e)
    }
  } else {
    form.inv_vehicle_id = null
    form.vehicle_no = ''
  }
}, { immediate: true })

onMounted(async () => {
  if (route.params.id) {
    isEdit.value = true
    const data = await store.fetchPR(route.params.id)
    loadPRToForm(data)
  } else {
    await generateRefNo()
  }

  await loadDropdowns()
  hydrateItemUnitIds()
  if (itemForm.reference_type) {
    await fetchItems('')
  }
})

const loadDropdowns = async () => {
  departmentStore.pagination.per_page = 1000
  projectStore.pagination.per_page = 1000
  costCenterStore.pagination.per_page = 1000
  warehouseStore.pagination.per_page = 1000
  rackStore.pagination.per_page = 1000
  itemUnitStore.pagination.per_page = 1000
  warehouseStore.filters.CompanyId = getCurrentCompanyId()

  const results = await Promise.allSettled([
    departmentStore.fetchDepartments(1),
    projectStore.fetchProjectSegments(1),
    costCenterStore.fetchCostCenters(1),
    warehouseStore.fetchWarehouses(1),
    itemUnitStore.fetchItemUnits(1),
  ])

  results
    .filter((result) => result.status === 'rejected')
    .forEach((result) => console.error('Dropdown load failed:', result.reason))

  // if (!form.department_id && departments.value.length) {
  //   form.department_id = departments.value[0].id
  // }
}

const fetchRacksForWarehouse = async (warehouseId) => {
  const normalizedWarehouseId = normalizeId(warehouseId)
  rackStore.racks = []

  if (!normalizedWarehouseId) return

  try {
    await rackStore.fetchRacksByWarehouse(normalizedWarehouseId)
  } catch (error) {
    console.error('Rack dropdown load failed:', error)
  }
}

const generateRefNo = async () => {
  const refNo = await store.generatePRNo()
  if (refNo) {
    form.pr_no = String(refNo)
  } else {
    ElMessage.error('Failed to generate Ref No')
  }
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

const getItemId = (item = {}) => normalizeId(firstValue(item, [
  'id',
  'Id',
  'item_id',
  'itemId',
  'itemID',
  'ItemId',
  'ItemID',
  'inv_item_id',
  'invItemId',
  'invItemID',
  'InvItemId',
  'InvItemID',
]))
const getItemName = (item = {}) => firstValue(item, ['name', 'Name', 'itemName', 'ItemName', 'item_name', 'invItemName', 'InvItemName', 'description', 'Description'], 'N/A')
const getItemCode = (item = {}) => firstValue(item, ['code', 'Code', 'itemCode', 'ItemCode', 'item_code', 'Item_Code', 'ItemCodeNo', 'itemCodeNo', 'invItemCode', 'InvItemCode', 'inv_item_code', 'Inv_Item_Code', 'barcode', 'Barcode', 'barCode', 'BarCode'])
const getItemLabel = (item = {}) => {
  const name = getItemName(item)
  const code = getItemCode(item)
  return code ? `${name} (${code})` : name
}
const getItemDisplayName = (item = {}) => {
  const name = firstValue(item, ['item_name', 'itemName', 'ItemName', 'name', 'Name'], 'N/A')
  const code = getItemCode(item)
  return code && !String(name).includes(`(${code})`) ? `${name} (${code})` : name
}
const categoryNameKeys = [
  'category_name',
  'categoryName',
  'CategoryName',
  'itemCategoryName',
  'ItemCategoryName',
  'invItemCategoryName',
  'InvItemCategoryName',
  'invCategoryName',
  'InvCategoryName',
  'itemCategory',
  'ItemCategory',
  'invItemCategory',
  'InvItemCategory',
  'category',
  'Category',
]
const groupNameKeys = [
  'group_name',
  'groupName',
  'GroupName',
  'itemGroupName',
  'ItemGroupName',
  'invItemGroupName',
  'InvItemGroupName',
  'invGroupName',
  'InvGroupName',
  'itemGroup',
  'ItemGroup',
  'invItemGroup',
  'InvItemGroup',
  'group',
  'Group',
]
const getUnitId = (item = {}) => normalizeId(firstValue(item, [
  'unit_id',
  'unitId',
  'UnitId',
  'invUnitId',
  'InvUnitId',
  'inv_unit_id',
  'itemUnitId',
  'ItemUnitId',
]))
const resolveUnitId = (item = {}) => {
  const directUnitId = getUnitId(item)
  if (directUnitId) return directUnitId

  const unitName = String(firstValue(item, ['unit_name', 'unitName', 'UnitName', 'unit'], '') || '').trim().toLowerCase()
  if (!unitName) return null

  return itemUnits.value.find((unit) => {
    const name = String(unit.name || '').trim().toLowerCase()
    const shortName = String(unit.short_name || '').trim().toLowerCase()
    return name === unitName || shortName === unitName
  })?.id || null
}

const hydrateItemUnitIds = () => {
  form.items = form.items.map((item) => ({
    ...item,
    unit_id: item.unit_id || resolveUnitId(item),
  }))
}

const applyMetadata = (metadata = {}, options = {}) => {
  const preserveItemMaster = !!options.preserveItemMaster

  if (!preserveItemMaster || !itemForm.item_name) {
    itemForm.item_name = firstValue(metadata, ['item_name', 'itemName', 'ItemName', 'invItemName', 'InvItemName', 'name', 'Name'], itemForm.item_name)
  }
  if (!preserveItemMaster || !itemForm.code) {
    itemForm.code = getItemCode(metadata) || itemForm.code
  }
  if (!preserveItemMaster || !itemForm.category_name) {
    itemForm.category_name = firstTextValue(metadata, categoryNameKeys, itemForm.category_name || '')
  }
  if (!preserveItemMaster || !itemForm.group_name) {
    itemForm.group_name = firstTextValue(metadata, groupNameKeys, itemForm.group_name || '')
  }
  itemForm.unit_id = resolveUnitId(metadata) || itemForm.unit_id
  itemForm.unit_name = firstValue(metadata, ['unit_name', 'unitName', 'UnitName', 'unit'], itemForm.unit_name || 'Pcs')
  itemForm.brand_origin = firstValue(metadata, ['brand_origin', 'brandOrigin', 'BrandOrigin', 'originName'], itemForm.brand_origin)
  itemForm.specification = firstValue(metadata, ['specification', 'Specification'], itemForm.specification)

  const stock = Number(firstValue(metadata, ['current_stock', 'currentStock', 'CurrentStock', 'stock', 'Stock', 'stockQty', 'StockQty'], 0)) || 0
  const lastPrice = Number(firstValue(metadata, ['last_purchase_price', 'lastPurchasePrice', 'LastPurchasePrice', 'lastPrice', 'LastPrice', 'lastRate', 'LastRate'], 0)) || 0

  itemForm.current_stock = stock.toFixed(4)
  itemForm.last_purchase_price = lastPrice.toFixed(2)
  if (!Number(itemForm.proposed_rate)) itemForm.proposed_rate = lastPrice
}

const refreshItemMetadata = async (options = {}) => {
  if (!itemForm.item_id) {
    itemForm.current_stock = '0.0000'
    itemForm.last_purchase_price = '0.00'
    return
  }

  const metadata = await store.fetchItemMetadata(itemForm.item_id, {
    warehouseId: itemForm.warehouse_id,
    companyId: localStorage.getItem('companyId'),
    rackId: itemForm.rack_id,
  })
  if (metadata && typeof metadata === 'object' && Object.keys(metadata).length) {
    applyMetadata(metadata, options)
  }
}

const onItemChange = async (val) => {
  if (normalizeId(val)) {
    itemErrors.item_id = ''
  }
  const selected = items.value.find(i => String(getItemId(i)) === String(val))
  if (selected) {
    itemForm.item_name = getItemName(selected)
    itemForm.code = getItemCode(selected)
    itemForm.category_name = firstTextValue(selected, categoryNameKeys, '')
    itemForm.group_name = firstTextValue(selected, groupNameKeys, '')
    itemForm.unit_name = firstValue(selected, ['unit_name', 'unitName', 'UnitName'], 'Pcs')
    itemForm.unit_id = resolveUnitId({ ...selected, unit_name: itemForm.unit_name }) || null
  }
  await refreshItemMetadata({ preserveItemMaster: !!selected })
}

const onReferenceTypeChange = async () => {
  itemForm.item_id = null
  itemForm.item_name = ''
  itemForm.code = ''
  itemForm.category_name = ''
  itemForm.group_name = ''
  itemForm.unit_id = null
  itemForm.unit_name = 'Pcs'
  itemForm.current_stock = '0.0000'
  itemForm.last_purchase_price = '0.00'
  await fetchItems('')
}

const onWarehouseChange = async () => {
  if (normalizeId(itemForm.warehouse_id)) {
    itemErrors.warehouse_id = ''
  }
  itemForm.rack_id = null
  itemForm.rack_name = ''
  itemForm.current_stock = '0.0000'
  itemForm.last_purchase_price = '0.00'
  await fetchRacksForWarehouse(itemForm.warehouse_id)
  await fetchItems(lastItemQuery.value)
  await refreshItemMetadata({ preserveItemMaster: true })
}

const onRackChange = async () => {
  await fetchItems(lastItemQuery.value)
  await refreshItemMetadata({ preserveItemMaster: true })
}

const onPriorityChange = (val) => {
  if (isPriorityValid(val)) {
    itemErrors.priority = ''
  }
}

const onRequiredDateChange = (val) => {
  if (val && dayjs(val).isValid()) {
    itemErrors.required_date = ''
  }
}

const onQuantityChange = (val) => {
  if (Number(val || 0) > 0) {
    itemErrors.quantity = ''
  }
}

const normalizeCompareValue = (value) => String(value ?? '').trim().toLowerCase()

const isSameItemLine = (left = {}, right = {}) => {
  const leftItem = normalizeId(firstValue(left, ['item_id', 'itemId', 'invItemId', 'inv_item_id']))
  const rightItem = normalizeId(firstValue(right, ['item_id', 'itemId', 'invItemId', 'inv_item_id']))
  
  return leftItem === rightItem
}

const mergeItemLine = (target, source) => {
  const requiredDate = normalizeDate(firstValue(source, ['requiredDate', 'RequiredDate', 'required_date']))
  target.quantity = Number(target.quantity || 0) + Number(source.quantity || 0)
  target.priority = normalizePriority(source.priority)
  target.priorityLevel = source.priorityLevel
  target.required_date = normalizeDateOnly(requiredDate || firstValue(target, ['requiredDate', 'RequiredDate', 'required_date']), target.required_date || '')
  target.requiredDate = normalizeDate(requiredDate || firstValue(target, ['requiredDate', 'RequiredDate', 'required_date']))
  target.RequiredDate = target.requiredDate
  target.brand_origin = source.brand_origin
  target.specification = source.specification
  target.item_remarks = source.item_remarks
}

const mergeDuplicateItemLines = (rows = []) => rows.reduce((mergedRows, row) => {
  const duplicate = mergedRows.find((item) => isSameItemLine(item, row))

  if (duplicate) {
    mergeItemLine(duplicate, row)
  } else {
    mergedRows.push(row)
  }

  return mergedRows
}, [])

const addItem = async () => {
  if (hasRejectedDetailItems() && editingItemIndex.value === null) {
    ElMessage.warning('Rejected detail থাকলে নতুন item add করা যাবে না; rejected item edit করুন.')
    return
  }
  itemErrors.item_id = ''
  itemErrors.warehouse_id = ''
  itemErrors.quantity = ''
  itemErrors.required_date = ''
  itemErrors.priority = ''

  const invItemId = normalizeId(itemForm.item_id)
  const wareHouseId = normalizeId(itemForm.warehouse_id)
  const priorityLevel = normalizePriority(itemForm.priority)
  const requiredDateValue = itemForm.required_date

  let hasError = false
  if (!invItemId) {
    itemErrors.item_id = 'Item Name is required'
    hasError = true
  }
  if (!wareHouseId) {
    itemErrors.warehouse_id = 'Ware House is required'
    hasError = true
  }
  if (Number(itemForm.quantity || 0) <= 0) {
    itemErrors.quantity = 'Req Quantity must be greater than 0'
    hasError = true
  }
  if (priorityLevel === null) {
    itemErrors.priority = 'Priority is required'
    hasError = true
  }
  if (!requiredDateValue || !dayjs(requiredDateValue).isValid()) {
    itemErrors.required_date = 'Required Date is required'
    hasError = true
  }

  if (hasError) {
    ElMessage.warning('Please fill in all required fields')
    return
  }
  const warehouse = warehouses.value.find(w => String(w.id) === String(wareHouseId))
  const rack = racks.value.find(r => String(r.id) === String(itemForm.rack_id))

  if (!warehouse) {
    itemErrors.warehouse_id = 'Please select a warehouse for the current company'
    ElMessage.warning(itemErrors.warehouse_id)
    return
  }
  
  const row = {
    ...itemForm,
    item_id: invItemId,
    invItemId,
    warehouse_id: wareHouseId,
    wareHouseId,
    priority: priorityLevel,
    priorityLevel: String(priorityLevel),
    warehouse_name: warehouse?.name || itemForm.warehouse_name || '',
    rack_name: rack?.name || itemForm.rack_name || '',
    required_date: dayjs(requiredDateValue).format('YYYY-MM-DD'),
    requiredDate: normalizeDate(requiredDateValue),
    RequiredDate: normalizeDate(requiredDateValue),
    has_date: true,
    isApproved: itemForm.isApproved,
    isRejected: itemForm.isRejected
  }

  const duplicateIndex = form.items.findIndex((item, index) => (
    isSameItemLine(item, row)
  ))

  if (duplicateIndex !== -1) {
    ElMessage.warning('This item is already added in the requisition.')
    return
  }

  form.items.push(row)

  resetItemForm()
}

const updateItem = async () => {
  if (editingItemIndex.value === null) return

  const oldRow = form.items[editingItemIndex.value]

  const invItemId = normalizeId(itemForm.item_id)
  const wareHouseId = normalizeId(itemForm.warehouse_id)
  const priorityLevel = normalizePriority(itemForm.priority)
  const requiredDateValue = itemForm.required_date

  let hasError = false
  if (!invItemId) {
    itemErrors.item_id = 'Item Name is required'
    hasError = true
  }
  if (!wareHouseId) {
    itemErrors.warehouse_id = 'Ware House is required'
    hasError = true
  }
  if (Number(itemForm.quantity || 0) <= 0) {
    itemErrors.quantity = 'Req Quantity must be greater than 0'
    hasError = true
  }
  if (priorityLevel === null) {
    itemErrors.priority = 'Priority is required'
    hasError = true
  }
  if (!requiredDateValue || !dayjs(requiredDateValue).isValid()) {
    itemErrors.required_date = 'Required Date is required'
    hasError = true
  }

  if (hasError) {
    ElMessage.warning('Please fill in all required fields')
    return
  }

  const warehouse = warehouses.value.find(w => String(w.id) === String(wareHouseId))
  const rack = racks.value.find(r => String(r.id) === String(itemForm.rack_id))

  const quantity = Number(itemForm.quantity || 0)
  const proposedRate = Number(itemForm.proposed_rate || 0)

  const updatedRow = {
    ...JSON.parse(JSON.stringify(oldRow)),
    ...JSON.parse(JSON.stringify(itemForm))
  }

  // Ensure original IDs are never overwritten by 0 or null
  updatedRow.id = oldRow.id
  updatedRow.Id = oldRow.Id
  updatedRow.detailId = oldRow.detailId
  updatedRow.DetailId = oldRow.DetailId

  updatedRow.item_id = invItemId
  updatedRow.invItemId = invItemId

  updatedRow.warehouse_id = wareHouseId
  updatedRow.wareHouseId = wareHouseId
  updatedRow.WarehouseId = wareHouseId
  updatedRow.warehouse_name = warehouse?.name || itemForm.warehouse_name || ''
  
  updatedRow.rack_id = itemForm.rack_id
  updatedRow.rackId = itemForm.rack_id
  updatedRow.RackId = itemForm.rack_id
  updatedRow.rack_name = rack?.name || itemForm.rack_name || ''
  
  updatedRow.quantity = quantity
  updatedRow.Quantity = quantity
  updatedRow.reqQuantity = quantity
  updatedRow.ReqQuantity = quantity

  updatedRow.proposed_rate = proposedRate
  updatedRow.proposedRate = proposedRate
  updatedRow.ProposedRate = proposedRate
  updatedRow.rate = proposedRate
  updatedRow.Rate = proposedRate

  updatedRow.priority = priorityLevel
  updatedRow.Priority = priorityLevel
  updatedRow.priorityLevel = String(priorityLevel)
  updatedRow.PriorityLevel = String(priorityLevel)

  updatedRow.required_date = dayjs(requiredDateValue).format('YYYY-MM-DD')
  updatedRow.requiredDate = normalizeDate(requiredDateValue)
  updatedRow.RequiredDate = normalizeDate(requiredDateValue)

  updatedRow.brand_origin = itemForm.brand_origin
  updatedRow.specification = itemForm.specification
  updatedRow.item_remarks = itemForm.item_remarks

  updatedRow.isApproved = itemForm.isApproved
  updatedRow.isRejected = itemForm.isRejected

  const duplicateIndex = form.items.findIndex((item, index) => (
    index !== editingItemIndex.value && isSameItemLine(item, updatedRow)
  ))

  if (duplicateIndex !== -1) {
    ElMessage.warning('This item is already added in the requisition.')
    return
  }

  form.items.splice(editingItemIndex.value, 1, updatedRow)

  resetItemForm()
}

const removeItem = (idx) => {
  const item = form.items[idx]
  if (item?.isApproved || !canEditRejectedDetailOnly(item)) {
    ElMessage.warning('Rejected detail থাকলে অন্য item delete করা যাবে না.')
    return
  }
  form.items.splice(idx, 1)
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

const editItem = async (idx) => {
  const item = form.items[idx]
  if (!item) return
  if (!canEditRejectedDetailOnly(item)) {
    ElMessage.warning('Rejected detail থাকলে শুধু rejected item edit করা যাবে.')
    resetItemForm()
    return
  }
  const warehouseId = normalizeId(firstValue(item, ['warehouse_id', 'warehouseId', 'WarehouseId', 'wareHouseId', 'WareHouseId', 'invWarehouseId', 'InvWarehouseId', 'locationId', 'LocationId']))
  const rackId = normalizeId(firstValue(item, ['rack_id', 'rackId', 'RackId', 'invRackId', 'InvRackId']))
  editingItemIndex.value = idx
  const clonedItem = JSON.parse(JSON.stringify(item))
  Object.assign(itemForm, {
    ...clonedItem,
    warehouse_id: warehouseId,
    warehouse_name: firstValue(item, ['warehouse_name', 'warehouseName', 'WarehouseName', 'wareHouseName', 'WareHouseName', 'locationName', 'LocationName'], item.warehouse_name || ''),
    rack_id: rackId,
    rack_name: firstValue(item, ['rack_name', 'rackName', 'RackName'], item.rack_name || ''),
    priority: normalizePriority(firstValue(item, ['priorityLevel', 'PriorityLevel', 'priority', 'Priority'])),
    required_date: normalizeDateOnly(firstValue(item, ['required_date', 'requiredDate', 'RequiredDate']), dayjs().format('YYYY-MM-DD')),
    has_date: !!firstValue(item, ['required_date', 'requiredDate', 'RequiredDate']),
    isApproved: !!item.isApproved,
    isRejected: !!item.isRejected,
  })
  await fetchRacksForWarehouse(warehouseId)

  // Rule 21: Block editing approved items
  if (item.isApproved) {
    ElMessage.warning("Approved item edit/delete করা যাবে না.")
    resetItemForm()
    return
  }

  // Rule 22: Reset rejection flags when editing rejected item
  if (itemForm.isRejected) {
    markRejectedItemEdited(itemForm)
    itemForm.isApproved = false
    itemForm.isRejected = false
  }

  await refreshItemMetadata({ preserveItemMaster: true })
}

const resetItemForm = () => {
  rackStore.racks = []
  Object.assign(itemForm, {
    item_id: null,
    item_name: '',
    code: '',
    category_name: '',
    group_name: '',
    warehouse_id: null,
    warehouse_name: '',
    rack_id: null,
    rack_name: '',
    quantity: 1,
    brand_origin: '',
    specification: '',
    item_remarks: '',
    last_purchase_price: '0.00',
    proposed_rate: 0,
    unit_id: null,
    unit_name: 'Pcs',
    current_stock: '0.0000',
    priority: null,
    reference_type: 'Purchase Requisition',
    required_date: dayjs().format('YYYY-MM-DD'),
    has_date: true,
    isApproved: false,
    isRejected: false,
    wasRejected: false,
    approvalResetRequired: false
  })
  itemErrors.item_id = ''
  itemErrors.warehouse_id = ''
  itemErrors.quantity = ''
  itemErrors.required_date = ''
  itemErrors.priority = ''
  itemFormRef.value?.clearValidate?.()
  editingItemIndex.value = null
}

const formRef = ref(null)
const itemFormRef = ref(null)

const getError = (field) => {
  const aliases = [
    field,
    field.replace(/_([a-z])/g, (_, char) => char.toUpperCase()),
    field.replace(/(^|_)([a-z])/g, (_, _sep, char) => char.toUpperCase()),
  ]

  for (const key of aliases) {
    if (formErrors[key]) return formErrors[key]
    const value = store.errors?.[key]
    if (Array.isArray(value)) return value[0]
    if (value) return value
  }

  return ''
}

const normalizeStatusValue = (status) => {
  if ([0, '0', 'Open', 'open'].includes(status)) return 0
  if ([1, '1', 'Partial', 'partial'].includes(status)) return 1
  if ([2, '2', 'Close', 'Closed', 'close', 'closed'].includes(status)) return 2
  return normalizeId(status) ?? 0
}

const getStatusText = (status) => {
  if ([0, '0', 'Open', 'open'].includes(status)) return 'Open'
  if ([1, '1', 'Partial', 'partial'].includes(status)) return 'Partial'
  if ([2, '2', 'Close', 'Closed', 'close', 'closed'].includes(status)) return 'Closed'
  return status || 'Open'
}

const firstArray = (row = {}, keys = []) => {
  for (const key of keys) {
    const value = row?.[key]
    if (Array.isArray(value)) return value
  }
  return []
}

const buildDetailPayload = (item) => {
  const payloadValues = getItemPayloadValues(item)
  const invItemId = normalizeId(payloadValues.invItemId)
  const invUnitId = resolveUnitId(item)
  const warehouseId = normalizeId(payloadValues.wareHouseId)
  const rackId = normalizeId(firstValue(item, ['rack_id', 'rackId', 'RackId', 'invRackId', 'InvRackId']))
  const quantity = Number(payloadValues.quantity || 0)
  const requiredDate = normalizeDate(payloadValues.requiredDate)
  const proposedRate = Number(item.proposed_rate || 0) || null
  const priorityLevel = normalizePriority(payloadValues.priorityLevel)

  return resetEditedRejectedApprovalFields({
    id: item.id || 0,
    invItemId: invItemId,
    wareHouseId: warehouseId,
    invUnitId: invUnitId,
    invRackId: rackId,
    quantity: quantity,
    rate: proposedRate,
    specification: item.specification || null,
    remarks: item.item_remarks || null,
    referenceTypeID: 1,
    referenceID: null,
    referenceDetailID: null,
    requiredDate: requiredDate,
    RequiredDate: requiredDate,
    brandOrigin: item.brand_origin || null,
    priorityLevel: priorityLevel !== null ? String(priorityLevel) : null,
    isApproved: !!item.isApproved,
    isRejected: !!item.isRejected,
  }, item)
}

const buildPayload = () => {
  const documentStatus = isEdit.value ? normalizeStatusValue(form.status) : 0

  return {
  id: normalizeId(form.id) || 0,
  refNo: form.pr_no || '',

  cmnCompanyId: normalizeId(form.company_id) || getCurrentCompanyId() || 0,
  anfCostCenterId: normalizeId(form.cost_center_id),
  hrmCompanyDepartmentId: normalizeId(form.department_id) || 0,
  cmnProjectSegmentId: normalizeId(form.project_segment_id || form.project_id),

  requisitor: normalizeId(form.requisitor) || getCurrentUserId() || 0,

  requisitionDate: normalizeDate(form.date),
  prefferedDate: normalizeDate(form.delivery_date || form.date),

  status: documentStatus,
  Status: documentStatus,
  remarks: form.remarks || '',

  isDirect: !!form.is_direct,
  isLocal: form.is_local ?? true,

  useTransactionTypeId: normalizeId(form.use_transaction_type_id),
  equipmentItemId: normalizeId(form.equipment_item_id),
  invVehicalId: normalizeId(form.inv_vehicle_id) || normalizeId(form.vehicle_no),

  isCancelled: !!form.isCancelled,
  cancelReason: form.cancelReason || '',
  isClose: !!form.isClose,
  closeReason: form.closeReason || '',

  details: (form.items || []).map(buildDetailPayload),
  }
}

const loadPRToForm = (data = {}) => {
  const record = firstValue(data, ['purchaseRequisition', 'PurchaseRequisition', 'header', 'Header', 'master', 'Master'], data)
  const details = firstArray(data, [
    'details',
    'Details',
    'items',
    'Items',
    'purchaseRequisitionDetails',
    'PurchaseRequisitionDetails',
    'invPurchaseRequisitionDetails',
    'InvPurchaseRequisitionDetails',
  ])
  const recordDetails = firstArray(record, [
    'details',
    'Details',
    'items',
    'Items',
    'purchaseRequisitionDetails',
    'PurchaseRequisitionDetails',
    'invPurchaseRequisitionDetails',
    'InvPurchaseRequisitionDetails',
  ])
  const prDetails = details.length ? details : recordDetails
  Object.assign(form, {
    id: record.id ?? record.Id ?? record.prId ?? record.PrId ?? record.purchaseRequisitionId ?? record.PurchaseRequisitionId ?? record.invPurchaseRequisitionId ?? record.InvPurchaseRequisitionId ?? route.params.id,
    pr_no: firstValue(record, ['pr_no', 'prNo', 'PrNo', 'PRNo', 'refNo', 'RefNo', 'referenceNo', 'ReferenceNo']),
    company_id: normalizeId(firstValue(record, ['company_id', 'companyId', 'CompanyId', 'cmnCompanyId', 'CmnCompanyId'], getCurrentCompanyId())),
    department_id: normalizeId(firstValue(record, ['department_id', 'departmentId', 'DepartmentId', 'deptId', 'DeptId', 'hrmCompanyDepartmentId', 'HrmCompanyDepartmentId'])),
    department_name: firstValue(record, ['department_name', 'departmentName', 'DepartmentName', 'deptName', 'DeptName', 'hrmCompanyDepartmentName', 'HrmCompanyDepartmentName']),
    date: normalizeDate(firstValue(record, ['date', 'Date', 'requisitionDate', 'RequisitionDate', 'prDate', 'PrDate'])) || dayjs().format('YYYY-MM-DD'),
    delivery_date: normalizeDate(firstValue(record, ['delivery_date', 'deliveryDate', 'DeliveryDate', 'requiredDeliveryDate', 'RequiredDeliveryDate', 'prefferedDate', 'PrefferedDate', 'preferredDate', 'PreferredDate'])) || dayjs().format('YYYY-MM-DD'),
    vehicle_no: firstValue(record, ['vehicle_no', 'vehicleNo', 'VehicleNo', 'vehNo', 'VehNo']),
    is_direct: !!firstValue(record, ['is_direct', 'isDirect', 'IsDirect'], true),
    remarks: firstValue(record, ['remarks', 'Remarks', 'remark', 'Remark']),
    status: getStatusText(firstValue(record, ['status', 'Status'], 0)),
    approvalStatus: getTransactionApprovalValue(record),
    isApproved: getTransactionApprovalValue(record),
    approval_status: getTransactionApprovalText(getTransactionApprovalValue(record)),
    requisitor: normalizeId(firstValue(record, ['requisitor', 'Requisitor', 'requisitorId', 'RequisitorId', 'userId', 'UserId'], getCurrentUserId())) || getCurrentUserId(),
    project_id: normalizeId(firstValue(record, ['project_id', 'projectId', 'ProjectId', 'projectSegmentId', 'ProjectSegmentId', 'cmnProjectSegmentId', 'CmnProjectSegmentId'])),
    project_segment_id: normalizeId(firstValue(record, ['project_segment_id', 'projectSegmentId', 'ProjectSegmentId', 'cmnProjectSegmentId', 'CmnProjectSegmentId'])),
    cost_center_id: normalizeId(firstValue(record, ['cost_center_id', 'costCenterId', 'CostCenterId', 'anfCostCenterId', 'AnfCostCenterId'])),
    is_local: firstValue(record, ['is_local', 'isLocal', 'IsLocal'], true),
    use_transaction_type_id: normalizeId(firstValue(record, ['use_transaction_type_id', 'useTransactionTypeId', 'UseTransactionTypeId'])),
    equipment_item_id: normalizeId(firstValue(record, ['equipment_item_id', 'equipmentItemId', 'EquipmentItemId'])),
    inv_vehicle_id: normalizeId(firstValue(record, ['inv_vehicle_id', 'invVehicalId', 'InvVehicalId', 'invVehicleId', 'InvVehicleId'])),
    isCancelled: !!firstValue(record, ['isCancelled', 'IsCancelled', 'is_cancelled'], false),
    cancelReason: firstValue(record, ['cancelReason', 'CancelReason', 'cancel_reason']),
    isClose: !!firstValue(record, ['isClose', 'IsClose', 'is_close'], false),
    closeReason: firstValue(record, ['closeReason', 'CloseReason', 'close_reason']),
    items: mergeDuplicateItemLines(prDetails.map((item) => ({
      id: item.id ?? item.Id ?? item.detailId ?? item.DetailId ?? null,
      item_id: normalizeId(firstValue(item, ['item_id', 'itemId', 'itemID', 'ItemId', 'ItemID', 'inv_item_id', 'invItemId', 'invItemID', 'InvItemId', 'InvItemID'])),
      item_name: firstValue(item, ['item_name', 'itemName', 'ItemName', 'invItemName', 'InvItemName', 'name', 'Name', 'description', 'Description']),
      code: getItemCode(item),
      category_name: firstValue(item, ['category_name', 'categoryName', 'CategoryName', 'itemCategoryName', 'ItemCategoryName']),
      group_name: firstValue(item, ['group_name', 'groupName', 'GroupName', 'itemGroupName', 'ItemGroupName']),
      warehouse_id: normalizeId(firstValue(item, ['warehouse_id', 'warehouseId', 'WarehouseId', 'wareHouseId', 'WareHouseId', 'invWarehouseId', 'InvWarehouseId', 'locationId', 'LocationId'])),
      rack_id: normalizeId(firstValue(item, ['rack_id', 'rackId', 'RackId', 'invRackId', 'InvRackId'])),
      quantity: Number(firstValue(item, ['quantity', 'Quantity', 'reqQuantity', 'ReqQuantity'], 1)) || 1,
      brand_origin: firstValue(item, ['brand_origin', 'brandOrigin', 'BrandOrigin']),
      specification: firstValue(item, ['specification', 'Specification']),
      item_remarks: firstValue(item, ['item_remarks', 'itemRemarks', 'ItemRemarks', 'remarks', 'Remarks']),
      last_purchase_price: Number(firstValue(item, ['last_purchase_price', 'lastPurchasePrice', 'LastPurchasePrice', 'lastPurPrice', 'LastPurPrice', 'lastPrice', 'LastPrice'], 0)).toFixed(2),
      proposed_rate: Number(firstValue(item, ['proposed_rate', 'proposedRate', 'ProposedRate', 'unitPrice', 'UnitPrice', 'rate', 'Rate'], 0)) || 0,
      unit_id: resolveUnitId(item),
      unit_name: firstValue(item, ['unit_name', 'unitName', 'UnitName', 'uomName', 'UomName', 'unit'], 'Pcs'),
      current_stock: Number(firstValue(item, ['current_stock', 'currentStock', 'CurrentStock', 'stock', 'Stock'], 0)).toFixed(4),
      priority: normalizePriority(firstValue(item, ['priorityLevel', 'PriorityLevel', 'priority', 'Priority'])),
      reference_type: firstValue(item, ['reference_type', 'referenceType', 'ReferenceType'], 'Purchase Requisition'),
      required_date: normalizeDateOnly(firstValue(item, ['required_date', 'requiredDate', 'RequiredDate'])),
      requiredDate: normalizeDate(firstValue(item, ['required_date', 'requiredDate', 'RequiredDate'])),
      RequiredDate: normalizeDate(firstValue(item, ['required_date', 'requiredDate', 'RequiredDate'])),
      has_date: !!firstValue(item, ['required_date', 'requiredDate', 'RequiredDate']),
      warehouse_name: firstValue(item, ['warehouse_name', 'warehouseName', 'WarehouseName', 'wareHouseName', 'WareHouseName', 'locationName', 'LocationName']),
      rack_name: firstValue(item, ['rack_name', 'rackName', 'RackName']),
      isApproved: !!firstValue(item, ['isApproved', 'IsApproved']),
      isRejected: !!firstValue(item, ['isRejected', 'IsRejected']),
    }))),
  })
}

const setFormError = (field, message) => {
  formErrors[field] = message
}

const clearFormErrors = () => {
  Object.keys(formErrors).forEach((key) => delete formErrors[key])
}

const validateBeforeSubmit = () => {
  clearFormErrors()

  if (!form.pr_no) setFormError('pr_no', 'Please enter PR no')
  if (!form.department_id) setFormError('department_id', 'Please select department')
  if (!form.date) setFormError('date', 'Please select date')
  if (!form.delivery_date) setFormError('delivery_date', 'Please select delivery date')
  if (!form.items.length) setFormError('items', 'Please add at least one item')

  form.items.forEach((item, index) => {
    const payloadValues = getItemPayloadValues(item)
    if (!normalizeId(payloadValues.invItemId)) setFormError(`details.${index}.invItemId`, 'Item is required')
    if (!normalizeId(payloadValues.wareHouseId)) setFormError(`details.${index}.wareHouseId`, 'Warehouse is required')
    if (Number(payloadValues.quantity || 0) <= 0) setFormError(`details.${index}.quantity`, 'Req Quantity must be greater than 0')
    if (!resolveUnitId(item)) setFormError(`details.${index}.invUnitId`, 'Unit is required')
    if (!isPriorityValid(payloadValues.priorityLevel)) setFormError(`details.${index}.priorityLevel`, 'Priority is required')
    if (!payloadValues.requiredDate || !dayjs(payloadValues.requiredDate).isValid()) setFormError(`details.${index}.requiredDate`, 'Required Date is required')
  })

  return Object.keys(formErrors).length === 0
}

const pdfLoading = ref(false)

const handlePrint = async (id) => {
  if (!id) return
  try {
    pdfLoading.value = true
    const blob = await store.downloadPRPdf(id)
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
    ElMessage.success('PDF opened successfully!')
  } catch (error) {
    ElMessage.error('Failed to open PR PDF')
  } finally {
    pdfLoading.value = false
  }
}

const handleSave = async () => {
  const valid = await formRef.value?.validate?.().catch(() => false)
  if (!valid) return
  if (!validateBeforeSubmit()) {
    const firstError = Object.values(formErrors)[0] || 'Please check required fields'
    ElMessage.warning(firstError)
    return
  }

  const result = await Swal.fire({
    title: 'Are you sure?',
    text: isEdit.value ? 'Are you sure you want to update this Purchase Requisition data?' : 'Are you sure you want to save this Purchase Requisition data?',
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
    await store.savePR(buildPayload())
    if (isEdit.value) await resetEditedRejectedItems('PR', route.params.id || form.id, form.items)
    Swal.fire({
      title: 'Success',
      text: isEdit.value ? 'Purchase Requisition updated successfully' : 'Purchase Requisition saved successfully',
      icon: 'success',
      timer: 2000,
      showConfirmButton: false
    })
    router.push('/purchase-requisition-lists')
  } catch (err) {
    showApiError(err, 'Failed to save Purchase Requisition')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.pr-form {
  background-color: #f9fafb;
  padding: 0.5rem;
  min-height: 100vh;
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
}

.compact-input :deep(.el-input__inner) {
  height: 1.5rem !important;
  font-size: 0.75rem !important;
}

.compact-approval-status {
  display: inline-flex;
  align-items: center;
  min-height: 1.5rem;
  line-height: 1rem;
}

.dense-item-form :deep(.el-form-item) {
  margin-bottom: 0 !important;
}

.dense-item-form :deep(.el-form-item__label) {
  font-size: 10px !important;
  font-weight: 700 !important;
  padding-bottom: 0 !important;
  margin-bottom: -4px !important;
}

:deep(.el-select .el-input.is-disabled .el-input__inner),
:deep(.el-input.is-disabled .el-input__inner),
:deep(.el-input__inner[readonly]) {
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
  box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.75) inset !important;
  background-color: #f8fbff !important;
}

.reference-type-select :deep(.el-select__placeholder) {
  color: #1d4ed8 !important;
  font-weight: 700 !important;
}

.th {
  border: 1px solid #ccc;
  padding: 4px;
  text-align: left;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
}

.td {
  border: 1px solid #eee;
  padding: 4px;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  vertical-align: top;
}

.rejected-detail-row > .td {
  background-color: #fef2f2 !important;
}

.rejected-detail-row:hover > .td {
  background-color: #fee2e2 !important;
}

@media (max-width: 768px) {
  .pr-form {
    max-height: 100vh;
    overflow-x: auto;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }

  .pr-form > .flex.justify-between {
    position: sticky;
    top: 0;
    left: 0;
    width: calc(100vw - 1rem);
    min-width: 0 !important;
    z-index: 50;
  }

  .pr-form > .bg-\[var\(--form-header-bg\)\],
  .pr-form > fieldset,
  .pr-form > .overflow-x-auto {
    min-width: 1100px;
  }

  .pr-form > .overflow-x-auto table {
    min-width: 1100px;
  }
}
</style>
