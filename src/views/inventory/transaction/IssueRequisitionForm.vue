<template>
  <div class="mob ir-form pb-10">
    <!-- Action Header (Premium Standard Style) -->
    <div class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm border border-gray-200">
      <div class="flex items-center gap-3">
        <el-tooltip content="Back to List" placement="top">
          <el-button circle @click="$router.push('/issue-requisition-lists')" size="small" class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
        </el-tooltip>
        <div>
          <h1 class="text-xl font-bold text-gray-800 tracking-tight">Issue Requisition (IR)</h1>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Departmental Stock Request</p>
        </div>
      </div>
      <div class="flex gap-2">
        <el-tooltip content="Save Requisition" placement="top">
          <el-button 
            v-if="isEdit"
            v-can:edit="'issueToolStripMenuItem'"
            size="small" 
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold" 
            @click="handleSave('Submitted')" 
            :loading="saving"
          >Update</el-button>
          <el-button 
            v-else
            v-can:add="'issueToolStripMenuItem'"
            size="small" 
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold" 
            @click="handleSave('Submitted')" 
            :loading="saving"
          >Save</el-button>
        </el-tooltip>
        <el-tooltip content="Cancel and Go Back" placement="top">
          <el-button size="small" class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] shadow-sm" @click="$router.push('/issue-requisition-lists')">Cancel</el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- IR Header Grid (bg-[#c0d5e8]) -->
    <div class="bg-[var(--form-header-bg)] p-4 rounded border border-gray-400 shadow-inner mb-4">
      <el-form :model="form" label-position="left" label-width="110px" size="small" class="dense-form">
        <el-row :gutter="15">
          <!-- Column 1 -->
          <el-col :span="8">
            <el-form-item label="Ref No:">
              <el-input v-model="form.ir_no" placeholder="IS-1857/25" class="compact-input" readonly />
            </el-form-item>
            <el-form-item label="Department:">
              <el-select v-model="form.department_id" class="w-full" filterable placeholder="Admin">
                <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="Date:">
              <el-date-picker v-model="form.date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>

          <!-- Column 2 -->
          <el-col :span="8">
            <el-form-item label="Remarks:">
              <el-input v-model="form.reason" type="textarea" :rows="3" placeholder="For Admin Dept." />
            </el-form-item>
          </el-col>

          <!-- Column 3 -->
          <el-col :span="8">
            <el-form-item label="Document Status:">
              <el-select v-model="form.status" class="w-full" placeholder="Close">
                <el-option label="Open" value="Open" />
                <el-option label="Close" value="Close" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Item List Inline Input (Fieldset Style) -->
    <fieldset class="border border-blue-400 p-3 rounded mb-4 bg-white/50">
      <legend class="px-1">
        <span class="item-list-header">
          <span class="item-list-title-box text-xs font-bold text-blue-800 uppercase bg-white border border-blue-400 rounded">Item List</span>
          <span class="reference-type-box bg-white border border-blue-400 rounded flex items-center px-1">
            <span class="legend-reference-label">Ref Type</span>
            <el-select v-model="form.ref_type" class="reference-type-select" placeholder="--Select--" size="small" @change="onRefTypeChange">
              <el-option label="--Select--" :value="null" />
              <el-option label="Store Requisition" value="Store Requisition" />
              <el-option label="Direct" value="Direct" />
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
      <el-form :model="itemForm" size="small" label-position="top" class="dense-item-form">
        <el-row :gutter="5">
          <el-col :span="6">
            <el-form-item label="Item Name">
              <el-select v-model="itemForm.item_id" filterable remote :remote-method="fetchItems" class="w-full" @change="onItemChange" placeholder="-Select-">
                <el-option v-for="i in items" :key="i.id" :label="i.name" :value="i.id" />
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
              <el-select v-model="itemForm.category_id" class="w-full" placeholder="-Select-">
                <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Group">
              <el-select v-model="itemForm.group_id" class="w-full" placeholder="-Select-">
                <el-option v-for="g in groups" :key="g.id" :label="g.name" :value="g.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Ware House">
              <el-select v-model="itemForm.warehouse_id" class="w-full" placeholder="-Select-">
                <el-option v-for="w in warehouses" :key="w.id" :label="w.name" :value="w.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Rack">
              <el-select v-model="itemForm.rack_id" class="w-full" placeholder="">
                <el-option v-for="r in racks" :key="r.id" :label="r.name" :value="r.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Req Quantity">
              <el-input-number v-model="itemForm.quantity" :min="1" controls-position="right" class="!w-full" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="5" class="mt-2 items-end">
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
          <el-col :span="6">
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
            <el-form-item label="Unit">
              <el-select v-model="itemForm.unit_name" class="w-full" placeholder="-Select-">
                 <el-option label="Pcs" value="Pcs" />
                 <el-option label="Kg" value="Kg" />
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
              <el-button size="small" class="flex-1 !h-6 !font-black !bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] !border-none hover:opacity-90" @click="addItem">Update</el-button>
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
      <div class="max-h-[400px] overflow-auto">
        <table class="min-w-full border-collapse text-[11px]">
          <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] font-bold select-none sticky top-0 z-10">
            <tr>
              <th class="th w-[30px]"></th>
              <th class="th w-[100px]">Code</th>
              <th class="th">Item Name</th>
              <th class="th w-[80px] text-right">Quantity</th>
              <th class="th w-[80px] text-right">PendingQty</th>
              <th class="th w-[80px] text-right">Cur. Stock</th>
              <th class="th w-[60px]">Unit</th>
              <th class="th w-[100px]">Brand/Origin</th>
              <th class="th w-[120px]">Ware House</th>
              <th class="th w-[100px]">Rack</th>
              <th class="th w-[50px] text-center">Cancel</th>
              <th class="th w-[100px]">Batch</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in form.items" :key="idx" class="hover:bg-blue-50">
              <td class="td text-center"><el-icon><CaretRight /></el-icon></td>
              <td class="td font-bold text-blue-700 bg-blue-50/30">{{ item.code }}</td>
              <td class="td font-bold text-slate-700">{{ item.item_name }}</td>
              <td class="td text-right">{{ Number(item.quantity).toFixed(1) }}00</td>
              <td class="td text-right">0.0000</td>
              <td class="td text-right">{{ Number(item.current_stock || 0).toFixed(4) }}</td>
              <td class="td text-center">{{ item.unit_name || 'Pcs' }}</td>
              <td class="td">{{ item.brand_origin }}</td>
              <td class="td">{{ item.warehouse_name }}</td>
              <td class="td">{{ item.rack_name }}</td>
              <td class="td text-center p-0">
                <el-tooltip content="Remove Item" placement="top">
                  <el-button
                    @click="removeItem(idx)"
                    size="small"
                    class="!w-6 !h-6 !p-0 !min-w-0 !bg-[var(--delete-btn-bg)] !border-none hover:opacity-90 !text-[var(--delete-btn-color)] !font-black !rounded shadow-sm transition-all"
                  >
                    X
                  </el-button>
                </el-tooltip>
              </td>
              <td class="td">{{ item.batch }}</td>
            </tr>
            <tr v-if="form.items.length === 0">
              <td colspan="12" class="td text-center text-gray-400 py-20 bg-gray-50 italic font-bold">No records found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Footer -->
    <div class="bg-[var(--form-header-bg)] p-4 rounded border border-gray-400 mt-2 shadow-inner">
       <div class="grid grid-cols-12 gap-4">
          <div class="col-span-8 flex items-center">
             <span class="text-[11px] font-bold text-slate-700 w-32">Cancel Reason:</span>
             <el-input v-model="form.cancel_reason" type="textarea" :rows="2" class="flex-1 shadow-sm" />
          </div>
          <div class="col-span-4">
             <div class="flex items-center mb-2">
                <span class="text-[11px] font-bold text-slate-700 w-32">Reference Type:</span>
                <el-select v-model="form.ref_type" class="flex-1" size="small" placeholder="-Select-">
                   <el-option label="Direct" value="Direct" />
                </el-select>
             </div>
             <div class="text-[11px] font-bold text-slate-800 text-right uppercase tracking-tighter">
                Total Record:{{ form.items.length }}
             </div>
          </div>
       </div>
    </div>
    
    <!-- Modals -->
    <SRSelectionModal v-model="isSRModalOpen" @selected="handleSRSelected" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useIRStore } from '@/stores/inventory/transaction/irStore'
import { ArrowLeft, CaretRight, Loading } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import api from '@/plugins/axios'
import SRSelectionModal from './SRSelectionModal.vue'
import { watch } from 'vue'

const router = useRouter()
const route = useRoute()
const store = useIRStore()
const saving = ref(false)
const isEdit = computed(() => !!route.params.id)
const isSRModalOpen = ref(false)

const departments = ref([{ id: 1, name: 'Admin' }, { id: 2, name: 'Production' }])
const categories = ref([])
const groups = ref([])
const warehouses = ref([{ id: 1, name: 'Admin Store' }, { id: 2, name: 'Main Store' }])
const racks = ref([])
const items = ref([])

const form = reactive({
  id: null,
  ir_no: 'IS-1857/25',
  date: '2025-11-20',
  department_id: 1,
  reason: 'For Admin Dept.',
  status: 'Open',
  cancel_reason: '',
  ref_type: null,
  items: []
})

const itemForm = reactive({
  item_id: null,
  item_name: '',
  code: '',
  category_id: null,
  group_id: null,
  warehouse_id: null,
  rack_id: null,
  quantity: 1,
  brand_origin: '',
  specification: '',
  item_remarks: '',
  batch: null,
  unit_name: 'Pcs',
  current_stock: '0.0'
})

onMounted(async () => {
  if (isEdit.value) {
    const data = await store.fetchIR(route.params.id)
    if (data) Object.assign(form, data)
  } else {
    // Initial mock data as per image
    form.items = [
      { code: 'GI-229', item_name: 'Ball Pen (Blue)', quantity: 15, current_stock: 225, unit_name: 'Pcs', warehouse_name: 'Admin Store', brand_origin: '', rack_name: '', batch: '', specification: '' },
      { code: 'GI-1001', item_name: 'Ball Pen (Black)', quantity: 10, current_stock: 257, unit_name: 'Pcs', warehouse_name: 'Admin Store', brand_origin: '', rack_name: '', batch: '', specification: '' }
    ]
  }
})

const fetchItems = async (query) => {
  if (!query) return
  try {
    const res = await api.get('/inventory/items', { params: { search: query } })
    items.value = res.data.data
  } catch (e) { console.error(e) }
}

const onItemChange = (val) => {
  const s = items.value.find(i => i.id === val)
  if (s) {
    itemForm.item_name = s.name
    itemForm.code = s.code
    itemForm.unit_name = s.unit_name || 'Pcs'
    itemForm.current_stock = s.current_stock || 0
  }
}

const addItem = () => {
  if (!itemForm.item_id) return
  const wh = warehouses.value.find(w => w.id === itemForm.warehouse_id)
  const rk = racks.value.find(r => r.id === itemForm.rack_id)
  form.items.push({
    ...itemForm,
    warehouse_name: wh?.name || '',
    rack_name: rk?.name || ''
  })
  resetItemForm()
}

const removeItem = (idx) => form.items.splice(idx, 1)

const resetItemForm = () => {
  Object.assign(itemForm, {
    item_id: null, item_name: '', code: '', warehouse_id: null, rack_id: null,
    quantity: 1, brand_origin: '', specification: '', item_remarks: '', batch: null, current_stock: '0.0'
  })
}

const onRefTypeChange = (val) => {
  if (val === 'Store Requisition') {
    isSRModalOpen.value = true
  }
}

const handleSRSelected = (items) => {
  items.forEach(item => {
    const exists = form.items.find(i => i.referenceDetailId === (item.id || item.srDetailId))
    if (!exists) {
      form.items.push({
        item_id: item.invItemId,
        item_name: item.itemName,
        code: item.itemCode,
        quantity: item.quantity,
        unit_name: item.unitName,
        invUnitId: item.invUnitId,
        brand_origin: item.brandOrigin,
        specification: item.specification,
        item_remarks: item.remarks,
        referenceTypeId: 1, // SR Type
        referenceId: item.srId || item.invStoreRequisitionId,
        referenceNo: item.refNo || item.srNo,
        referenceDetailId: item.id || item.srDetailId,
        warehouse_id: item.warehouseId,
        warehouse_name: item.warehouseName,
        rack_id: item.rackId,
        rack_name: item.rackName,
        category_id: item.categoryId,
        group_id: item.groupId,
        open_qty: item.quantity
      })
    }
  })
  ElMessage.success(`Integrated ${items.length} items from SR`)
}

// Watch for modal close to unselect Ref Type
watch(isSRModalOpen, (newVal) => {
  if (!newVal) form.ref_type = null
})

const handleSave = async (status) => {
  saving.value = true
  try {
    await store.saveIR(form)
    router.push('/issue-requisition-lists')
  } catch (err) {
    console.error('Save IR failed:', err)
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.ir-form {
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
  border: 1px solid #ccc; padding: 4px 6px; text-align: left; 
  background-color: var(--table-header-bg); color: var(--table-header-color); font-weight: 800; text-transform: uppercase;
}
.td { 
  border: 1px solid #eee; padding: 4px 6px; 
  background-color: var(--table-body-bg); color: var(--table-body-color);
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

