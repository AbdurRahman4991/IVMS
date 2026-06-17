<template>
  <div class="mob mrr-form !p-1">
    <!-- Action Header (Matching PO Style) -->
    <el-affix :offset="60" :z-index="10">
      <div class="flex justify-between items-center mb-1 bg-white px-2 py-1 rounded shadow-sm border border-gray-200 action-header-sticky">
        <div class="flex items-center gap-3">
          <el-tooltip content="Back to List" placement="top">
            <el-button circle @click="$router.push('/material-received-lists')" size="small" class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none !w-6 !h-6 !min-w-0">
              <el-icon><ArrowLeft /></el-icon>
            </el-button>
          </el-tooltip>
          <div>
            <h1 class="text-base font-bold text-gray-800 tracking-tight leading-none">Material Received Report (MRR)</h1>
            <p class="text-[9px] font-bold text-blue-500 uppercase tracking-widest mt-0.5">Aman Group Inventory System</p>
          </div>
        </div>
      </div>
    </el-affix>

    <!-- MRR Header Grid (PR/PO Color bg-[#c0d5e8]) -->
    <div class="bg-[var(--form-header-bg)] px-2 py-1 rounded border border-gray-400 shadow-inner mb-1">
      <el-form :model="form" :rules="rules" ref="formRef" label-position="left" label-width="110px" size="small" class="dense-form">
        <el-row :gutter="15">
          <!-- Column 1 -->
          <el-col :span="8">
            <el-form-item label="MRR Ref No:" prop="mrr_no" class="!mb-1">
              <el-input v-model="form.mrr_no" placeholder="MR-1043/25" class="compact-input" readonly />
            </el-form-item>
            <p v-if="store.errors?.mrr_no" class="text-xs text-red-500 mt-1"> {{ store.errors.mrr_no[0] }} </p>

            <el-form-item label="MRR Date:" prop="date">
              <el-date-picker v-model="form.date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" :disabled="isMasterReadonly" />
            </el-form-item>
            <p v-if="store.errors?.date" class="text-xs text-red-500 mt-1"> {{ store.errors.date[0] }} </p>
            
            <el-form-item label="Challan No:">
              <el-input v-model="form.challan_no" class="compact-input" :disabled="isMasterReadonly" />
            </el-form-item>
            <el-form-item label="Challan Date:">
              <div class="flex items-center gap-1">
                <el-checkbox v-model="form.has_challan_date" :disabled="isMasterReadonly" />
                <el-date-picker v-model="form.challan_date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" :disabled="isMasterReadonly" />
              </div>
            </el-form-item>
          </el-col>

          <!-- Column 2 -->
          <el-col :span="8">
            <el-form-item label="Supplier:" prop="supplier_id">
              <el-select v-model="form.supplier_id" class="w-full" filterable placeholder="--Select--" :disabled="isMasterReadonly">
                <el-option v-for="s in supplierStore.suppliers" :key="s.id" :label="s.name" :value="s.id" />
              </el-select>
            </el-form-item>
            <p v-if="store.errors?.supplier_id" class="text-xs text-red-500 mt-1"> {{ store.errors.supplier_id[0] }} </p>
            
            <el-form-item label="Contact Person:">
              <el-input v-model="form.contact_person" class="compact-input" :disabled="isMasterReadonly" />
            </el-form-item>
            <!-- Gate Pass Sub-section -->
            <fieldset class="border border-slate-400 p-2 rounded mb-1 bg-white/30">
              <legend class="text-[9px] font-bold text-slate-700 px-1 uppercase">Gate Pass</legend>
              <div class="flex gap-2 items-center">
                <span class="text-[11px] font-bold text-slate-700">No</span>
                <el-input v-model="form.gate_pass_no" class="!w-24" size="small" :disabled="isMasterReadonly" />
                <span class="text-[11px] font-bold text-slate-700">Date</span>
                <el-checkbox v-model="form.has_gate_pass_date" :disabled="isMasterReadonly" />
                <el-date-picker v-model="form.gate_pass_date" type="date" class="!w-full" size="small" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" :disabled="isMasterReadonly" />
              </div>
            </fieldset>
          </el-col>

          <!-- Column 3 -->
          <el-col :span="8">
            <el-form-item label="Contact No:" class="!mb-1">
              <el-input v-model="form.contact_no" class="compact-input" :disabled="isMasterReadonly" />
            </el-form-item>
            <el-form-item label="Status:" class="!mb-1">
              <div class="flex gap-2 items-center w-full">
                <el-input :model-value="getStatusLabel(form)" class="flex-1 font-bold" size="small" readonly />
                <span class="text-[11px] font-bold text-slate-700 whitespace-nowrap">Approval:</span>
                <el-input :model-value="getApprovalLabel(form)" class="flex-1 font-bold" size="small" readonly />
              </div>
            </el-form-item>
            <el-form-item label="Address:">
              <el-input v-model="form.address" type="textarea" :rows="2" :disabled="isMasterReadonly" />
            </el-form-item>
            <el-form-item label="Remarks:">
              <el-input v-model="form.remarks" type="textarea" :rows="2" :disabled="isMasterReadonly" />
            </el-form-item>
            <el-form-item label="Inv. Cost Center:">
              <el-select v-model="form.cost_center_id" class="w-full" filterable placeholder="--Select--" :disabled="isMasterReadonly">
                <el-option v-for="c in costCenterStore.costCenters" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Item List Inline Input (PR/PO fieldset Style) -->
    <fieldset class="border border-blue-400 p-1.5 rounded mb-1 bg-white/50">
      <legend class="px-1">
        <span class="item-list-header">
          <span class="item-list-title-box text-xs font-bold text-blue-800 uppercase bg-white border border-blue-400 rounded">Item List</span>
          <span class="reference-type-box bg-white border border-blue-400 rounded flex items-center px-1">
            <span class="legend-reference-label">Ref Type</span>
              <el-select v-model="form.ref_type" class="reference-type-select" placeholder="--Select--" size="small" @change="onRefTypeChange">
              <el-option label="--Select--" :value="null" />
              <el-option label="Purchase Requisition" value="Purchase Requisition" />
              <el-option label="Purchase Order" value="Purchase Order" />
            </el-select>
            <el-tooltip :content="form.ref_type === 'Purchase Requisition' ? 'Open PR Selection' : 'Open PO Selection'" placement="top" v-if="form.ref_type === 'Purchase Requisition' || form.ref_type === 'Purchase Order'">
               <el-button 
                 size="small" 
                 type="primary" 
                 circle 
                 class="!w-[18px] !h-[18px] !p-0 flex items-center justify-center animate-pulse shadow-sm shadow-blue-200"
                 @click="form.ref_type === 'Purchase Requisition' ? isPRModalOpen = true : isPOModalOpen = true"
               >
                 <el-icon :size="10"><CaretRight /></el-icon>
               </el-button>
            </el-tooltip>
          </span>
        </span>
      </legend>
      <el-form v-show="showItemEditBox" :model="itemForm" size="small" label-position="top" class="dense-item-form">
        <el-row :gutter="5">
          <el-col :span="6">
            <el-form-item label="Item Name">
              <el-select 
                v-model="itemForm.item_id" 
                filterable 
                remote 
                :remote-method="fetchItems" 
                class="w-full" 
                @change="onItemChange" 
                placeholder="-Select-"
                :loading="itemStore.loading"
              >
                <el-option v-for="i in itemStore.items" :key="i.id" :label="i.name" :value="i.id" />
              </el-select>
            </el-form-item>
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
          <el-col :span="3">
            <el-form-item label="Ware House">
              <el-select v-model="itemForm.warehouse_id" class="w-full" placeholder="-Select-" filterable @change="onWarehouseChange">
                <el-option v-if="itemForm.warehouse_id && !warehouseStore.warehouses.some(w => String(w.id) === String(itemForm.warehouse_id))" :label="itemForm.warehouse_name || 'N/A'" :value="itemForm.warehouse_id" />
                <el-option v-for="w in warehouseStore.warehouses" :key="w.id" :label="w.name" :value="w.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Rack">
              <el-select v-model="itemForm.rack_id" class="w-full" placeholder="-Select-" filterable>
                <el-option v-if="itemForm.rack_id && !rackOptions.some(r => String(r.id) === String(itemForm.rack_id))" :label="itemForm.rack_name || 'N/A'" :value="itemForm.rack_id" />
                <el-option v-for="r in rackOptions" :key="r.id" :label="r.name" :value="r.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Unit">
              <el-input v-model="itemForm.unit_name" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Quantity" prop="quantity">
              <el-input-number v-model="itemForm.quantity" :min="1" :max="itemMaxQuantity" controls-position="right" class="!w-full" @change="validateItemQuantity" @input="validateItemQuantity" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="5" class="mt-2 items-end">
          <el-col :span="3">
            <el-form-item label="Pending/Open Qty">
              <el-input v-model="itemForm.open_qty" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="Brand/Origin">
              <el-input v-model="itemForm.brand_origin" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="Remarks">
              <el-input v-model="itemForm.item_remarks" />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Last Pur. Price">
              <el-input v-model="itemForm.last_pur_price" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Proposed Rate">
              <el-input v-model="itemForm.proposed_rate" />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Current Stock">
              <el-input v-model="itemForm.current_stock" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Department">
              <el-select v-model="itemForm.hrmCompanyDepartmentId" class="w-full" placeholder="-Select-" filterable clearable>
                <el-option v-for="d in departmentOptions" :key="d.id" :label="d.name" :value="d.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3" class="flex items-center gap-1 pb-1">
            <el-tooltip content="Add Item to Table" placement="top">
              <el-button size="small" class="flex-1 !h-6 !font-black !bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] !border-none hover:opacity-90" @click="addItem">{{ isItemEditMode ? 'Update' : 'Add' }}</el-button>
            </el-tooltip>
            <el-tooltip content="Clear Entry Form" placement="top">
              <el-button size="small" class="flex-1 !h-6 !font-black !bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] border-none hover:opacity-90 transition-all active:scale-95" @click="resetItemForm">Clear</el-button>
            </el-tooltip>
          </el-col>
        </el-row>
      </el-form>
    </fieldset>

    <!-- Detailed Table -->
    <div class="bg-white p-1 border border-gray-300 rounded shadow-sm">
      <div class="max-h-[400px] overflow-auto" v-loading="poItemsLoading">
        <table class="min-w-full border-collapse text-[11px]">
          <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] font-bold select-none sticky top-0 z-10">
            <tr>
              <th class="th w-[30px]"></th>
              <th class="th w-[75px] text-center">Status</th>
              <th class="th">Item Name</th>
              <th class="th w-[60px]">Currency</th>
              <th class="th w-[80px] text-right">Unit Price</th>
              <th class="th w-[80px] text-right">Quantity</th>
              <th class="th w-[60px]">Unit</th>
              <th class="th w-[100px]">Department</th>
              <th class="th w-[100px]">Brand/Origin</th>
              <th class="th w-[100px]">Ware House</th>
              <th class="th w-[80px]">Rack</th>
              <th class="th w-[80px]">OpenQty</th>
              <th class="th w-[30px] text-center">X</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in form.items" :key="item.referenceDetailId || idx" 
                @click="handleRowClick(item, idx)"
                class="hover:bg-blue-50 cursor-pointer transition-colors"
                :class="[
                    editingItemIndex === idx ? 'bg-blue-100/50' : '',
                    rowClass(item)
                ]">
              <td class="td text-center">
                <el-icon v-if="editingItemIndex === idx"><CaretRight /></el-icon>
                <span v-else>{{ idx + 1 }}</span>
              </td>
              <td class="td text-center">
                  <span v-if="isRejectedDetail(item)" class="px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Rejected</span>
                  <span v-else-if="isApprovedDetail(item)" class="px-1.5 py-0.5 rounded bg-green-600 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Approved</span>
                  <span v-else class="px-1.5 py-0.5 rounded bg-yellow-500 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Pending</span>
              </td>
              <td class="td font-bold text-blue-700 bg-blue-50/30">
                <div>{{ item.item_name }}</div>
                <div v-if="item.referenceNo" class="text-[9px] text-red-600 font-black tracking-widest uppercase mt-0.5">REF: {{ item.referenceNo }}</div>
              </td>
              <td class="td text-center">BDT</td>
              <td class="td text-right">{{ Number(item.unit_price || 0).toFixed(2) }}</td>
              <td class="td text-right">{{ Number(item.quantity).toFixed(2) }}</td>
              <td class="td text-center">{{ item.unit_name || 'Pcs' }}</td>
              <td class="td" @click.stop>
                <el-popover placement="top" :width="200" trigger="click">
                  <template #reference>
                    <div class="cursor-pointer hover:text-blue-600 underline decoration-dotted flex items-center justify-between">
                      <span>{{ getOptionName(departmentOptions, item.hrmCompanyDepartmentId) || 'Select...' }}</span>
                      <el-icon class="ml-1"><Edit /></el-icon>
                    </div>
                  </template>
                  <el-select v-model="item.hrmCompanyDepartmentId" size="small" filterable clearable placeholder="Select Department" @change="(val) => { item.department_id = val; item.department_name = getOptionName(departmentOptions, val) }">
                    <el-option v-for="d in departmentOptions" :key="d.id" :label="d.name" :value="d.id" />
                  </el-select>
                </el-popover>
              </td>
              <td class="td">{{ item.brand_origin }}</td>
              <td class="td text-slate-500" @click.stop>
                <el-popover placement="top" :width="200" trigger="click">
                  <template #reference>
                    <div class="cursor-pointer hover:text-blue-600 underline decoration-dotted flex items-center justify-between">
                      <span>{{ getOptionName(warehouseStore.warehouses, item.wareHouseId) || 'Select...' }}</span>
                      <el-icon class="ml-1"><Edit /></el-icon>
                    </div>
                  </template>
                  <el-select v-model="item.wareHouseId" size="small" filterable clearable placeholder="Select Ware House" @change="(val) => { item.warehouse_id = val; item.warehouse_name = getOptionName(warehouseStore.warehouses, val); if (item.invRackId && !getRowRackOptions(item).some(r => String(r.id) === String(item.invRackId))) { item.invRackId = null; item.rack_id = null; item.rack_name = ''; } fetchRacksForWarehouse(val); }">
                    <el-option v-for="w in warehouseStore.warehouses" :key="w.id" :label="w.name" :value="w.id" />
                  </el-select>
                </el-popover>
              </td>
              <td class="td" @click.stop>
                <el-popover placement="top" :width="200" trigger="click">
                  <template #reference>
                    <div class="cursor-pointer hover:text-blue-600 underline decoration-dotted flex items-center justify-between">
                      <span>{{ getOptionName(rackStore.racks, item.invRackId) || 'Select...' }}</span>
                      <el-icon class="ml-1"><Edit /></el-icon>
                    </div>
                  </template>
                  <el-select v-model="item.invRackId" size="small" filterable clearable placeholder="Select Rack" @change="(val) => { item.rack_id = val; item.rack_name = getOptionName(rackStore.racks, val) }">
                    <el-option v-for="r in getRowRackOptions(item)" :key="r.id" :label="r.name" :value="r.id" />
                  </el-select>
                </el-popover>
              </td>
              <td class="td text-right">{{ Number(item.open_qty || 0).toFixed(2) }}</td>
              <td class="td text-center p-0" @click.stop>
                <el-tooltip content="Remove Item" placement="top">
                  <el-button
                    v-if="!item.isApproved"
                    @click="removeItem(idx)"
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
              <td colspan="12" class="td text-center text-gray-400 py-20 bg-gray-50 italic font-bold">No records found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modals -->
    <PRSelectionModal v-model="isPRModalOpen" @selected="handlePRSelected" />
    <POSelectionModal v-model="isPOModalOpen" @selected="handlePOSelected" />
    <!-- Floating Action Buttons -->
    <div class="fixed bottom-6 right-6 z-[50] flex gap-3 p-3 bg-white/90 backdrop-blur-sm rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-200">
      <el-tooltip content="Save MRR Record" placement="top">
        <el-button 
          v-if="isEdit"
          v-can:edit="'materialReceiveReportTSMI'"
          size="small" 
          class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow" 
          @click="handleSave" 
          :loading="store.submitting"
        >Update</el-button>
        <el-button 
          v-else
          v-can:add="'materialReceiveReportTSMI'"
          size="small" 
          class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow" 
          @click="handleSave" 
          :loading="store.submitting"
        >Save</el-button>
      </el-tooltip>
      <el-tooltip content="Print Material Received" placement="top">
        <el-button 
          v-if="isEdit"
          size="small" 
          :loading="pdfLoading" 
          :icon="pdfLoading ? undefined : Printer"
          class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow" 
          @click="handlePrint(route.params.id)"
        >Print</el-button>
      </el-tooltip>
      <el-tooltip content="Back to MR List" placement="top">
        <el-button size="small" class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow" @click="$router.push('/material-received-lists')">Back</el-button>
      </el-tooltip>
    </div>

  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Swal from 'sweetalert2'
import { useMRRStore } from '@/stores/inventory/transaction/mrrStore'
import { useSupplierStore } from '@/stores/inventory/setup/supplierStore'
import { useWarehouseStore } from '@/stores/inventory/setup/warehouseStore'
import { useCostCenterStore } from '@/stores/inventory/setup/costCenterStore'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { useItemStore } from '@/stores/inventory/setup/itemStore'
import { useItemCategoryStore } from '@/stores/inventory/setup/itemCategoryStore'
import { useItemGroupStore } from '@/stores/inventory/setup/itemGroupStore'
import { useRackStore } from '@/stores/inventory/setup/rackStore'
import { ArrowLeft, CaretRight, Edit, Printer } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { showApiError } from '@/utils/errorHandler'
import { markRejectedItemEdited, buildApprovalResetFields, resetEditedRejectedItems } from '@/utils/approvalReset'
import api from '@/plugins/axios'
import PRSelectionModal from './PRSelectionModal.vue'
import POSelectionModal from './POSelectionModal.vue'

const router = useRouter()
const route = useRoute()
const store = useMRRStore()
const supplierStore = useSupplierStore()
const warehouseStore = useWarehouseStore()
const costCenterStore = useCostCenterStore()
const departmentStore = useDepartmentStore()
const itemStore = useItemStore()
const categoryStore = useItemCategoryStore()
const groupStore = useItemGroupStore()
const rackStore = useRackStore()
const isEdit = computed(() => !!route.params.id)
const isPRModalOpen = ref(false)
const isPOModalOpen = ref(false)
const formRef = ref(null)
const rules = {
  mrr_no: [{ required: true, message: 'MRR No is required', trigger: 'blur' }],
  date: [{ required: true, message: 'Date is required', trigger: 'change' }],
  supplier_id: [{ required: true, message: 'Supplier is required', trigger: 'change' }]
}
const selectedItemIndex = ref(null)
const showItemEditBox = ref(false)
const poItemsLoading = ref(false)
const companyDepartmentRows = ref([])
const editingItemIndex = computed(() => selectedItemIndex.value)
const isItemEditMode = computed(() => selectedItemIndex.value !== null && selectedItemIndex.value > -1)
const isMasterReadonly = computed(() => isEdit.value && form.items.some(item => item.isApproved || item.isRejected))
const REFERENCE_TYPE_IDS = Object.freeze({ PR: 1, PO: 2 })
const DIRECT_REFERENCE_ERROR_MESSAGE = 'Direct MR reference is not allowed.'
const MIXED_REFERENCE_ERROR_MESSAGE = 'PR and PO references cannot be mixed in the same MR.'
const SUPPLIER_REFERENCE_ERROR_MESSAGE = 'Multiple references are allowed only for the same supplier.'

const isApprovedDetail = (item = {}) => [true, 'true', 'True', 1, '1', 'Approved', 'approved'].includes(item.isApproved || item.IsApproved)
const isRejectedDetail = (item = {}) => [true, 'true', 'True', 1, '1', 'Rejected', 'rejected'].includes(item.isRejected || item.IsRejected)

const rowClass = (item) => {
    if (isRejectedDetail(item)) return 'bg-red-100 border-l-4 border-red-500'
    if (isApprovedDetail(item)) return 'bg-green-50 border-l-4 border-green-500'
    return ''
}

const form = reactive({
  id: null,
  mrr_no: '',
  date: new Date().toISOString().split('T')[0],
  challan_no: '',
  challan_date: new Date().toISOString().split('T')[0],
  has_challan_date: false,
  supplier_id: null,
  contact_person: '',
  gate_pass_no: '',
  gate_pass_date: new Date().toISOString().split('T')[0],
  has_gate_pass_date: false,
  contact_no: '',
  status: 0,
  address: '',
  remarks: '',
  cost_center_id: null,
  cancel_reason: '',
  ref_type: null,
  items: []
})

const itemForm = reactive({
  id: 0,
  invMrrid: 0,
  supplierId: null,
  supplierName: '',
  poId: null,
  poDetailId: null,
  purchaseOrderId: null,
  purchaseOrderDetailId: null,
  poQty: 0,
  alreadyMRRQty: 0,
  item_id: null,
  item_name: '',
  code: '',
  category_id: null,
  category_name: '',
  group_id: null,
  group_name: '',
  warehouse_id: null,
  warehouse_name: '',
  rack_id: null,
  rack_name: '',
  unit_name: '',
  invUnitId: null,
  hrmCompanyDepartmentId: null,
  department_name: '',
  quantity: 1,
  open_qty: 0,
  unit_price: 0,
  brand_origin: '',
  brand: '',
  origin: '',
  specification: '',
  item_remarks: '',
  last_pur_price: 0,
  proposed_rate: 0,
  current_stock: 0,
  department_id: null,
  department_name: '',
  referenceTypeId: null,
  referenceId: null,
  referenceNo: '',
  referenceDetailId: null,
  invPurchaseRequisitionId: null,
  prcPurchaseOrderId: null,
  expiredDate: null,
  batchId: null,
  currencyId: null,
  currencyRate: 1,
  baseQuantity: null,
  baseUnitId: null,
  isApproved: false,
  isRejected: false
})

const toNumber = (value, fallback = 0) => {
  const number = Number(value)
  return Number.isFinite(number) ? number : fallback
}

const normalizeId = (value) => {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) ? number : value
}

const numberOrNull = (value) => {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

const numberOrZero = (value) => {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

const stringOrEmpty = (value) => {
  if (value === null || value === undefined) return ''
  return String(value)
}

const getFormValue = (keys = []) => firstValue(form, keys)

const getRowValue = (row = {}, keys = []) => firstValue(row, keys)

const getWarehouseIdFromRow = (row = {}) => normalizeId(firstValue(row, [
  'warehouse_id', 'warehouseId', 'WarehouseId',
  'wareHouseId', 'WareHouseId',
  'invWarehouseId', 'InvWarehouseId'
]))

const toIsoDate = (value) => {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}') || {}
  } catch (_error) {
    return {}
  }
}

const getCurrentUserId = () => numberOrNull(firstValue(getStoredUser(), ['id', 'Id', 'userId', 'UserId', 'user_id', 'employeeId', 'EmployeeId']))
const normalizeReferenceTypeId = (value, item = {}) => {
  const normalizedValue = typeof value === 'string' ? value.trim().toLowerCase() : value
  if ([REFERENCE_TYPE_IDS.PR, '1', 'pr', 'purchase requisition'].includes(normalizedValue)) return REFERENCE_TYPE_IDS.PR
  if ([REFERENCE_TYPE_IDS.PO, '2', 'po', 'purchase order'].includes(normalizedValue)) return REFERENCE_TYPE_IDS.PO

  const poId = firstValue(item, ['poId', 'PoId', 'purchaseOrderId', 'PurchaseOrderId', 'prcPurchaseOrderId', 'PrcPurchaseOrderId'])
  if (numberOrNull(poId)) return REFERENCE_TYPE_IDS.PO

  const prId = firstValue(item, ['prId', 'PrId', 'invPurchaseRequisitionId', 'InvPurchaseRequisitionId', 'purchaseRequisitionId'])
  if (numberOrNull(prId)) return REFERENCE_TYPE_IDS.PR

  return null
}

const getItemReferenceTypeId = (item = {}, fallback = null) => normalizeReferenceTypeId(firstValue(item, ['referenceTypeId', 'ReferenceTypeId', 'refType', 'RefType']), item) ?? fallback
const getItemSupplierId = (item = {}) => numberOrNull(firstValue(item, ['supplierId', 'SupplierId', 'invSupplierId', 'InvSupplierId']))
const collectDistinctReferenceTypes = (items = [], fallbackTypeId = null) => [...new Set(items.map(item => getItemReferenceTypeId(item, fallbackTypeId)).filter(typeId => typeId !== null))]
const collectDistinctSupplierIds = (items = [], includeFormSupplier = false) => {
  const supplierIds = items
    .map(item => getItemSupplierId(item))
    .filter(id => id !== null)

  if (includeFormSupplier) {
    const formSupplierId = numberOrNull(form.supplier_id)
    if (formSupplierId !== null) supplierIds.push(formSupplierId)
  }

  return [...new Set(supplierIds.map(id => String(id)))]
}

const validateReferenceSelection = (candidateItems = [], explicitTypeId = null) => {
  const normalizedCandidates = Array.isArray(candidateItems) ? candidateItems : [candidateItems]
  if (!normalizedCandidates.length) return true

  const candidateTypes = collectDistinctReferenceTypes(normalizedCandidates, explicitTypeId)
  if (!candidateTypes.length || candidateTypes.some(typeId => !Object.values(REFERENCE_TYPE_IDS).includes(typeId))) {
    ElMessage.warning(DIRECT_REFERENCE_ERROR_MESSAGE)
    return false
  }

  if (candidateTypes.length > 1) {
    ElMessage.warning(MIXED_REFERENCE_ERROR_MESSAGE)
    return false
  }

  const existingTypes = collectDistinctReferenceTypes(form.items)
  if (existingTypes.length > 1 || (existingTypes.length && existingTypes[0] !== candidateTypes[0])) {
    ElMessage.warning(MIXED_REFERENCE_ERROR_MESSAGE)
    return false
  }

  const supplierIds = [...collectDistinctSupplierIds(form.items, true), ...collectDistinctSupplierIds(normalizedCandidates)]
  if (new Set(supplierIds).size > 1) {
    ElMessage.warning(SUPPLIER_REFERENCE_ERROR_MESSAGE)
    return false
  }

  return true
}

const validateCurrentReferenceState = () => {
  if (!form.items.length) return true

  const typeIds = collectDistinctReferenceTypes(form.items)
  if (!typeIds.length || typeIds.some(typeId => !Object.values(REFERENCE_TYPE_IDS).includes(typeId))) {
    ElMessage.warning(DIRECT_REFERENCE_ERROR_MESSAGE)
    return false
  }

  if (typeIds.length > 1) {
    ElMessage.warning(MIXED_REFERENCE_ERROR_MESSAGE)
    return false
  }

  const supplierIds = collectDistinctSupplierIds(form.items, true)
  if (new Set(supplierIds).size > 1) {
    ElMessage.warning(SUPPLIER_REFERENCE_ERROR_MESSAGE)
    return false
  }

  return true
}

const syncSupplierFromItems = (items = []) => {
  if (numberOrNull(form.supplier_id) !== null) return
  const supplierId = items.map(item => getItemSupplierId(item)).find(id => id !== null)
  if (supplierId !== undefined && supplierId !== null) {
    form.supplier_id = supplierId
  }
}

const resolveMrrStatusId = () => {
  const explicitStatusId = numberOrNull(firstValue(form, ['mrrstatusId', 'mrr_status_id', 'statusId']))
  if (explicitStatusId !== null) return explicitStatusId
  if (typeof form.status === 'number') return form.status
  const normalizedStatus = String(form.status || '').toLowerCase()
  if (normalizedStatus === '0' || normalizedStatus === 'open') return 0
  if (normalizedStatus === 'partial' || normalizedStatus === 'received') return 1
  if (normalizedStatus === 'closed' || normalizedStatus === 'close') return 2
  return 0
}

const getStatusLabel = (currentForm) => {
  const statusId = numberOrNull(currentForm?.status)
  if (statusId === 1) return 'Partial'
  if (statusId === 2) return 'Closed'
  if (statusId === 3) return 'Cancelled'
  return 'Open'
}

const getApprovalLabel = (currentForm) => {
  const val = currentForm?.approvalStatus ?? currentForm?.ApprovalStatus ?? currentForm?.approval_status ?? currentForm?.isApproved ?? currentForm?.IsApproved
  const text = String(val ?? '').toLowerCase()
  if (val === 0 || val === '0' || val === false || text === 'pending') return 'Pending'
  if (val === 1 || val === '1' || text === 'partial' || text === 'partial approved') return 'Partial Approved'
  if (val === 2 || val === '2' || val === true || text === 'approved') return 'Approved'
  return 'Pending'
}

const getMrrNo = () => stringOrEmpty(firstValue(form, ['mrr_no', 'mrrNo', 'MrrNo', 'MRRNo', 'refNo', 'RefNo', 'ref_no'])).trim()

const ensureMrrNo = async () => {
  const currentMrrNo = getMrrNo()
  if (currentMrrNo) {
    form.mrr_no = currentMrrNo
    return currentMrrNo
  }

  const nextNo = await store.generateMrrNo()
  if (nextNo) {
    form.mrr_no = String(nextNo)
    return form.mrr_no
  }

  return ''
}

const firstValue = (source = {}, keys = []) => {
  for (const key of keys) {
    if (source[key] !== null && source[key] !== undefined && source[key] !== '') return source[key]
  }
  return null
}

const getOptionName = (collection, id, fallback = '') => {
  const row = collection.find(item => String(item.id) === String(id))
  return row?.name || fallback || ''
}

const getCurrentCompanyId = () => {
  const value = localStorage.getItem('companyId') || firstValue(getStoredUser(), ['companyId', 'CompanyId', 'cmnCompanyId', 'CmnCompanyId'])
  const companyId = Number(value)
  return Number.isFinite(companyId) ? companyId : null
}

const extractItems = (response) => {
  const root = response?.data || {}
  const data = root.data || root.Data || root
  if (Array.isArray(data.items)) return data.items
  if (Array.isArray(data.Items)) return data.Items
  if (Array.isArray(data)) return data
  return []
}

const normalizeCompanyDepartment = (row = {}) => ({
  id: normalizeId(firstValue(row, ['id', 'Id', 'hrmCompanyDepartmentId', 'HrmCompanyDepartmentId'])),
  departmentId: normalizeId(firstValue(row, ['hrmDepartmentId', 'HrmDepartmentId', 'departmentId', 'DepartmentId'])),
  companyId: normalizeId(firstValue(row, ['cmnCompanyId', 'CmnCompanyId', 'companyId', 'CompanyId'])),
  status: firstValue(row, ['status', 'Status']) !== false,
  name: firstValue(row, ['name', 'Name', 'departmentName', 'DepartmentName', 'hrmDepartmentName', 'HrmDepartmentName']) || ''
})

const fetchCompanyDepartments = async () => {
  try {
    const res = await api.get('hrm-company-departments', { params: { PageNumber: 1, PageSize: 1000 } })
    const currentCompanyId = getCurrentCompanyId()
    companyDepartmentRows.value = extractItems(res)
      .map(normalizeCompanyDepartment)
      .filter(row => row.id && (!currentCompanyId || !row.companyId || Number(row.companyId) === Number(currentCompanyId)))
  } catch (error) {
    console.error('Fetch company departments failed:', error)
    companyDepartmentRows.value = []
  }
}

const departmentOptions = computed(() => {
  if (companyDepartmentRows.value.length) {
    return companyDepartmentRows.value
      .filter(row => row.status)
      .map(row => {
        const department = departmentStore.departments.find(d => String(d.id) === String(row.departmentId))
        return {
          id: row.id,
          departmentId: row.departmentId,
          name: department?.name || row.name || `Department ${row.departmentId || row.id}`
        }
      })
  }

  return departmentStore.departments
})

const resolveCompanyDepartmentId = (value) => {
  const id = numberOrNull(value)
  if (id === null) return null

  const direct = companyDepartmentRows.value.find(row => String(row.id) === String(id))
  if (direct) return direct.id

  const byDepartment = companyDepartmentRows.value.find(row => String(row.departmentId) === String(id))
  return byDepartment?.id || id
}

const categoryOptions = computed(() => {
  if (!itemForm.group_id) return categoryStore.categories
  const filtered = categoryStore.categories.filter(c => {
    const groupId = c.group_id || c.groupId || c.invItemGroupId || c.itemGroupId
    return !groupId || String(groupId) === String(itemForm.group_id)
  })
  return filtered.length ? filtered : categoryStore.categories
})

const rackOptions = computed(() => {
  if (!itemForm.warehouse_id) return rackStore.racks
  return rackStore.racks.map(rack => ({
    ...rack,
    warehouse_id: getWarehouseIdFromRow(rack),
  })).filter(r => r.id && String(r.warehouse_id) === String(itemForm.warehouse_id))
})

const getRowRackOptions = (item) => {
  const whId = item.wareHouseId || item.warehouse_id
  if (!whId) return rackStore.racks
  return rackStore.racks.map(rack => ({
    ...rack,
    warehouse_id: getWarehouseIdFromRow(rack),
  })).filter(r => r.id && String(r.warehouse_id) === String(whId))
}

const itemMaxQuantity = computed(() => {
  const openQty = toNumber(itemForm.open_qty)
  return openQty > 0 ? openQty : undefined
})

onMounted(async () => {
  supplierStore.pagination.per_page = 1000
  warehouseStore.pagination.per_page = 1000
  costCenterStore.pagination.per_page = 1000
  departmentStore.pagination.per_page = 1000
  categoryStore.pagination.per_page = 1000
  groupStore.pagination.per_page = 1000
  rackStore.pagination.per_page = 1000

  // Fetch initial lookups
  await Promise.all([
    supplierStore.fetchSuppliers(1),
    warehouseStore.fetchWarehouses(1),
    costCenterStore.fetchCostCenters(1),
    departmentStore.fetchDepartments(1),
    fetchCompanyDepartments(),
    categoryStore.fetchCategories(1),
    groupStore.fetchGroups(1),
    rackStore.fetchRacks(1)
  ])

  if (isEdit.value) {
    try {
      const data = await store.fetchMRR(route.params.id)
      if (data) {
        Object.assign(form, data)
        form.id = data.id || data.mrrId || data.invMrrId
        form.mrr_no = firstValue(data, ['mrr_no', 'mrrNo', 'MrrNo', 'MRRNo', 'refNo', 'RefNo', 'ref_no']) || form.mrr_no
        form.date = firstValue(data, ['date', 'receivedDate', 'ReceivedDate']) || form.date
        form.challan_no = firstValue(data, ['challan_no', 'challanNo', 'ChallanNo']) || ''
        form.challan_date = firstValue(data, ['challan_date', 'challanDate', 'ChallanDate']) || form.challan_date
        form.has_challan_date = !!firstValue(data, ['challan_date', 'challanDate', 'ChallanDate'])
        form.supplier_id = firstValue(data, ['supplier_id', 'supplierId', 'SupplierId', 'receivedBy', 'ReceivedBy', 'invSupplierId', 'InvSupplierId']) || form.supplier_id
        form.gate_pass_no = firstValue(data, ['gate_pass_no', 'gatePassNo', 'GatePassNo']) || ''
        form.gate_pass_date = firstValue(data, ['gate_pass_date', 'gatePassDate', 'GatePassDate']) || form.gate_pass_date
        form.has_gate_pass_date = !!firstValue(data, ['gate_pass_date', 'gatePassDate', 'GatePassDate'])
        form.remarks = firstValue(data, ['remarks', 'Remarks']) || ''
        form.cost_center_id = firstValue(data, ['cost_center_id', 'anfCostCenterId', 'AnfCostCenterId']) || form.cost_center_id
        form.receivedBy = firstValue(data, ['receivedBy', 'ReceivedBy'])
        form.serialNo = firstValue(data, ['serialNo', 'SerialNo'])
        form.attachment = firstValue(data, ['attachment', 'Attachment'])
        form.useTransactionTypeId = firstValue(data, ['useTransactionTypeId', 'UseTransactionTypeId'])
        form.invGateInfoId = firstValue(data, ['invGateInfoId', 'InvGateInfoId'])
        form.mrrstatusId = firstValue(data, ['mrrstatusId', 'MrrstatusId', 'mrrStatusId', 'MrrStatusId'])
        form.contact_person = firstValue(data, ['contact_person', 'contactPerson', 'ContactPerson']) || form.contact_person
        form.contact_no = firstValue(data, ['contact_no', 'contactNo', 'ContactNo']) || form.contact_no
        form.address = firstValue(data, ['address', 'Address']) || form.address
        form.status = resolveMrrStatusId()
        form.items = (data.items || data.details || []).map(item => normalizeExistingDetail({ 
          ...item, 
          referenceTypeId: getItemReferenceTypeId(item),
          isApproved: !!(item.isApproved ?? item.IsApproved),
          isRejected: !!(item.isRejected ?? item.IsRejected)
        }))
      }
    } catch (e) {
      ElMessage.error('Failed to load MRR')
      router.push('/material-received-lists')
    }
  } else {
    const nextNo = await store.generateMrrNo()
    if (nextNo) form.mrr_no = nextNo
  }
})

const fetchItems = async (query) => {
  if (!query) return
  itemStore.filters.SearchTerm = query
  await itemStore.fetchItems(1)
}

const onItemChange = (val) => {
  const s = itemStore.items.find(i => i.id === val)
  if (s) { 
    itemForm.item_name = s.name 
    itemForm.code = s.code 
    itemForm.unit_name = s.unit_name || 'Pcs'
    itemForm.invUnitId = s.invUnitId || s.unitId || s.unit_id || itemForm.invUnitId
    itemForm.unit_price = s.last_purchase_price || 0
    itemForm.last_pur_price = s.last_purchase_price || 0
    itemForm.current_stock = s.current_stock || 0
    itemForm.category_id = s.category_id
    itemForm.category_name = s.category_name || s.categoryName || ''
    itemForm.group_id = s.group_id
    itemForm.group_name = s.group_name || s.groupName || ''
  }
}

const onGroupChange = () => {
  if (itemForm.category_id && !categoryOptions.value.some(c => String(c.id) === String(itemForm.category_id))) {
    itemForm.category_id = null
    itemForm.category_name = ''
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
    console.error('Rack dropdown load failed:', error)
  }
}

const onWarehouseChange = async () => {
  itemForm.warehouse_name = getOptionName(warehouseStore.warehouses, itemForm.warehouse_id, itemForm.warehouse_name)
  if (itemForm.rack_id && !rackOptions.value.some(r => String(r.id) === String(itemForm.rack_id))) {
    itemForm.rack_id = null
    itemForm.rack_name = ''
  }
  await fetchRacksForWarehouse(itemForm.warehouse_id)
}

const validateItemQuantity = () => {
  if (itemForm.referenceTypeId !== 2 && !itemForm.referenceDetailId) {
    if (toNumber(itemForm.quantity) < 1) itemForm.quantity = 1
    return
  }
  
  const openQty = toNumber(itemForm.open_qty)
  if (openQty > 0 && toNumber(itemForm.quantity) > openQty) {
    itemForm.quantity = openQty
    ElMessage.warning('MRR quantity cannot exceed PO open qty')
  }
  if (toNumber(itemForm.quantity) < 1) itemForm.quantity = 1
}

const normalizeExistingDetail = (item = {}) => {
  const warehouseId = firstValue(item, ['warehouse_id', 'warehouseId', 'wareHouseId', 'WarehouseId', 'invWarehouseId'])
  const rackId = firstValue(item, ['rack_id', 'rackId', 'RackId', 'invRackId'])
  const departmentId = resolveCompanyDepartmentId(firstValue(item, ['hrmCompanyDepartmentId', 'HrmCompanyDepartmentId', 'department_id', 'departmentId', 'DepartmentId', 'invDepartmentId', 'InvDepartmentId']))
  const invItemId = firstValue(item, ['item_id', 'invItemId', 'InvItemId', 'itemId', 'ItemId'])
  const invUnitId = firstValue(item, ['invUnitId', 'InvUnitId', 'unitId', 'UnitId', 'unit_id'])
  const openQty = firstValue(item, ['pendingQty', 'PendingQty', 'open_qty', 'openQty', 'OpenQty'])
  const poId = firstValue(item, ['prcPurchaseOrderId', 'PrcPurchaseOrderId', 'poId', 'PoId', 'purchaseOrderId', 'PurchaseOrderId'])
  const prId = firstValue(item, ['invPurchaseRequisitionId', 'InvPurchaseRequisitionId', 'prId', 'PrId', 'purchaseRequisitionId'])
  return {
    ...item,
    id: firstValue(item, ['id', 'Id', 'detailId', 'DetailId']) || 0,
    invMrrid: firstValue(item, ['invMrrid', 'invMrrId', 'InvMrrid', 'InvMrrId']),
    supplierId: firstValue(item, ['supplierId', 'SupplierId', 'invSupplierId', 'InvSupplierId']),
    poId: poId,
    poDetailId: firstValue(item, ['poDetailId', 'PoDetailId', 'purchaseOrderDetailId', 'PurchaseOrderDetailId', 'referenceDetailId', 'ReferenceDetailId']),
    purchaseOrderId: poId,
    purchaseOrderDetailId: firstValue(item, ['purchaseOrderDetailId', 'PurchaseOrderDetailId', 'poDetailId', 'PoDetailId', 'referenceDetailId', 'ReferenceDetailId']),
    item_id: invItemId,
    invItemId,
    item_name: firstValue(item, ['item_name', 'itemName', 'ItemName', 'invItemName', 'InvItemName', 'name', 'Name', 'description', 'Description']) || '',
    code: firstValue(item, ['code', 'Code', 'itemCode', 'ItemCode', 'item_code', 'Item_Code', 'ItemCodeNo', 'itemCodeNo', 'invItemCode', 'InvItemCode', 'inv_item_code', 'Inv_Item_Code']) || '',
    category_id: firstValue(item, ['category_id', 'categoryId', 'CategoryId', 'itemCategoryId', 'ItemCategoryId', 'invItemCategoryId', 'InvItemCategoryId']),
    category_name: firstValue(item, ['category_name', 'categoryName', 'CategoryName', 'itemCategoryName', 'ItemCategoryName', 'invItemCategoryName', 'InvItemCategoryName']) || '',
    group_id: firstValue(item, ['group_id', 'groupId', 'GroupId', 'itemGroupId', 'ItemGroupId', 'invItemGroupId', 'InvItemGroupId']),
    group_name: firstValue(item, ['group_name', 'groupName', 'GroupName', 'itemGroupName', 'ItemGroupName', 'invItemGroupName', 'InvItemGroupName']) || '',
    warehouse_id: warehouseId,
    wareHouseId: warehouseId,
    warehouse_name: firstValue(item, ['warehouse_name', 'warehouseName']) || '',
    rack_id: rackId,
    invRackId: rackId,
    rack_name: firstValue(item, ['rack_name', 'rackName', 'RackName']) || '',
    unit_name: firstValue(item, ['unit_name', 'unitName', 'UnitName']) || '',
    invUnitId,
    quantity: toNumber(item.quantity, 1),
    open_qty: toNumber(openQty || item.quantity, 0),
    openQty: toNumber(openQty || item.quantity, 0),
    unit_price: toNumber(firstValue(item, ['unit_price', 'unitPrice', 'rate', 'Rate']), 0),
    brand_origin: firstValue(item, ['brand_origin', 'brandOrigin', 'brand']) || '',
    brand: firstValue(item, ['brand', 'Brand']),
    origin: firstValue(item, ['origin', 'Origin']),
    specification: firstValue(item, ['specification', 'Specification']),
    item_remarks: firstValue(item, ['item_remarks', 'remarks', 'Remarks']) || '',
    department_id: departmentId,
    hrmCompanyDepartmentId: departmentId,
    departmentId: departmentId,
    department_name: firstValue(item, ['department_name', 'departmentName', 'DepartmentName']) || '',
    referenceTypeId: getItemReferenceTypeId(item),
    referenceId: firstValue(item, ['referenceId', 'ReferenceId']),
    referenceNo: firstValue(item, ['referenceNo', 'ReferenceNo', 'referenceRefNo', 'poNo', 'PoNo', 'prNo', 'PrNo', 'refNo', 'RefNo']) || '',
    referenceDetailId: firstValue(item, ['referenceDetailId', 'ReferenceDetailId']),
    invPurchaseRequisitionId: prId,
    prcPurchaseOrderId: poId,
    poQty: firstValue(item, ['poQty', 'PoQty']),
    alreadyMRRQty: firstValue(item, ['alreadyMRRQty', 'AlreadyMRRQty']),
    expiredDate: firstValue(item, ['expiredDate', 'ExpiredDate', 'expiryDate']),
    batchId: firstValue(item, ['batchId', 'BatchId']),
    currencyId: firstValue(item, ['currencyId', 'CurrencyId']),
    currencyRate: toNumber(firstValue(item, ['currencyRate', 'CurrencyRate']), 1),
    baseQuantity: firstValue(item, ['baseQuantity', 'BaseQuantity']),
    baseUnitId: firstValue(item, ['baseUnitId', 'BaseUnitId']),
    isApproved: !!(item.isApproved ?? item.IsApproved),
    isRejected: !!(item.isRejected ?? item.IsRejected)
  }
}

const buildItemRow = () => {
  validateItemQuantity()
  const companyDepartmentId = resolveCompanyDepartmentId(itemForm.hrmCompanyDepartmentId || itemForm.department_id)
  const warehouse = warehouseStore.warehouses.find(w => String(w.id) === String(itemForm.warehouse_id))
  const rack = rackStore.racks.find(r => String(r.id) === String(itemForm.rack_id))
  const department = departmentOptions.value.find(d => String(d.id) === String(companyDepartmentId))
  const category = categoryStore.categories.find(c => String(c.id) === String(itemForm.category_id))
  const group = groupStore.groups.find(g => String(g.id) === String(itemForm.group_id))
  const quantity = toNumber(itemForm.quantity, 1)
  const unitPrice = toNumber(itemForm.proposed_rate || itemForm.unit_price)

  return {
    id: itemForm.id,
    invMrrid: itemForm.invMrrid,
    supplierId: itemForm.supplierId,
    supplierName: itemForm.supplierName,
    poId: itemForm.poId,
    poDetailId: itemForm.poDetailId,
    purchaseOrderId: itemForm.purchaseOrderId,
    purchaseOrderDetailId: itemForm.purchaseOrderDetailId,
    poQty: itemForm.poQty,
    alreadyMRRQty: itemForm.alreadyMRRQty,
    item_id: itemForm.item_id,
    invItemId: itemForm.item_id,
    item_name: itemForm.item_name,
    code: itemForm.code,
    category_id: itemForm.category_id,
    category_name: category?.name || itemForm.category_name || '',
    group_id: itemForm.group_id,
    group_name: group?.name || itemForm.group_name || '',
    warehouse_id: itemForm.warehouse_id,
    wareHouseId: itemForm.warehouse_id,
    warehouse_name: warehouse?.name || itemForm.warehouse_name || '',
    rack_id: itemForm.rack_id,
    invRackId: itemForm.rack_id,
    rack_name: rack?.name || itemForm.rack_name || '',
    unit_name: itemForm.unit_name,
    invUnitId: itemForm.invUnitId,
    quantity,
    open_qty: toNumber(itemForm.open_qty),
    openQty: toNumber(itemForm.open_qty),
    unit_price: unitPrice,
    amount: quantity * unitPrice,
    brand_origin: itemForm.brand_origin,
    brand: itemForm.brand,
    origin: itemForm.origin,
    specification: itemForm.specification,
    item_remarks: itemForm.item_remarks,
    last_pur_price: itemForm.last_pur_price,
    proposed_rate: itemForm.proposed_rate,
    current_stock: itemForm.current_stock,
    department_id: companyDepartmentId,
    departmentId: companyDepartmentId,
    department_name: department?.name || itemForm.department_name || '',
    referenceTypeId: itemForm.referenceTypeId,
    referenceId: itemForm.referenceId,
    referenceNo: itemForm.referenceNo,
    referenceDetailId: itemForm.referenceDetailId,
    hrmCompanyDepartmentId: companyDepartmentId,
    invPurchaseRequisitionId: itemForm.invPurchaseRequisitionId,
    prcPurchaseOrderId: itemForm.prcPurchaseOrderId,
    expiredDate: itemForm.expiredDate,
    batchId: itemForm.batchId,
    currencyId: itemForm.currencyId,
    currencyRate: itemForm.currencyRate,
    baseQuantity: itemForm.baseQuantity,
    baseUnitId: itemForm.baseUnitId,
    isApproved: !!itemForm.isApproved,
    isRejected: !!itemForm.isRejected
  }
}

const addItem = () => {
  if (hasRejectedDetailItems() && !isItemEditMode.value) {
    ElMessage.warning('Rejected detail থাকলে নতুন item add করা যাবে না; rejected item edit করুন.')
    return
  }
  if (!itemForm.item_id) {
    ElMessage.warning('Please select an item')
    return
  }
  if (!resolveCompanyDepartmentId(itemForm.hrmCompanyDepartmentId || itemForm.department_id)) {
    ElMessage.warning('Please select a department')
    return
  }
  if (!itemForm.warehouse_id) {
    ElMessage.warning('Please select a warehouse')
    return
  }
  validateItemQuantity()
  if (!itemForm.quantity || toNumber(itemForm.quantity) <= 0) {
    ElMessage.warning('Please enter valid quantity')
    return
  }

  const row = buildItemRow()
  if (isItemEditMode.value) {
    form.items.splice(selectedItemIndex.value, 1, row)
    ElMessage.success('Item updated')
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
  if (selectedItemIndex.value === idx) resetItemForm()
  else if (selectedItemIndex.value !== null && selectedItemIndex.value > idx) selectedItemIndex.value -= 1
}

const handleRowClick = async (item, idx) => {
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

  selectedItemIndex.value = idx
  showItemEditBox.value = true
  const companyDepartmentId = resolveCompanyDepartmentId(item.hrmCompanyDepartmentId || item.department_id || item.departmentId)
  
  if (item.item_id && (!item.code || !item.category_name || !item.group_name)) {
    try {
      const res = await api.get(`inv-items/${item.item_id}`)
      const fetchedItem = res.data?.data || res.data?.Data || res.data || {}
      item.code = fetchedItem.code || fetchedItem.Code || fetchedItem.custom_code || fetchedItem.customCode || item.code || ''
      item.category_name = fetchedItem.category_name || fetchedItem.categoryName || fetchedItem.CategoryName || fetchedItem.category?.name || item.category_name || ''
      item.group_name = fetchedItem.group_name || fetchedItem.groupName || fetchedItem.GroupName || fetchedItem.group?.name || item.group_name || ''
      item.category_id = fetchedItem.invItemCategoryId || fetchedItem.categoryId || fetchedItem.CategoryId || item.category_id
      item.group_id = fetchedItem.invItemGroupId || fetchedItem.groupId || fetchedItem.GroupId || item.group_id
    } catch (e) {
      console.error('Failed to fetch item details', e)
    }
  }

  if (item.item_id && !itemStore.items.some(i => String(i.id) === String(item.item_id))) {
    itemStore.items.push({
      id: item.item_id,
      name: item.item_name,
      code: item.code,
      unit_name: item.unit_name,
      category_id: item.category_id,
      group_id: item.group_id
    })
  }
  let currentStock = item.current_stock || 0
  if (item.item_id) {
    try {
      const stockRes = await api.get(`item-lookup/${item.item_id}`)
      const stockData = stockRes.data?.data || stockRes.data?.Data || stockRes.data || {}
      if (stockData && (stockData.currentStock !== undefined || stockData.CurrentStock !== undefined)) {
        currentStock = stockData.currentStock || stockData.CurrentStock || 0
      }
    } catch (e) {
      console.error('Failed to fetch current stock for item', e)
    }
  }

  Object.assign(itemForm, {
    id: item.id || 0,
    invMrrid: item.invMrrid || 0,
    supplierId: item.supplierId || null,
    supplierName: item.supplierName || '',
    poId: item.poId || item.prcPurchaseOrderId || null,
    poDetailId: item.poDetailId || item.referenceDetailId || null,
    purchaseOrderId: item.purchaseOrderId || item.poId || item.prcPurchaseOrderId || null,
    purchaseOrderDetailId: item.purchaseOrderDetailId || item.poDetailId || item.referenceDetailId || null,
    poQty: item.poQty || 0,
    alreadyMRRQty: item.alreadyMRRQty || 0,
    item_id: item.item_id,
    item_name: item.item_name,
    code: item.code,
    category_id: item.category_id,
    category_name: item.category_name || '',
    group_id: item.group_id,
    group_name: item.group_name || '',
    warehouse_id: item.warehouse_id,
    warehouse_name: item.warehouse_name || '',
    rack_id: item.rack_id,
    rack_name: item.rack_name || '',
    unit_name: item.unit_name,
    invUnitId: item.invUnitId,
    quantity: toNumber(item.quantity, 1),
    open_qty: toNumber(item.open_qty),
    unit_price: toNumber(item.unit_price),
    brand_origin: item.brand_origin || '',
    brand: item.brand || '',
    origin: item.origin || '',
    specification: item.specification || '',
    current_stock: currentStock,
    department_id: companyDepartmentId,
    hrmCompanyDepartmentId: companyDepartmentId,
    department_name: item.department_name || '',
    referenceTypeId: getItemReferenceTypeId(item),
    referenceId: item.referenceId || null,
    referenceNo: item.referenceNo || '',
    referenceDetailId: item.referenceDetailId || null,
    invPurchaseRequisitionId: item.invPurchaseRequisitionId || null,
    prcPurchaseOrderId: item.prcPurchaseOrderId || null,
    expiredDate: item.expiredDate || null,
    batchId: item.batchId || null,
    currencyId: item.currencyId || null,
    currencyRate: item.currencyRate || 1,
    baseQuantity: item.baseQuantity || null,
    baseUnitId: item.baseUnitId || null,
    isApproved: !!item.isApproved,
    isRejected: !!item.isRejected
  })

  // Rule 22: Reset rejection flags
  if (itemForm.isRejected) {
    markRejectedItemEdited(itemForm)
    itemForm.isApproved = false
    itemForm.isRejected = false
  }
}

const resetItemForm = () => {
  selectedItemIndex.value = null
  showItemEditBox.value = false
  Object.assign(itemForm, {
    id: 0, invMrrid: 0, supplierId: null, supplierName: '', poId: null, poDetailId: null, purchaseOrderId: null, purchaseOrderDetailId: null,
    poQty: 0, alreadyMRRQty: 0, item_id: null, item_name: '', code: '', category_id: null, category_name: '', group_id: null, group_name: '',
    warehouse_id: null, warehouse_name: '', rack_id: null, rack_name: '', unit_name: '', invUnitId: null, quantity: 1, open_qty: 0, unit_price: 0,
    brand_origin: '', brand: '', origin: '', specification: '', item_remarks: '', last_pur_price: 0, proposed_rate: 0,
    current_stock: 0, department_id: null, hrmCompanyDepartmentId: null, department_name: '', referenceTypeId: null, referenceId: null, referenceNo: '', referenceDetailId: null,
    invPurchaseRequisitionId: null, prcPurchaseOrderId: null, expiredDate: null, batchId: null, currencyId: null, currencyRate: 1,
    baseQuantity: null, baseUnitId: null,
    isApproved: false, isRejected: false, wasRejected: false, approvalResetRequired: false
  })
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

const onRefTypeChange = (val) => {
  if (val === 'Purchase Requisition') {
    isPRModalOpen.value = true
  } else if (val === 'Purchase Order') {
    isPOModalOpen.value = true
  }
}

const getReferenceDetailId = (item = {}) => firstValue(item, ['referenceDetailId', 'ReferenceDetailId', 'poDetailId', 'purchaseOrderDetailId', 'prcPurchaseOrderDetailId', 'id', 'Id', 'prDetailId'])
const getOpenQty = (item = {}) => toNumber(firstValue(item, ['pendingQty', 'PendingQty', 'pending_qty', 'openQty', 'OpenQty', 'balanceQty', 'BalanceQty', 'quantity', 'Quantity']), 0)
const isPoReference = (item = {}) => getItemReferenceTypeId(item) === REFERENCE_TYPE_IDS.PO
const getPOReferenceId = (item = {}) => {
  const explicitPOId = firstValue(item, ['poId', 'PoId', 'purchaseOrderId', 'PurchaseOrderId', 'prcPurchaseOrderId', 'PrcPurchaseOrderId', 'invPurchaseOrderId'])
  if (explicitPOId) return explicitPOId
  return isPoReference(item) ? firstValue(item, ['referenceId', 'ReferenceId']) : null
}
const getPOReferenceDetailId = (item = {}) => {
  const explicitPODetailId = firstValue(item, ['poDetailId', 'PoDetailId', 'purchaseOrderDetailId', 'PurchaseOrderDetailId', 'prcPurchaseOrderDetailId'])
  if (explicitPODetailId) return explicitPODetailId
  return isPoReference(item) ? firstValue(item, ['referenceDetailId', 'ReferenceDetailId']) : null
}
const getPRReferenceId = (item = {}) => firstValue(item, ['referenceId', 'ReferenceId', 'prId', 'PrId', 'invPurchaseRequisitionId', 'purchaseRequisitionId'])
const getPOId = (item = {}) => firstValue(item, ['poId', 'PoId', 'purchaseOrderId', 'PurchaseOrderId', 'prcPurchaseOrderId', 'PrcPurchaseOrderId', 'invPurchaseOrderId', 'referenceId', 'ReferenceId'])
const getPRId = (item = {}) => firstValue(item, ['prId', 'PrId', 'invPurchaseRequisitionId', 'InvPurchaseRequisitionId', 'purchaseRequisitionId'])

const upsertReferenceItem = (item, referenceTypeId, referenceIdResolver) => {
  const referenceDetailId = getReferenceDetailId(item)
  if (referenceDetailId && form.items.some(row => String(row.referenceDetailId) === String(referenceDetailId))) return false

  const warehouseId = firstValue(item, ['warehouseId', 'WarehouseId', 'locationId', 'LocationId', 'warehouse_id', 'invWarehouseId'])
  const rackId = firstValue(item, ['rackId', 'RackId', 'rack_id', 'invRackId'])
  const departmentId = resolveCompanyDepartmentId(firstValue(item, ['departmentId', 'DepartmentId', 'department_id']))
  const invItemId = firstValue(item, ['invItemId', 'InvItemId', 'itemId', 'ItemId', 'item_id'])
  const invUnitId = firstValue(item, ['invUnitId', 'InvUnitId', 'unitId', 'UnitId', 'unit_id'])
  const openQty = getOpenQty(item)
  const rate = toNumber(firstValue(item, ['rate', 'Rate', 'unitPrice', 'UnitPrice', 'unit_price', 'proposedRate']), 0)
  const poId = getPOId(item)
  const prId = getPRId(item)
  const warehouse = warehouseStore.warehouses.find(w => String(w.id) === String(warehouseId))
  const rack = rackStore.racks.find(r => String(r.id) === String(rackId))
  const department = departmentOptions.value.find(d => String(d.id) === String(departmentId))

  form.items.push({
    item_id: invItemId,
    invItemId,
    item_name: firstValue(item, ['itemName', 'ItemName', 'item_name', 'invItemName', 'InvItemName', 'name', 'Name', 'description', 'Description']) || '',
    code: firstValue(item, ['code', 'Code', 'itemCode', 'ItemCode', 'item_code', 'Item_Code', 'ItemCodeNo', 'itemCodeNo', 'invItemCode', 'InvItemCode', 'inv_item_code', 'Inv_Item_Code']) || '',
    category_id: firstValue(item, ['category_id', 'categoryId', 'CategoryId', 'itemCategoryId', 'ItemCategoryId', 'invItemCategoryId', 'InvItemCategoryId']),
    category_name: firstValue(item, ['category_name', 'categoryName', 'CategoryName', 'itemCategoryName', 'ItemCategoryName', 'invItemCategoryName', 'InvItemCategoryName']) || '',
    group_id: firstValue(item, ['group_id', 'groupId', 'GroupId', 'itemGroupId', 'ItemGroupId', 'invItemGroupId', 'InvItemGroupId']),
    group_name: firstValue(item, ['group_name', 'groupName', 'GroupName', 'itemGroupName', 'ItemGroupName', 'invItemGroupName', 'InvItemGroupName']) || '',
    quantity: openQty > 0 ? openQty : 1,
    open_qty: openQty,
    unit_price: rate,
    amount: (openQty > 0 ? openQty : 1) * rate,
    unit_name: firstValue(item, ['unitName', 'UnitName', 'unit_name']) || '',
    invUnitId,
    brand_origin: firstValue(item, ['brandOrigin', 'BrandOrigin', 'brand']) || '',
    item_remarks: firstValue(item, ['remarks', 'Remarks']) || '',
    referenceTypeId: referenceTypeId === REFERENCE_TYPE_IDS.PO ? REFERENCE_TYPE_IDS.PO : REFERENCE_TYPE_IDS.PR,
    referenceId: referenceTypeId === REFERENCE_TYPE_IDS.PO ? poId : referenceIdResolver(item),
    referenceNo: firstValue(item, ['referenceNo', 'ReferenceNo', 'referenceRefNo', 'refNo', 'RefNo', 'poNo', 'PoNo', 'prNo', 'PrNo']) || '',
    referenceDetailId,
    prcPurchaseOrderId: poId,
    invPurchaseRequisitionId: prId,
    warehouse_id: warehouseId,
    wareHouseId: warehouseId,
    warehouse_name: firstValue(item, ['warehouseName', 'WarehouseName']) || warehouse?.name || '',
    rack_id: rackId,
    invRackId: rackId,
    rack_name: firstValue(item, ['rackName', 'RackName']) || rack?.name || '',
    department_id: departmentId,
    departmentId: departmentId,
    hrmCompanyDepartmentId: departmentId,
    department_name: firstValue(item, ['departmentName', 'DepartmentName']) || department?.name || '',
    last_pur_price: rate,
    proposed_rate: rate,
    current_stock: firstValue(item, ['currentStock', 'CurrentStock']) || 0,
    expiredDate: firstValue(item, ['expiredDate', 'ExpiredDate', 'expiryDate']),
    batchId: firstValue(item, ['batchId', 'BatchId']),
    currencyId: firstValue(item, ['currencyId', 'CurrencyId']),
    currencyRate: toNumber(firstValue(item, ['currencyRate', 'CurrencyRate']), 1),
    baseQuantity: firstValue(item, ['baseQuantity', 'BaseQuantity']),
    baseUnitId: firstValue(item, ['baseUnitId', 'BaseUnitId']),
    isApproved: false,
    isRejected: false,
    wasRejected: false,
    approvalResetRequired: false
  })
  return true
}

const handlePRSelected = (items) => {
  if (!validateReferenceSelection(items, REFERENCE_TYPE_IDS.PR)) return
  const added = items.reduce((count, item) => count + (upsertReferenceItem(item, 1, getPRReferenceId) ? 1 : 0), 0)
  syncSupplierFromItems(items)
  ElMessage.success(`Integrated ${added} items from PR`)
}

const extractApiData = (res) => res?.data?.data || res?.data?.Data || res?.data || []

const getSelectedPOIds = (items = []) => {
  const ids = items
    .map(item => {
      const explicitPOId = firstValue(item, ['poId', 'PoId', 'prcPurchaseOrderId', 'PrcPurchaseOrderId', 'purchaseOrderId', 'PurchaseOrderId'])
      if (explicitPOId) return explicitPOId
      const hasDetailIdentity = firstValue(item, ['poDetailId', 'PoDetailId', 'purchaseOrderDetailId', 'PurchaseOrderDetailId', 'referenceDetailId', 'ReferenceDetailId'])
      return hasDetailIdentity ? null : firstValue(item, ['id', 'Id'])
    })
    .filter(Boolean)

  return [...new Set(ids.map(id => String(id)))]
}

const normalizeApprovedPOItem = (item = {}) => {
  const poId = firstValue(item, ['poId', 'PoId', 'prcPurchaseOrderId', 'PrcPurchaseOrderId'])
  const poDetailId = firstValue(item, ['id', 'Id', 'poDetailId', 'PoDetailId', 'purchaseOrderDetailId', 'PurchaseOrderDetailId'])
  const itemId = firstValue(item, ['itemId', 'ItemId', 'invItemId', 'InvItemId'])
  const unitId = firstValue(item, ['unitId', 'UnitId', 'invUnitId', 'InvUnitId'])
  const categoryId = firstValue(item, ['categoryId', 'CategoryId', 'invCategoryId', 'InvCategoryId'])
  const groupId = firstValue(item, ['groupId', 'GroupId', 'invGroupId', 'InvGroupId'])
  const warehouseId = firstValue(item, ['warehouseId', 'WarehouseId', 'wareHouseId', 'WareHouseId'])
  const rackId = firstValue(item, ['rackId', 'RackId', 'invRackId', 'InvRackId'])
  const supplierId = firstValue(item, ['supplierId', 'SupplierId'])
  const poQty = toNumber(firstValue(item, ['poQty', 'PoQty']), 0)
  const openQty = toNumber(firstValue(item, ['pendingQty', 'PendingQty', 'openQty', 'OpenQty']), 0)
  const quantity = openQty > 0 ? openQty : poQty
  const rate = toNumber(firstValue(item, ['rate', 'Rate', 'unitPrice', 'UnitPrice']), 0)
  const departmentId = resolveCompanyDepartmentId(firstValue(item, ['departmentId', 'DepartmentId', 'department_id']))
  const brand = firstValue(item, ['brand', 'Brand'])
  const origin = firstValue(item, ['origin', 'Origin'])
  const brandOrigin = [brand, origin].filter(Boolean).join(' / ')

  return {
    id: 0,
    invMrrid: numberOrZero(form.id || route.params.id),
    poId,
    poNo: firstValue(item, ['poNo', 'PoNo']),
    poDate: firstValue(item, ['poDate', 'PoDate']),
    supplierId,
    supplierName: firstValue(item, ['supplierName', 'SupplierName']),
    poDetailId,
    purchaseOrderId: poId,
    purchaseOrderDetailId: poDetailId,
    item_id: itemId,
    invItemId: itemId,
    item_name: firstValue(item, ['itemName', 'ItemName', 'item_name', 'invItemName', 'InvItemName', 'name', 'Name', 'description', 'Description']) || '',
    code: firstValue(item, ['code', 'Code', 'itemCode', 'ItemCode', 'item_code', 'Item_Code', 'ItemCodeNo', 'itemCodeNo', 'invItemCode', 'InvItemCode', 'inv_item_code', 'Inv_Item_Code']) || '',
    category_id: categoryId || firstValue(item, ['category_id', 'categoryId', 'CategoryId', 'itemCategoryId', 'ItemCategoryId', 'invItemCategoryId', 'InvItemCategoryId']),
    category_name: firstValue(item, ['category_name', 'categoryName', 'CategoryName', 'itemCategoryName', 'ItemCategoryName', 'invItemCategoryName', 'InvItemCategoryName']) || '',
    group_id: groupId || firstValue(item, ['group_id', 'groupId', 'GroupId', 'itemGroupId', 'ItemGroupId', 'invItemGroupId', 'InvItemGroupId']),
    group_name: firstValue(item, ['group_name', 'groupName', 'GroupName', 'itemGroupName', 'ItemGroupName', 'invItemGroupName', 'InvItemGroupName']) || '',
    warehouse_id: warehouseId,
    wareHouseId: warehouseId,
    warehouse_name: firstValue(item, ['warehouseName', 'WarehouseName']) || '',
    rack_id: rackId,
    invRackId: rackId,
    rack_name: firstValue(item, ['rackName', 'RackName']) || '',
    unit_name: firstValue(item, ['unitName', 'UnitName']) || '',
    invUnitId: unitId,
    unitId,
    quantity,
    poQty,
    alreadyMRRQty: toNumber(firstValue(item, ['alreadyMRRQty', 'AlreadyMRRQty']), 0),
    open_qty: openQty,
    openQty,
    unit_price: rate,
    rate,
    amount: toNumber(firstValue(item, ['amount', 'Amount']), quantity * rate),
    brand_origin: brandOrigin || '',
    brand,
    origin,
    specification: firstValue(item, ['specification', 'Specification']) || '',
    item_remarks: firstValue(item, ['remarks', 'Remarks']) || '',
    remarks: firstValue(item, ['remarks', 'Remarks']) || '',
    department_id: departmentId,
    departmentId: departmentId,
    hrmCompanyDepartmentId: departmentId,
    department_name: firstValue(item, ['departmentName', 'DepartmentName']) || '',
    referenceTypeId: 2,
    referenceId: poId,
    referenceNo: firstValue(item, ['poNo', 'PoNo', 'prNo', 'PrNo', 'referenceNo', 'ReferenceNo', 'referenceRefNo', 'refNo', 'RefNo']),
    referenceDetailId: poDetailId,
    invPurchaseRequisitionId: firstValue(item, ['invPurchaseRequisitionId', 'InvPurchaseRequisitionId', 'prId', 'PrId']),
    prcPurchaseOrderId: poId,
    currency: 'BDT',
    currencyId: firstValue(item, ['currencyId', 'CurrencyId']),
    currencyRate: toNumber(firstValue(item, ['currencyRate', 'CurrencyRate']), 1),
    baseQuantity: firstValue(item, ['baseQuantity', 'BaseQuantity']) || quantity,
    baseUnitId: firstValue(item, ['baseUnitId', 'BaseUnitId']) || unitId,
    batchId: firstValue(item, ['batchId', 'BatchId']),
    last_pur_price: rate,
    proposed_rate: rate,
    current_stock: firstValue(item, ['currentStock', 'CurrentStock']) || 0,
    isApproved: false,
    isRejected: false,
    wasRejected: false,
    approvalResetRequired: false
  }
}

const upsertApprovedPOItems = (items = []) => {
  let added = 0
  items.forEach(rawItem => {
    const row = normalizeApprovedPOItem(rawItem)
    if (!row.referenceDetailId || form.items.some(item => String(item.referenceDetailId) === String(row.referenceDetailId))) return
    form.items.push(row)
    added += 1
  })
  return added
}

const handlePOSelected = async (items = []) => {
  if (!validateReferenceSelection(items, REFERENCE_TYPE_IDS.PO)) return
  const poIds = getSelectedPOIds(items)
  if (!poIds.length) {
    ElMessage.warning('Please select at least one PO')
    return
  }

  poItemsLoading.value = true
  try {
    const res = await api.get('inv-mrrs/approved-po-items', {
      params: { PoIds: poIds.join(',') }
    })
    const data = extractApiData(res)
    const records = Array.isArray(data) ? data : []
    if (!validateReferenceSelection(records, REFERENCE_TYPE_IDS.PO)) return
    const added = upsertApprovedPOItems(records)
    syncSupplierFromItems(records)
    ElMessage.success(`Integrated ${added} items from PO`)
  } catch (error) {
    showApiError(error, 'Failed to load approved PO items')
  } finally {
    poItemsLoading.value = false
  }
}

// Watch for modal close to unselect Ref Type
watch(isPRModalOpen, (newVal) => {
  if (!newVal) form.ref_type = null
})
watch(isPOModalOpen, (newVal) => {
  if (!newVal) form.ref_type = null
})

const pdfLoading = ref(false)

const handlePrint = async (id) => {
  if (!id) return
  try {
    pdfLoading.value = true
    const blob = await store.downloadMRRPdf(id)
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
    ElMessage.success('PDF opened successfully!')
  } catch (error) {
    ElMessage.error('Failed to open PDF')
  } finally {
    pdfLoading.value = false
  }
}

const handleSave = async () => {
  if (!form.items.length) {
    ElMessage.warning('Please add at least one item')
    return
  }

  if (!validateCurrentReferenceState()) return

  const challanNoIsRequired = Boolean(rules?.challanNo || rules?.challan_no)
  if (challanNoIsRequired && !stringOrEmpty(getFormValue(['challanNo', 'challan_no'])).trim()) {
    ElMessage.warning('Challan No is required')
    return
  }

  if (!getFormValue(['receivedDate', 'date'])) {
    ElMessage.warning('MRR Date is required')
    return
  }

  const mrrNo = await ensureMrrNo()
  if (!mrrNo) {
    ElMessage.warning('MRR No is required')
    return
  }
  const invalidDetail = form.items.find(item => {
    const invItemId = numberOrZero(getRowValue(item, ['invItemId', 'itemId', 'item_id']))
    const invUnitId = numberOrZero(getRowValue(item, ['invUnitId', 'unitId', 'unit_id']))
    const wareHouseId = numberOrZero(getRowValue(item, ['wareHouseId', 'warehouseId', 'warehouse_id']))
    const quantity = numberOrZero(item.quantity)
    const departmentId = numberOrZero(resolveCompanyDepartmentId(getRowValue(item, ['hrmCompanyDepartmentId', 'departmentId', 'department_id'])))
    return !invItemId || !invUnitId || !wareHouseId || quantity <= 0 || !departmentId
  })

  if (invalidDetail) {
    ElMessage.warning('Each item must have Item, Unit, Ware House, Quantity > 0 and Department')
    return
  }

  const overQtyItem = form.items.find(item => toNumber(item.open_qty) > 0 && toNumber(item.quantity) > toNumber(item.open_qty))
  if (overQtyItem) {
    ElMessage.warning(`${overQtyItem.item_name || 'MRR'} quantity cannot exceed PO open qty`)
    return
  }

  const result = await Swal.fire({
    title: 'Are you sure?',
    text: isEdit.value ? 'Are you sure you want to update this Material Receive data?' : 'Are you sure you want to save this Material Receive data?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes',
    cancelButtonText: 'No',
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33',
  })

  if (!result.isConfirmed) return

  try {
    await formRef.value.validate()
    await store.saveMRR(buildPayload(), isEdit.value ? route.params.id : null)
    if (isEdit.value) await resetEditedRejectedItems('MR', route.params.id || form.id, form.items)
    Swal.fire({
      title: 'Success',
      text: isEdit.value ? 'Material Received updated successfully' : 'Material Received saved successfully',
      icon: 'success',
      timer: 2000,
      showConfirmButton: false
    })
    router.push('/material-received-lists')
  } catch (err) {
    console.error('Validation or Save failed', err)
    showApiError(err, 'Failed to save Material Received')
  }
}

const toApiDetail = (item = {}) => {
  const currentMrrId = isEdit.value ? numberOrZero(form.id || route.params.id) : 0
  const detailId = isEdit.value ? numberOrZero(item.id) : 0
  const invUnitId = numberOrZero(getRowValue(item, ['invUnitId', 'unitId', 'unit_id']))
  const rawWareHouseId = numberOrNull(getRowValue(item, ['wareHouseId', 'warehouseId', 'warehouse_id']))
  const wareHouseId = rawWareHouseId <= 0 ? null : rawWareHouseId
  const rawRackId = numberOrNull(getRowValue(item, ['invRackId', 'rackId', 'rack_id']))
  const invRackId = rawRackId <= 0 ? null : rawRackId
  const quantity = numberOrZero(item.quantity)

  return resetEditedRejectedApprovalFields({
    id: detailId,
    invMrrid: currentMrrId,
    invSupplierId: numberOrZero(getRowValue(item, ['invSupplierId', 'supplierId']) || getFormValue(['supplierId', 'supplier_id'])),
    invItemId: numberOrZero(getRowValue(item, ['invItemId', 'itemId', 'item_id'])),
    invUnitId,
    wareHouseId,
    invRackId,
    quantity,
    expiredDate: toIsoDate(item.expiredDate),
    rate: numberOrZero(getRowValue(item, ['rate', 'unitPrice', 'unit_price', 'proposed_rate'])),
    invPurchaseRequisitionId: numberOrZero(item.invPurchaseRequisitionId),
    prcPurchaseOrderId: numberOrZero(getRowValue(item, ['prcPurchaseOrderId', 'poId'])),
    anfCostCenterId: numberOrZero(item.anfCostCenterId || getFormValue(['anfCostCenterId', 'costCenterId', 'cost_center_id'])),
    referenceTypeId: numberOrNull(item.referenceTypeId),
    referenceId: numberOrNull(item.referenceId),
    referenceDetailId: numberOrNull(item.referenceDetailId),
    remarks: stringOrEmpty(item.item_remarks || item.remarks),
    batchId: numberOrNull(item.batchId) <= 0 ? null : numberOrNull(item.batchId),
    brandOrigin: stringOrEmpty(getRowValue(item, ['brandOrigin', 'brand_origin', 'brand', 'origin'])),
    hrmCompanyDepartmentId: resolveCompanyDepartmentId(getRowValue(item, ['hrmCompanyDepartmentId', 'departmentId', 'department_id', 'DepartmentId'])),
    currencyId: numberOrZero(item.currencyId || getFormValue(['currencyId'])),
    currencyRate: numberOrZero(item.currencyRate || 1),
    baseQuantity: numberOrZero(item.baseQuantity || quantity),
    baseUnitId: numberOrZero(item.baseUnitId || invUnitId),
    isApproved: !!item.isApproved,
    isRejected: !!item.isRejected
  }, item)
}

const buildPayload = () => {
  const mrrNo = getMrrNo()

  return {
    challanNo: stringOrEmpty(getFormValue(['challanNo', 'challan_no'])),
    mrr_no: mrrNo,
    mrrNo,
    refNo: mrrNo,
    receivedDate: toIsoDate(getFormValue(['receivedDate', 'date'])),
    receivedBy: numberOrZero(getFormValue(['supplier_id', 'supplierId', 'receivedBy', 'received_by']) || getCurrentUserId()),
    serialNo: numberOrZero(getFormValue(['serialNo', 'serial_no'])),
    gatePassNo: stringOrEmpty(getFormValue(['gatePassNo', 'gate_pass_no'])),
    remarks: stringOrEmpty(getFormValue(['remarks'])),
    attachment: stringOrEmpty(getFormValue(['attachment'])),
    useTransactionTypeId: getItemReferenceTypeId(form.items[0]) || numberOrZero(getFormValue(['useTransactionTypeId', 'use_transaction_type_id'])),
    contactPerson: stringOrEmpty(getFormValue(['contactPerson', 'contact_person'])),
    contactNo: stringOrEmpty(getFormValue(['contactNo', 'contact_no'])),
    address: stringOrEmpty(getFormValue(['address'])),
    invGateInfoId: numberOrZero(getFormValue(['invGateInfoId', 'inv_gate_info_id'])),
    mrrstatusId: 0,
    status: 0,
    approvalStatus: 'Pending',
    isApproved: 0,
    challanDate: form.has_challan_date ? toIsoDate(getFormValue(['challanDate', 'challan_date'])) : null,
    gatePassDate: form.has_gate_pass_date ? toIsoDate(getFormValue(['gatePassDate', 'gate_pass_date'])) : null,
    details: form.items.map(toApiDetail)
  }
}
</script>

<style scoped>
.mrr-form {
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

:deep(.el-input__wrapper) {
  box-shadow: none !important;
  border: 1px solid #cbd5e1 !important;
  border-radius: 0 !important;
}
:deep(.el-radio__label) {
  font-size: 10px !important;
  font-weight: 700 !important;
  text-transform: uppercase !important;
}
:deep(.el-tabs--border-card) {
  border: none !important;
  box-shadow: none !important;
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
  .mrr-form {
    max-height: 100vh;
    overflow-x: auto;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }

  .mrr-form > .flex.justify-between {
    position: sticky;
    top: 0;
    left: 0;
    width: calc(100vw - 1rem);
    min-width: 0 !important;
    z-index: 50;
  }

  .mrr-form > .bg-\[var\(--form-header-bg\)\],
  .mrr-form > fieldset,
  .mrr-form > .bg-white,
  .mrr-form > .overflow-x-auto {
    min-width: 1100px;
  }

  .mrr-form > .bg-white table,
  .mrr-form > .overflow-x-auto table {
    min-width: 1100px;
  }
}
</style>
