<template>
  <div class="mob po-form pb-10">
    <!-- Action Header (PR Style) -->
    <div class="flex justify-between items-center mb-2 bg-white p-2 rounded shadow-sm border border-gray-200">
      <div class="flex items-center gap-2">
        <el-tooltip content="Back to List" placement="top">
          <el-button circle @click="$router.push('/purchase-order-lists')" size="small" class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
        </el-tooltip>
        <div>
          <h1 class="text-xl font-bold text-gray-800 tracking-tight">Purchase Order</h1>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Aman Group Inventory System</p>
        </div>
      </div>
      <div class="flex gap-2">
        <el-tooltip content="Save Purchase Order" placement="top">
          <el-button 
            v-if="isEdit"
            v-can:edit="'purchaseOrderTSMI'"
            size="small" 
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold" 
            @click="handleSave" 
            :loading="store.submitting"
          >Update</el-button>
          <el-button 
            v-else
            v-can:add="'purchaseOrderTSMI'"
            size="small" 
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold" 
            @click="handleSave" 
            :loading="store.submitting"
          >Save</el-button>
        </el-tooltip>
        <el-tooltip content="Cancel and Go Back" placement="top">
          <el-button size="small" class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] shadow-sm" @click="$router.push('/purchase-order-lists')">Cancel</el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- PO Header Grid (PR Color bg-[#c0d5e8]) -->
    <div class="bg-[var(--form-header-bg)] p-2 rounded border border-gray-400 shadow-inner mb-2">
      <el-form :model="form" :rules="rules" ref="formRef" label-position="left" label-width="110px" size="small" class="dense-form">
        <el-row :gutter="15">
          <!-- Column 1 -->
          <el-col :span="8">
            <el-form-item label="PO Reference No:" prop="po_no">
              <el-input v-model="form.po_no" placeholder="PO-1062/25" class="compact-input" readonly />
            </el-form-item>
            <p v-if="store.errors?.po_no" class="text-xs text-red-500 mt-1"> {{ store.errors.po_no[0] }} </p>
            <el-form-item label="Supplier:">
              <el-select v-model="form.supplier_id" class="w-full" filterable placeholder="--Select--">
                <el-option v-for="s in supplierStore.suppliers" :key="s.id" :label="s.name" :value="s.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="Remarks:">
              <el-input v-model="form.remarks" type="textarea" :rows="3" placeholder="Remarks" />
            </el-form-item>
          </el-col>

          <!-- Column 2 -->
          <el-col :span="8">
            <el-form-item label="Date:">
              <el-date-picker v-model="form.date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" />
            </el-form-item>
            <el-form-item label="Delivery Date:">
              <el-date-picker v-model="form.delivery_date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" />
            </el-form-item>
            <el-form-item label="Mode Of Payment:">
              <el-select v-model="form.payment_mode" class="w-full">
                <el-option label="Cheque" value="Cheque" />
                <el-option label="Cash" value="Cash" />
              </el-select>
            </el-form-item>
            <div class="flex gap-2">
               <span class="text-[11px] font-bold text-slate-700 w-[110px]">Currency :</span>
               <el-select v-model="form.currency" class="!w-24" size="small">
                  <el-option label="BDT" value="BDT" />
                  <el-option label="USD" value="USD" />
               </el-select>
               <span class="text-[11px] font-bold text-slate-700 px-1">Rate :</span>
               <el-input v-model="form.exchange_rate" class="!w-20" size="small" />
            </div>
          </el-col>

          <!-- Column 3 -->
          <el-col :span="8">
            <el-form-item label=" Status:" prop="doc_status">
              <el-select v-model="form.doc_status" class="w-full">
                <el-option label="Open" value="Open" />
                <el-option label="Closed" value="Closed" />
              </el-select>
            </el-form-item>
            <p v-if="store.errors?.doc_status" class="text-xs text-red-500 mt-1"> {{ store.errors.doc_status[0] }} </p>
            <el-form-item label="Approval :">
              <el-input v-model="form.approval_status" readonly class="compact-input" placeholder="Pending" />
            </el-form-item>
            <el-form-item label="Purchase Type:">
              <el-radio-group v-model="form.purchase_type">
                <el-radio label="Local">Local</el-radio>
                <el-radio label="Foreign">Foreign</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="Attention Name:">
              <el-input v-model="form.attention_name" class="compact-input" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Item List Inline Input (PR fieldset Style) -->
    <fieldset class="border border-blue-400 p-2 rounded mb-2 bg-white/50">
      <legend class="px-1">
        <span class="item-list-header">
          <span class="item-list-title-box text-xs font-bold text-blue-800 uppercase bg-white border border-blue-400 rounded">Item List</span>
          <span class="reference-type-box bg-white border border-blue-400 rounded flex items-center px-1">
            <span class="legend-reference-label">Ref Type</span>
            <el-select v-model="form.ref_type" class="reference-type-select" placeholder="--Select--" size="small" @change="onRefTypeChange">
              <el-option label="--Select--" :value="null" />
              <el-option label="Purchase Requisition" value="Purchase Requisition" />
              <el-option label="Direct Order" value="Direct Order" />
            </el-select>
            <el-tooltip content="Open PR Selection" placement="top" v-if="form.ref_type === 'Purchase Requisition'">
               <el-button 
                 size="small" 
                 type="primary" 
                 circle 
                 class="!w-5 !h-5 !p-0 ml-1 shadow-sm animate-pulse" 
                 @click="isPRModalOpen = true"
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
               <el-radio-group v-model="itemForm.type" size="small">
                  <el-radio label="Item">Item</el-radio>
                  <el-radio label="Service">Service</el-radio>
               </el-radio-group>
            </div>
            <el-select 
              v-model="itemForm.item_id" 
              filterable 
              remote 
              :remote-method="fetchItems" 
              class="w-full" 
              @change="onItemChange"
              :loading="itemStore.loading"
            >
              <el-option v-for="i in itemStore.items" :key="i.id" :label="i.name" :value="i.id" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-form-item label="Category">
              <el-select v-model="itemForm.category_id" class="w-full" disabled>
                <el-option v-if="itemForm.category_id && !categoryStore.categories.some(c => String(c.id) === String(itemForm.category_id))" :label="itemForm.category_name || 'N/A'" :value="itemForm.category_id" />
                <el-option v-for="c in categoryStore.categories" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="Group">
              <el-select v-model="itemForm.group_id" class="w-full" disabled>
                <el-option v-if="itemForm.group_id && !groupStore.groups.some(g => String(g.id) === String(itemForm.group_id))" :label="itemForm.group_name || 'N/A'" :value="itemForm.group_id" />
                <el-option v-for="g in groupStore.groups" :key="g.id" :label="g.name" :value="g.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Unit">
              <el-input v-model="itemForm.unit_name" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Rate">
              <el-input v-model="itemForm.unit_price" />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Quantity">
              <el-input-number
                v-model="itemForm.quantity"
                :min="0"
                :max="itemMaxQuantity"
                controls-position="right"
                class="!w-full"
                @change="validateItemQuantity"
                @input="validateItemQuantity"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="5" class="mt-1 items-end">
          <el-col :span="4">
            <el-form-item label="Brand/Origin">
              <el-input v-model="itemForm.brand" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="Specification">
              <el-input v-model="itemForm.specification" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="Location">
              <el-select v-model="itemForm.warehouse_id" class="w-full">
                <el-option v-for="w in warehouseStore.warehouses" :key="w.id" :label="w.name" :value="w.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="Remarks">
              <el-input v-model="itemForm.item_remarks" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="&nbsp;">
              <div class="flex gap-2">
                <el-tooltip content="Add Item to Table" placement="top">
                  <el-button class="flex-1 !h-[24px] !font-black !bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 transition-all font-bold" @click="addItem">{{ isItemEditMode ? 'Update' : 'Add' }}</el-button>
                </el-tooltip>
                <el-tooltip content="Clear Entry Form" placement="top">
                  <el-button class="flex-1 !h-[24px] !font-black !bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] border-none hover:opacity-90 transition-all font-bold" @click="resetItemForm">Clear</el-button>
                </el-tooltip>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </fieldset>

    <!-- PO Item Table (PR Style) -->
    <div class="bg-white p-1 border border-gray-300 rounded shadow-sm">
      <el-tabs type="border-card" class="po-tabs">
        <el-tab-pane label="Item List">
          <div class="max-h-[340px] overflow-auto">
            <table class="min-w-full border-collapse text-[11px]">
              <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] font-bold select-none sticky top-0 z-10">
                <tr>
                  <th class="th w-[30px]"></th>
                  <th class="th w-[80px]">Code</th>
                  <th class="th">Item</th>
                  <th class="th w-[50px]">Unit</th>
                  <th class="th w-[70px] text-right">Quantity</th>
                  <th class="th w-[100px] text-right">Pending Qty</th>
                  <th class="th w-[60px]">Currency</th>
                  <th class="th w-[80px] text-right">Unit Price</th>
                  <th class="th w-[70px] text-right">Discount</th>
                  <th class="th w-[100px] text-right">Total Amount</th>
                  <th class="th w-[150px]">Location</th>
                  <th class="th w-[150px]">Remarks</th>
                  <th class="th w-[30px] text-center">X</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, idx) in form.items" :key="idx" 
                    @click="handleRowClick(item, idx)"
                    class="hover:bg-blue-50 cursor-pointer transition-colors"
                    :class="{ 'bg-blue-100/50': editingItemIndex === idx }"
                >
                  <td class="td text-center">
                    <el-icon v-if="editingItemIndex === idx"><CaretRight /></el-icon>
                    <span v-else>{{ idx + 1 }}</span>
                  </td>
                  <td class="td font-mono">{{ item.itemCode || item.code || '' }}</td>
                  <td class="td text-blue-700 font-bold bg-blue-50/30">
                    {{ item.item_name || item.itemName }}
                    <div v-if="item.referenceNo" class="text-[9px] text-orange-600 font-black tracking-widest uppercase">REF: {{ item.referenceNo }}</div>
                  </td>
                  <td class="td text-center">{{ item.unit_name || item.unitName }}</td>
                  <td class="td text-right font-bold">{{ Number(item.quantity).toFixed(2) }}</td>
                  <td class="td text-right">{{ Number(item.pending_qty || 0).toFixed(2) }}</td>
                  <td class="td text-center">{{ form.currency }}</td>
                  <td class="td text-right text-blue-600 font-bold italic tracking-tighter">{{ Number(item.unit_price ?? item.rate ?? 0).toFixed(3) }}</td>
                  <td class="td text-right">0.00</td>
                  <td class="td text-right font-black text-emerald-700">{{ Number(item.netAmount ?? ((item.quantity) * (item.unit_price ?? item.rate ?? 0))).toFixed(2) }}</td>
                  
                  <!-- Click to Edit Location -->
                  <td class="td" @click.stop>
                    <el-popover placement="top" :width="200" trigger="click">
                      <template #reference>
                        <div class="cursor-pointer hover:text-blue-600 underline decoration-dotted flex items-center justify-between">
                          <span>{{ item.location_name || item.locationName || 'Select...' }}</span>
                          <el-icon class="ml-1"><Edit /></el-icon>
                        </div>
                      </template>
                      <el-select v-model="item.warehouse_id" size="small" placeholder="Select Location" @change="(val) => updateRowLocation(item, val)">
                        <el-option v-for="w in warehouseStore.warehouses" :key="w.id" :label="w.name" :value="w.id" />
                      </el-select>
                    </el-popover>
                  </td>

                  <!-- Click to Edit Remarks -->
                  <td class="td" @click.stop>
                    <el-popover placement="top" :width="250" trigger="click">
                      <template #reference>
                        <div class="cursor-pointer hover:text-blue-600 underline decoration-dotted truncate max-w-[140px] flex items-center justify-between">
                          <span>{{ item.item_remarks || item.remarks || 'No remarks' }}</span>
                          <el-icon class="ml-1"><Edit /></el-icon>
                        </div>
                      </template>
                      <el-input v-model="item.item_remarks" type="textarea" :rows="2" size="small" placeholder="Enter remarks" />
                    </el-popover>
                  </td>

                  <td class="td text-center p-0" @click.stop>
                    <el-tooltip content="Remove Item" placement="top">
                      <button @click="removeItem(idx)" class="bg-[var(--delete-btn-bg)] text-[var(--delete-btn-color)] hover:opacity-90 px-2 rounded font-bold transition-all shadow-sm">X</button>
                    </el-tooltip>
                  </td>
                </tr>
                <tr v-if="!form.items.length">
                  <td colspan="13" class="td text-center py-20 text-gray-400 italic font-black uppercase tracking-widest bg-gray-50/50">No items added to this order.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </el-tab-pane>
        <el-tab-pane label="Attachment">Attachment content here</el-tab-pane>
      </el-tabs>
    </div>


    <!-- Footer & Bottom Actions -->
    <div class="bg-[var(--form-header-bg)] p-2 rounded border border-gray-400 mt-2 shadow-inner">
       <div class="grid grid-cols-12 gap-2">
          <div class="col-span-8">
             <div class="flex items-center mb-2">
                <span class="text-[11px] font-bold text-slate-700 w-24">Subject :</span>
                <el-input v-model="form.subject" placeholder="Purchase Order for Supply" class="flex-1" />
             </div>
             <div>
                <span class="text-[11px] font-bold text-slate-700 block mb-1">Terms and Condition:</span>
                <div class="flex gap-2">
                   <el-tooltip content="Fetch Preset Terms" placement="top">
                      <el-button size="small" class="!text-[10px] !h-10 !px-2 bg-white !border-slate-300 hover:!border-[var(--primary-btn-bg)] hover:!text-[var(--primary-btn-bg)] transition-colors" @click="openTCModal">Select New TC</el-button>
                   </el-tooltip>
                   <el-input v-model="form.terms_condition" type="textarea" :rows="4" class="flex-1 shadow-sm" />
                </div>
             </div>
          </div>
          <div class="col-span-4 space-y-1">
             <div class="calc-row">
                <span>Total Before Discount :</span>
                <el-input v-model="grossTotalDisplay" readonly class="!w-40" />
             </div>
             <div class="calc-row">
                <div class="flex gap-1 items-center">
                   <span>Discount :</span>
                   <el-input v-model="form.discount_percent" class="!w-16" size="small" @input="handleDiscountPercentInput" />
                   <span>%</span>
                </div>
                <el-input v-model="form.discount_amount" class="!w-40" @input="handleDiscountAmountInput" />
             </div>
             <div class="calc-row">
                <span>VAT:</span>
                <el-input v-model="form.vat_amount" class="!w-40" @input="handleSummaryInput" />
             </div>
             <div class="calc-row">
                <span>Delivery Charge:</span>
                <el-input v-model="form.delivery_charge" class="!w-40" @input="handleSummaryInput" />
             </div>
             <div class="calc-row border-t border-slate-400 pt-1">
                <span class="font-bold">Net Amount:</span>
                <el-input v-model="netAmount" readonly class="!w-40 font-bold" />
             </div>
          </div>
       </div>

       <!-- Action Footer -->
       <div class="mt-2 flex flex-wrap gap-2 pt-2 border-t border-slate-400">
          <div class="ml-auto flex items-center gap-2">
             <span class="text-[11px] font-bold text-slate-800">Total Record: {{ form.items.length }}</span>
          </div>
       </div>
    </div>

    <!-- TC Selection Modal -->
    <el-dialog title="Select Terms & Condition" v-model="isTCModalOpen" width="800px">
      <div class="max-h-[500px] overflow-auto border rounded shadow-sm">
        <table class="min-w-full border-collapse text-xs">
          <thead class="bg-gray-100 sticky top-0 font-bold">
            <tr>
              <th class="th w-[50px] text-center">SL</th>
              <th class="th w-[150px]">Subject</th>
              <th class="th">Terms Condition</th>
              <th class="th w-[100px] text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, index) in tcList" :key="row.id" class="hover:bg-blue-50 border-b">
              <td class="td text-center">{{ index + 1 }}</td>
              <td class="td">{{ row.subject }}</td>
              <td class="td">
                <div class="line-clamp-3 text-[11px]" v-html="row.tcdescription || row.terms_condition"></div>
              </td>
              <td class="td text-center">
                <el-button size="small" type="primary" plain @click="applyTC(row)">Apply</el-button>
              </td>
            </tr>
            <tr v-if="!tcList.length">
              <td colspan="4" class="td text-center text-gray-500 py-6">No terms found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </el-dialog>

    <!-- PR Selection Modal -->
    <PRSelectionModal v-model="isPRModalOpen" @selected="handlePRSelected" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { usePOStore } from '@/stores/inventory/transaction/poStore'
import { useSupplierStore } from '@/stores/inventory/setup/supplierStore'
import { useWarehouseStore } from '@/stores/inventory/setup/warehouseStore'
import { useItemCategoryStore } from '@/stores/inventory/setup/itemCategoryStore'
import { useItemGroupStore } from '@/stores/inventory/setup/itemGroupStore'
import { useItemStore } from '@/stores/inventory/setup/itemStore'
import api from '@/plugins/axios'
import { ArrowLeft, CaretRight, Edit } from '@element-plus/icons-vue'
import { issueReturnRules } from '@/validation/Rules'
import { ElMessage } from 'element-plus'
import PRSelectionModal from './PRSelectionModal.vue'

const router = useRouter()
const route = useRoute()
const store = usePOStore()
const supplierStore = useSupplierStore()
const warehouseStore = useWarehouseStore()
const categoryStore = useItemCategoryStore()
const groupStore = useItemGroupStore()
const itemStore = useItemStore()

const isEdit = ref(false)
const isTCModalOpen = ref(false)
const isPRModalOpen = ref(false)
const tcList = ref([])
const selectedTC = ref(null)
const showItemEditBox = ref(false)
const selectedItemIndex = ref(null)
const editingItemIndex = selectedItemIndex
const isItemEditMode = computed(() => selectedItemIndex.value !== null)
const itemMaxQuantity = computed(() => {
  const openQty = toNumber(itemForm.openQty || itemForm.pending_qty)
  return openQty > 0 ? openQty : Number.MAX_SAFE_INTEGER
})
const rules = issueReturnRules
const formRef = ref(null)

const form = reactive({
  id: null,
  po_no: '',
  supplier_id: null,
  date: new Date().toISOString().split('T')[0],
  delivery_date: new Date().toISOString().split('T')[0],
  remarks: '',
  payment_mode: 'Cheque',
  doc_status: 'Open',
  approval_status: 'Pending',
  purchase_type: 'Local',
  currency: 'BDT',
  exchange_rate: '1.000',
  attention_name: '',
  subject: '',
  terms_condition: '',
  termsAndConditions: '',
  topContent: '',
  bottomContent: '',
  signatureContent: '',
  enclosureContent: '',
  discount_percent: 0,
  discount_amount: 0,
  vat_amount: 0,
  delivery_charge: 0,
  cancel_reason: '',
  ref_type: null,
  items: []
})

const itemForm = reactive({
  type: 'Item',
  item_id: null,
  item_name: '',
  code: '',
  category_id: null,
  category_name: '',
  group_id: null,
  group_name: '',
  warehouse_id: null,
  unit_name: '',
  quantity: 1,
  unit_price: 0,
  brand: '',
  specification: '',
  item_remarks: '',
  referenceTypeId: null,
  referenceId: null,
  referenceDetailId: null,
  locationId: null,
  departmentId: null,
  invUnitId: null,
  unitId: null,
  referenceNo: '',
  pending_qty: 0,
  openQty: 0
})

const summary = reactive({
  purchaseValue: 0,
  vat: 0,
  discount: 0,
  deliveryCharge: 0,
  totalPrice: 0
})

const getItemCode = (row = {}) => {
  return row.itemCode
    ?? row.ItemCode
    ?? row.item_code
    ?? row.Item_Code
    ?? row.invItemCode
    ?? row.InvItemCode
    ?? row.inv_item_code
    ?? row.code
    ?? row.Code
    ?? row.item?.code
    ?? row.item?.Code
    ?? ''
}

const normalizeRowForInlineEdit = (row = {}) => {
  const rate = Number(row.unit_price ?? row.unitPrice ?? row.rate ?? 0)
  const quantity = Number(row.quantity ?? 0)
  const itemCode = getItemCode(row)

  return {
    ...row,
    code: itemCode,
    itemCode,
    unit_price: rate,
    rate,
    netAmount: Number(row.netAmount ?? row.net_amount ?? (quantity * rate))
  }
}

onMounted(async () => {
  // Fetch initial lookups
  supplierStore.fetchSuppliers(1)
  warehouseStore.fetchWarehouses(1)
  categoryStore.fetchCategories(1)
  groupStore.fetchGroups(1)

  if (route.params.id) {
    isEdit.value = true
    try {
      const data = await store.fetchPO(route.params.id)
      if (data) {
        Object.assign(form, data)
        // Normalize fields if backend sends them in different case
        form.id = data.id || data.purchaseOrderId
        form.po_no = data.poNo || data.po_no || data.refNo
        form.supplier_id = data.supplierId || data.supplier_id
        form.items = (data.items || data.details || []).map(normalizeRowForInlineEdit)
      }
    } catch (e) {
      ElMessage.error('Failed to load Purchase Order')
      router.push('/purchase-order-lists')
    }
  } else {
    // Generate next PO No
    const nextNo = await store.generatePoNo()
    if (nextNo) form.po_no = nextNo
  }
})

const grossTotalLineItems = computed(() => {
  return (form.items || []).reduce((sum, i) => sum + Number(i.netAmount ?? (Number(i.quantity || 0) * Number(i.unit_price ?? i.rate ?? 0))), 0)
})

const grossTotalDisplay = computed(() => grossTotalLineItems.value.toFixed(2))

const toNumber = (value) => {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

const formatMoney = (value) => toNumber(value).toFixed(2)

const normalizeQuantity = (quantity, maxQuantity = 0) => {
  const numericQuantity = toNumber(quantity)
  const normalizedMax = toNumber(maxQuantity)

  if (numericQuantity < 1) return 1
  if (normalizedMax > 0 && numericQuantity > normalizedMax) return normalizedMax

  return numericQuantity
}

const isZeroQuantity = (quantity) => toNumber(quantity) <= 0

const getItemLabel = (row = {}, index = 0) => {
  return row.item_name || row.itemName || row.name || `Item ${index + 1}`
}

const findZeroQuantityItem = () => {
  return (form.items || []).find((row) => isZeroQuantity(row.quantity))
}

const validateItemQuantity = () => {
  const maxQuantity = toNumber(itemForm.openQty || itemForm.pending_qty)
  const quantity = toNumber(itemForm.quantity)

  if (maxQuantity > 0 && quantity > maxQuantity) {
    itemForm.quantity = maxQuantity
  }
}

const netAmount = computed(() => {
  const total = grossTotalLineItems.value
  const discount = toNumber(form.discount_amount)
  const vat = toNumber(form.vat_amount)
  const delivery = toNumber(form.delivery_charge)
  return (total - discount + vat + delivery).toFixed(2)
})

const calculateDiscountFromPercent = () => {
  const total = grossTotalLineItems.value
  const percent = toNumber(form.discount_percent)
  form.discount_amount = formatMoney((total * percent) / 100)
  calculateSummary()
}

const calculateDiscountPercentFromAmount = () => {
  const total = grossTotalLineItems.value
  const amount = toNumber(form.discount_amount)
  form.discount_percent = total > 0 ? Number(((amount / total) * 100).toFixed(2)) : 0
  form.discount_amount = formatMoney(amount)
  calculateSummary()
}

const handleDiscountPercentInput = () => {
  calculateDiscountFromPercent()
}

const handleDiscountAmountInput = () => {
  calculateDiscountPercentFromAmount()
}

const handleSummaryInput = () => {
  form.vat_amount = toNumber(form.vat_amount)
  form.delivery_charge = toNumber(form.delivery_charge)
  calculateSummary()
}

const calculateSummary = () => {
  summary.purchaseValue = (form.items || []).reduce(
    (sum, x) => sum + Number(x.netAmount ?? (Number(x.quantity || 0) * Number(x.unit_price ?? x.rate ?? 0))),
    0
  )
  summary.vat = toNumber(form.vat_amount)
  summary.discount = toNumber(form.discount_amount)
  summary.deliveryCharge = toNumber(form.delivery_charge)
  summary.totalPrice = summary.purchaseValue + summary.vat + summary.deliveryCharge - summary.discount
}

watch(grossTotalLineItems, () => {
  if (toNumber(form.discount_percent) > 0) {
    calculateDiscountFromPercent()
  } else {
    calculateSummary()
  }
})

watch(() => itemForm.quantity, validateItemQuantity)

const fetchItems = async (query) => {
  if (!query) return
  itemStore.filters.SearchTerm = query
  await itemStore.fetchItems(1)
}

const onItemChange = (val) => {
  const selected = itemStore.items.find(i => i.id === val)
  if (selected) {
    itemForm.item_name = selected.name
    itemForm.code = selected.code
    itemForm.unit_name = selected.unit_name || 'Pcs'
    itemForm.unit_price = selected.last_purchase_price || 0
    itemForm.category_id = selected.category_id
    itemForm.group_id = selected.group_id
    itemForm.category_name = selected.category_name || selected.categoryName || selected.category?.name || ''
    itemForm.group_name = selected.group_name || selected.groupName || selected.group?.name || ''
  }
}

const ensureItemOption = (row = {}) => {
  const itemId = row.item_id || row.invItemId
  if (!itemId || itemStore.items.some(i => String(i.id) === String(itemId))) return

  itemStore.items.push({
    id: itemId,
    name: row.item_name || row.itemName || 'N/A',
    code: getItemCode(row),
    unit_name: row.unit_name || row.unitName,
    category_id: row.category_id,
    category_name: row.category_name || row.categoryName,
    group_id: row.group_id,
    group_name: row.group_name || row.groupName
  })
}

const handleRowClick = (item, idx) => {
  selectedItemIndex.value = idx
  showItemEditBox.value = true
  ensureItemOption(item)
  Object.assign(itemForm, {
    type: item.type || 'Item',
    item_id: item.item_id || item.invItemId,
    item_name: item.item_name || item.itemName || '',
    code: getItemCode(item),
    category_id: item.category_id || item.categoryId || null,
    category_name: item.category_name || item.categoryName || '',
    group_id: item.group_id || item.groupId || null,
    group_name: item.group_name || item.groupName || '',
    warehouse_id: item.warehouse_id || item.locationId || null,
    unit_name: item.unit_name || item.unitName || '',
    quantity: Number(item.quantity ?? 0),
    unit_price: Number(item.unit_price ?? item.rate ?? 0),
    brand: item.brand || item.brandOrigin || '',
    specification: item.specification || '',
    item_remarks: item.item_remarks || item.remarks || '',
    referenceTypeId: item.referenceTypeId || null,
    referenceId: item.referenceId || null,
    referenceDetailId: item.referenceDetailId || null,
    locationId: item.locationId || item.warehouse_id || null,
    departmentId: item.departmentId || null,
    invUnitId: item.invUnitId || item.unitId || item.unit_id || null,
    unitId: item.unitId || item.invUnitId || item.unit_id || null,
    referenceNo: item.referenceNo || '',
    pending_qty: item.pending_qty || item.openQty || 0,
    openQty: item.openQty || item.pending_qty || 0
  })
}

const addItem = () => {
  if (!itemForm.item_id) {
    ElMessage.warning('Please select an item')
    return
  }
  if (!itemForm.warehouse_id) {
    ElMessage.warning('Please select a location')
    return
  }
  if (isZeroQuantity(itemForm.quantity)) {
    ElMessage.warning('Quantity cannot be zero')
    return
  }
  const warehouse = warehouseStore.warehouses.find(w => w.id === itemForm.warehouse_id)
  validateItemQuantity()
  const quantity = normalizeQuantity(itemForm.quantity, itemForm.openQty || itemForm.pending_qty)
  const rate = Number(itemForm.unit_price || 0)
  const row = {
    ...JSON.parse(JSON.stringify(itemForm)),
    itemCode: itemForm.code,
    rate,
    netAmount: quantity * rate,
    locationId: itemForm.warehouse_id,
    location_name: warehouse?.name || ''
  }

  if (!updateRow(row)) return

  if (isItemEditMode.value) {
    form.items.splice(selectedItemIndex.value, 1, row)
    ElMessage.success('Item updated')
  } else {
    form.items.push(row)
  }

  calculateSummary()
  resetItemForm()
}

const removeItem = (idx) => {
  form.items.splice(idx, 1)
  if (selectedItemIndex.value === idx) {
    resetItemForm()
  } else if (selectedItemIndex.value !== null && selectedItemIndex.value > idx) {
    selectedItemIndex.value -= 1
  }
  calculateSummary()
}

const resetItemForm = () => {
  selectedItemIndex.value = null
  showItemEditBox.value = false
  Object.assign(itemForm, {
    type: 'Item', item_id: null, item_name: '', code: '', category_id: null, category_name: '', group_id: null, group_name: '',
    warehouse_id: null, unit_name: '', quantity: 1, unit_price: 0,
    brand: '', specification: '', item_remarks: '', referenceTypeId: null, referenceId: null, referenceDetailId: null,
    locationId: null, departmentId: null, invUnitId: null, unitId: null, referenceNo: '', pending_qty: 0, openQty: 0
  })
}

const onRefTypeChange = (val) => {
  if (val === 'Purchase Requisition') {
    isPRModalOpen.value = true
  } else if (val === null) {
    // Handled by el-option label="--Select--" :value="null"
  }
}

const addItemsToTable = (apiItems = []) => {
  apiItems.forEach(item => {
    // Prevent duplicate based on referenceDetailId (PR Item ID)
    const referenceDetailId = item.id || item.prDetailId || item.referenceDetailId
    const exists = form.items.find(i => i.referenceDetailId === referenceDetailId)
    if (!exists) {
      const openQty = Number(item.openQty ?? item.pendingQty ?? item.pending_qty ?? item.quantity ?? 0)
      const warehouseId = item.warehouseId || item.locationId
      const warehouse = warehouseStore.warehouses.find(w => String(w.id) === String(warehouseId))
      const brandOrigin = item.brandOrigin || `${item.brand || ''}${item.origin ? ` / ${item.origin}` : ''}`
      const itemCode = getItemCode(item)

      form.items.push({
        id: 0,
        invItemId: item.itemId || item.invItemId,
        item_id: item.itemId || item.invItemId,
        item_name: item.itemName,
        itemName: item.itemName,
        code: itemCode,
        itemCode,
        quantity: openQty > 0 ? openQty : 1,
        rate: 0,
        unit_price: 0,
        netAmount: 0,
        unit_name: item.unitName,
        unitName: item.unitName,
        invUnitId: item.unitId || item.invUnitId,
        specification: item.specification,
        remarks: item.remarks,
        item_remarks: item.remarks,
        brandOrigin,
        brand: brandOrigin,
        referenceTypeId: 1, // PR Type
        referenceId: item.prId || item.invPurchaseRequisitionId || item.referenceId,
        referenceNo: item.refNo || item.prNo,
        referenceDetailId,
        warehouse_id: warehouseId,
        locationId: warehouseId,
        location_name: item.warehouseName || warehouse?.name || '',
        departmentId: item.departmentId,
        category_id: item.categoryId || item.itemCategoryId || item.invItemCategoryId || null,
        group_id: item.groupId || item.itemGroupId || item.invItemGroupId || null,
        category_name: item.categoryName,
        group_name: item.groupName,
        pending_qty: openQty,
        openQty
      })
    }
  })
  calculateSummary()
}

const handlePRSelected = (items) => {
  addItemsToTable(items)
  ElMessage.success(`Integrated ${items.length} items from PR`)
}

// Watch for modal close to unselect Ref Type
watch(isPRModalOpen, (newVal) => {
  if (!newVal) {
    form.ref_type = null
  }
})

const updateRow = (row) => {
  const openQty = Number(row.openQty || row.pending_qty || 0)
  if (Number(row.quantity || 0) < 1) {
    ElMessage.warning('Quantity cannot be zero')
    return false
  }
  if (openQty > 0 && Number(row.quantity || 0) > openQty) {
    ElMessage.warning('Quantity exceeds open qty')
    row.quantity = openQty
  }

  row.rate = Number(row.unit_price ?? row.rate ?? 0)
  row.netAmount = Number(row.quantity || 0) * row.rate
  calculateSummary()
  return true
}

const updateRowLocation = (item, warehouseId) => {
  const warehouse = warehouseStore.warehouses.find(w => w.id === warehouseId)
  item.warehouse_id = warehouseId
  item.locationId = warehouseId
  item.location_name = warehouse?.name || ''
}

const handleSave = async () => {
  if (!form.items.length) {
    ElMessage.warning('Please add at least one item')
    return
  }

  const zeroQuantityItem = findZeroQuantityItem()
  if (zeroQuantityItem) {
    const rowIndex = form.items.indexOf(zeroQuantityItem)
    ElMessage.warning(`${getItemLabel(zeroQuantityItem, rowIndex)} quantity cannot be zero`)
    return
  }

  try {
    await formRef.value.validate()

    if (isEdit.value) {
      await updatePO(form.id || route.params.id)
    } else {
      await createPO()
    }
    router.push('/purchase-order-lists')
  } catch (error) {
    console.error('Validation or Save failed', error)
  }
}

const createPO = async () => {
  return store.savePO(buildPayload())
}

const updatePO = async (id) => {
  return store.savePO({
    ...buildPayload(),
    id
  })
}

const buildPayload = () => {
  calculateSummary()

  return {
    ...form,
    invSupplierId: form.supplier_id,
    orderDate: form.date,
    deliveryDate: form.delivery_date,
    paymentMode: form.payment_mode,
    termsAndConditions: form.termsAndConditions || form.terms_condition,
    topContent: form.topContent,
    bottomContent: form.bottomContent,
    signatureContent: form.signatureContent,
    enclosureContent: form.enclosureContent,
    attentionName: form.attention_name,
    noOfDelivery: 1,
    isLocal: form.purchase_type === 'Local',
    vat: summary.vat,
    deliveryCharge: summary.deliveryCharge,
    discount: summary.discount,
    purchaseValue: summary.purchaseValue,
    totalPrice: summary.totalPrice,
    details: form.items.map(row => ({
      invItemId: row.invItemId || row.item_id,
      itemCode: row.itemCode || row.code,
      quantity: row.quantity,
      rate: row.unit_price ?? row.rate,
      netAmount: Number(row.quantity || 0) * Number(row.unit_price ?? row.rate ?? 0),
      invUnitId: row.invUnitId || row.unitId || row.unit_id,
      specification: row.specification,
      remarks: row.item_remarks || row.remarks,
      brandOrigin: row.brand || row.brandOrigin,
      referenceTypeId: row.referenceTypeId,
      referenceId: row.referenceId,
      referenceDetailId: row.referenceDetailId,
      locationId: row.warehouse_id || row.locationId,
      departmentId: row.departmentId
    }))
  }
}

const extractTCItems = (response) => {
  const root = response?.data || {}
  const data = root.data || root.Data || root

  if (Array.isArray(data)) return data
  if (Array.isArray(data.items)) return data.items
  if (Array.isArray(data.Items)) return data.Items
  if (Array.isArray(root.items)) return root.items
  if (Array.isArray(root.Items)) return root.Items

  return []
}

const openTCModal = async () => {
  const endpoints = ['prc-terms-conditions', 'prc-purchase-order-tcs']
  let lastError = null

  try {
    for (const endpoint of endpoints) {
      try {
        const res = await api.get(endpoint)
        tcList.value = extractTCItems(res)
        lastError = null
        break
      } catch (error) {
        lastError = error
      }
    }

    if (lastError) throw lastError

    if (tcList.value.length) {
      applyTC(tcList.value[0], false)
    }

    isTCModalOpen.value = true
  } catch (error) {
    ElMessage.error(error.response?.data?.message || 'Failed to load terms and conditions')
  }
}

const applyTC = (tc, closeModal = true) => {
  selectedTC.value = tc
  const termsAndConditions = tc.tcdescription || tc.terms_condition || ''

  form.subject = tc.subject || ''
  form.terms_condition = termsAndConditions
  form.termsAndConditions = termsAndConditions
  form.topContent = tc.topContent || tc.top_content || ''
  form.bottomContent = tc.bottomContent || tc.bottom_text || ''
  form.signatureContent = tc.signatureContent || tc.signature || ''
  form.enclosureContent = tc.enclosureContent || tc.enclosure || ''

  if (closeModal) {
    isTCModalOpen.value = false
  }
}
</script>

<style scoped>
.po-form {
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

.dense-item-form :deep(.el-form-item) {
  margin-bottom: 4px !important;
}
.dense-item-form :deep(.el-form-item__label) {
  font-size: 10px !important;
  font-weight: 900 !important;
  line-height: 16px !important;
  padding-bottom: 2px !important;
  margin-bottom: -4px !important;
  text-transform: uppercase !important;
  color: #64748b !important;
  letter-spacing: -0.025em !important;
}
.dense-item-form :deep(.el-input__wrapper),
.dense-item-form :deep(.el-select__wrapper) {
  min-height: 24px !important;
}
.dense-item-form :deep(.el-input__inner) {
  height: 24px !important;
  line-height: 24px !important;
}

.th { 
  border: 1px solid #e2e8f0;
  padding: 3px 5px;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
  text-transform: uppercase;
  font-size: 11px;
  font-weight: 700;
  line-height: 14px;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  text-align: left;
}
.td { 
  border: 1px solid #f1f5f9;
  padding: 2px 5px;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
  vertical-align: middle;
  font-size: 11px;
  line-height: 14px;
}

.calc-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  font-weight: 700;
  color: #334155;
}

:deep(.el-tabs--border-card) {
  border: none !important;
  box-shadow: none !important;
}
:deep(.el-tabs--border-card > .el-tabs__header) {
  background-color: #f3f4f6 !important;
  border-bottom: 1px solid #94a3b8 !important;
}
:deep(.el-tabs--border-card > .el-tabs__header .el-tabs__item.is-active) {
  background-color: #fff !important;
  border-left: 1px solid #94a3b8 !important;
  border-right: 1px solid #94a3b8 !important;
  color: #1e293b !important;
  font-weight: 700 !important;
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
  .po-form {
    max-height: 100vh;
    overflow-x: auto;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }

  .po-form > .flex.justify-between {
    position: sticky;
    top: 0;
    left: 0;
    width: calc(100vw - 1rem);
    min-width: 0 !important;
    z-index: 50;
  }

  .po-form > .bg-\[var\(--form-header-bg\)\],
  .po-form > fieldset,
  .po-form > .bg-white,
  .po-form > .overflow-x-auto {
    min-width: 1100px;
  }

  .po-form > .bg-white table,
  .po-form > .overflow-x-auto table {
    min-width: 1100px;
  }
}
</style>
