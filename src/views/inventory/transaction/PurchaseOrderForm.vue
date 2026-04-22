<template>
  <div class="mob po-form pb-10">
    <!-- Action Header (PR Style) -->
    <div class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm border border-gray-200">
      <div class="flex items-center gap-3">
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
            @click="handleSave('Post')" 
            :loading="saving"
          >Update</el-button>
          <el-button 
            v-else
            v-can:add="'purchaseOrderTSMI'"
            size="small" 
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold" 
            @click="handleSave('Post')" 
            :loading="saving"
          >Save</el-button>
        </el-tooltip>
        <el-tooltip content="Cancel and Go Back" placement="top">
          <el-button size="small" class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] shadow-sm" @click="$router.push('/purchase-order-lists')">Cancel</el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- PO Header Grid (PR Color bg-[#c0d5e8]) -->
    <div class="bg-[var(--form-header-bg)] p-4 rounded border border-gray-400 shadow-inner mb-4">
      <el-form :model="form" :rules="rules" ref="formRef" label-position="left" label-width="110px" size="small" class="dense-form">
        <el-row :gutter="15">
          <!-- Column 1 -->
          <el-col :span="8">
            <el-form-item label="PO Reference No:" prop="po_no">
              <el-input v-model="form.po_no" placeholder="PO-1062/25" class="compact-input" />
            </el-form-item>
            <p v-if="store.errors?.po_no" class="text-xs text-red-500 mt-1"> {{ store.errors.po_no[0] }} </p>
            <el-form-item label="Supplier:">
              <el-select v-model="form.supplier_id" class="w-full" filterable placeholder="--Select--">
                <el-option v-for="s in suppliers" :key="s.id" :label="s.name" :value="s.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="Remarks:">
              <el-input v-model="form.remarks" type="textarea" :rows="3" placeholder="PR-1243/25" />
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
            <el-form-item label="Document Status:" prop="doc_status">
              <el-select v-model="form.doc_status" class="w-full">
                <el-option label="Open" value="Open" />
              </el-select>
            </el-form-item>
            <p v-if="store.errors?.doc_status" class="text-xs text-red-500 mt-1"> {{ store.errors.doc_status[0] }} </p>
            <el-form-item label="Approval Status :">
              <el-input v-model="form.approval_status" readonly class="compact-input" />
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
    <fieldset class="border border-blue-400 p-3 rounded mb-4 bg-white/50">
      <legend class="px-1">
        <span class="item-list-header">
          <span class="item-list-title-box text-xs font-bold text-blue-800 uppercase bg-white border border-blue-400 rounded">Item List</span>
          <span class="reference-type-box bg-white border border-blue-400 rounded">
            <span class="legend-reference-label">Ref Type</span>
            <el-select v-model="form.ref_type" class="reference-type-select" placeholder="--Select--" size="small">
              <el-option label="Purchase Requisition" value="Purchase Requisition" />
            </el-select>
          </span>
        </span>
      </legend>
      <el-form :model="itemForm" size="small" label-position="top" class="dense-item-form">
        <el-row :gutter="5">
          <el-col :span="8">
            <div class="flex items-center gap-4 mb-[-4px]">
               <h3 class="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Item Name</h3>
               <el-radio-group v-model="itemForm.type" size="small">
                  <el-radio label="Item">Item</el-radio>
                  <el-radio label="Service">Service</el-radio>
               </el-radio-group>
            </div>
            <el-select v-model="itemForm.item_id" filterable remote :remote-method="fetchItems" class="w-full" @change="onItemChange">
              <el-option v-for="i in items" :key="i.id" :label="i.name" :value="i.id" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-form-item label="Category">
              <el-select v-model="itemForm.category_id" class="w-full">
                <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="Group">
              <el-select v-model="itemForm.group_id" class="w-full">
                <el-option v-for="g in groups" :key="g.id" :label="g.name" :value="g.id" />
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
              <el-input-number v-model="itemForm.quantity" :min="1" controls-position="right" class="!w-full" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="5" class="mt-2 items-end">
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
                <el-option v-for="w in warehouses" :key="w.id" :label="w.name" :value="w.id" />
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
                  <el-button class="flex-1 !h-[24px] !font-black !bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 transition-all font-bold" @click="addItem">Add</el-button>
                </el-tooltip>
                <el-tooltip content="Clear Entry Form" placement="top">
                  <el-button class="flex-1 !h-[24px] !font-black !bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] border-none hover:opacity-90 transition-all font-bold" @click="resetForm">Clear</el-button>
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
          <div class="max-h-[300px] overflow-auto">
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
                  <th class="th w-[80px]">Open Qty</th>
                  <th class="th w-[100px]">Location</th>
                  <th class="th w-[30px] text-center">X</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, idx) in form.items" :key="idx" class="hover:bg-blue-50">
                  <td class="td text-center"><el-icon><CaretRight /></el-icon></td>
                  <td class="td font-mono">{{ item.code }}</td>
                  <td class="td text-blue-700 font-bold bg-blue-50/30">{{ item.item_name }}</td>
                  <td class="td">{{ item.unit_name }}</td>
                  <td class="td text-right">{{ Number(item.quantity).toFixed(2) }}</td>
                  <td class="td text-right">{{ Number(item.pending_qty || 0).toFixed(2) }}</td>
                  <td class="td">BDT</td>
                  <td class="td text-right">{{ Number(item.unit_price).toFixed(3) }}</td>
                  <td class="td text-right">0.00</td>
                  <td class="td text-right font-bold">{{ (item.quantity * item.unit_price).toFixed(2) }}</td>
                  <td class="td"></td>
                  <td class="td">{{ item.location_name }}</td>
                  <td class="td text-center p-0">
                    <el-tooltip content="Remove Item" placement="top">
                      <button @click="removeItem(idx)" class="bg-[var(--delete-btn-bg)] text-[var(--delete-btn-color)] hover:opacity-90 px-2 rounded font-bold transition-all shadow-sm">X</button>
                    </el-tooltip>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </el-tab-pane>
        <el-tab-pane label="Attachment">Attachment content here</el-tab-pane>
      </el-tabs>
    </div>

    <!-- Footer & Bottom Actions -->
    <div class="bg-[var(--form-header-bg)] p-4 rounded border border-gray-400 mt-2 shadow-inner">
       <div class="grid grid-cols-12 gap-4">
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
                   <el-input v-model="form.terms_condition" type="textarea" :rows="6" class="flex-1 shadow-sm" />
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
                   <el-input v-model="form.discount_percent" class="!w-16" size="small" />
                   <span>%</span>
                </div>
                <el-input v-model="form.discount_amount" class="!w-40" />
             </div>
             <div class="calc-row">
                <span>VAT:</span>
                <el-input v-model="form.vat_amount" class="!w-40" />
             </div>
             <div class="calc-row">
                <span>Delivery Charge:</span>
                <el-input v-model="form.delivery_charge" class="!w-40" />
             </div>
             <div class="calc-row border-t border-slate-400 pt-1">
                <span class="font-bold">Net Amount:</span>
                <el-input v-model="netAmount" readonly class="!w-40 font-bold" />
             </div>
          </div>
       </div>

       <!-- Action Footer -->
       <div class="mt-4 flex flex-wrap gap-2 pt-4 border-t border-slate-400">
          
          <div class="ml-auto flex items-center gap-4">
             <div class="flex items-center gap-2">
                <span class="text-[11px] font-bold">Reference Type:</span>
                <el-select v-model="form.ref_type" class="!w-48" size="small">
                   <el-option label="Purchase Requisition" value="Purchase Requisition" />
                </el-select>
             </div>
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
            <tr v-for="(row, index) in poTermsStore.poTerms" :key="row.id" class="hover:bg-blue-50 border-b">
              <td class="td text-center">{{ index + 1 }}</td>
              <td class="td">{{ row.subject }}</td>
              <td class="td">
                <div class="line-clamp-3 text-[11px]" v-html="row.terms_condition"></div>
              </td>
              <td class="td text-center">
                <el-button size="small" type="primary" plain @click="applyTC(row)">Apply</el-button>
              </td>
            </tr>
            <tr v-if="!poTermsStore.poTerms.length">
              <td colspan="4" class="td text-center text-gray-500 py-6">No terms found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { usePOStore } from '@/stores/inventory/transaction/poStore'
import { usePoTermsStore } from '@/stores/inventory/setup/poTermsStore'
import { ArrowLeft, Plus, RefreshRight, CaretRight } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import api from '@/plugins/axios'
import { issueReturnRules } from '@/validation/Rules'

const router = useRouter()
const route = useRoute()
const store = usePOStore()
const poTermsStore = usePoTermsStore()

const isEdit = ref(false)
const saving = ref(false)
const isTCModalOpen = ref(false)
const rules = issueReturnRules

const items = ref([])
const suppliers = ref([{ id: 1, name: 'ACI Limited' }, { id: 2, name: 'Standard Suppliers' }])
const warehouses = ref([{ id: 1, name: 'House Store' }, { id: 2, name: 'Main Store' }])
const categories = ref([{ id: 1, name: 'Raw Material' }, { id: 17, name: 'Packaging' }])
const groups = ref([{ id: 1, name: 'Chemicals' }, { id: 2, name: 'Stationary' }])

const form = reactive({
  id: null,
  po_no: 'PO-1062/25',
  supplier_id: 1,
  date: '2025-11-20',
  delivery_date: '2025-11-20',
  remarks: 'PR-1243/25',
  payment_mode: 'Cheque',
  doc_status: 'Open',
  approval_status: '',
  purchase_type: 'Local',
  currency: 'BDT',
  exchange_rate: '1.000',
  attention_name: '',
  subject: 'Purchase Order for Supply',
  terms_condition: '1. Payment Mode: 100% payment will be made by cheque before delivery as current dated.\n2. Place of Delivery: Aman Group Ltd, 2 Ishakha Avenue, Sector-6, Uttara, Dhaka-1230',
  discount_percent: 23.076,
  discount_amount: 900,
  vat_amount: 0,
  delivery_charge: 0,
  cancel_reason: '',
  ref_type: 'Purchase Requisition',
  items: [
    { code: 'GI-1001', item_name: 'Ball Pen (Black)', unit_name: 'Pcs', quantity: 100, unit_price: 4.50, pending_qty: 100, location_name: 'House Store' },
    { code: 'GI-229', item_name: 'Ball Pen (Blue)', unit_name: 'Pcs', quantity: 200, unit_price: 4.50, pending_qty: 200, location_name: 'House Store' },
  ]
})

const itemForm = reactive({
  type: 'Item',
  item_id: null,
  item_name: '',
  code: '',
  category_id: null,
  group_id: null,
  warehouse_id: 1,
  unit_name: 'Pcs',
  quantity: 1,
  unit_price: 0,
  brand: '',
  specification: '',
  item_remarks: ''
})

onMounted(async () => {
  if (route.params.id) {
    isEdit.value = true
    const data = await store.fetchPO(route.params.id)
    if (data) Object.assign(form, data)
  }
})

const grossTotalLineItems = computed(() => {
  return form.items.reduce((sum, i) => sum + (i.quantity * i.unit_price), 0)
})

const grossTotalDisplay = computed(() => grossTotalLineItems.value.toFixed(2))

const netAmount = computed(() => {
  const total = grossTotalLineItems.value
  const discount = Number(form.discount_amount || 0)
  const vat = Number(form.vat_amount || 0)
  const delivery = Number(form.delivery_charge || 0)
  return (total - discount + vat + delivery).toFixed(2)
})

const fetchItems = async (query) => {
  if (!query) return
  try {
    const res = await api.get('/inventory/items', { params: { search: query } })
    items.value = res.data.data
  } catch (e) { console.error(e) }
}

const onItemChange = (val) => {
  const selected = items.value.find(i => i.id === val)
  if (selected) {
    itemForm.item_name = selected.name
    itemForm.code = selected.code
    itemForm.unit_name = selected.unit_name || 'Pcs'
    itemForm.unit_price = selected.last_purchase_price || 0
  }
}

const addItem = () => {
  if (!itemForm.item_id) return
  const warehouse = warehouses.value.find(w => w.id === itemForm.warehouse_id)
  form.items.push({ ...itemForm, location_name: warehouse?.name || '' })
  resetItemForm()
}

const removeItem = (idx) => form.items.splice(idx, 1)

const resetItemForm = () => {
  Object.assign(itemForm, {
    item_id: null, item_name: '', code: '', warehouse_id: 1, unit_name: 'Pcs', quantity: 1, unit_price: 0,
    brand: '', specification: '', item_remarks: ''
  })
}

const resetForm = () => {
   // Logic for new form
}

const handleSave = async (status) => {
  saving.value = true
  try {
    await store.savePO(form)
    router.push('/purchase-order-lists')
  } finally {
    saving.value = false
  }
}

const openTCModal = async () => {
  if (!poTermsStore.poTerms.length) {
    await poTermsStore.fetchPoTerms(1)
  }
  isTCModalOpen.value = true
}

const applyTC = (tc) => {
  // Convert HTML to text or keep as is depending on PR Style requirement. 
  // The user requested "oy model dekhabe" which usually means applying the content.
  // We'll strip HTML tags if needed or keep them if the textarea supports it.
  // Since it's a textarea, we should probably strip tags or just use the text.
  const div = document.createElement('div')
  div.innerHTML = tc.terms_condition
  const plainText = div.innerText || div.textContent
  
  form.subject = tc.subject || form.subject
  form.terms_condition = plainText
  isTCModalOpen.value = false
}
</script>

<script>
export default {
  name: 'PurchaseOrderForm'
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
  border: 1px solid #ccc; padding: 4px; text-align: left; 
  background-color: var(--table-header-bg); color: var(--table-header-color); font-weight: 800; text-transform: uppercase;
}
.td { 
  border: 1px solid #eee; padding: 4px; 
  background-color: var(--table-body-bg); color: var(--table-body-color);
}

.legacy-btn {
  border-radius: 0 !important;
  border: 1px solid var(--save-btn-bg) !important;
  color: var(--save-btn-bg) !important;
  font-weight: 700 !important;
  transition: color 0.2s, background-color 0.2s;
  min-width: 80px;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}
.legacy-btn:hover {
  background-color: var(--save-btn-bg) !important;
  color: #fff !important;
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
