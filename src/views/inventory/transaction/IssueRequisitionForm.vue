<template>
  <div class="mob ir-form pb-10">
    <!-- Action Header (Premium Standard Style) -->
    <div class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm border border-gray-200">
      <div class="flex items-center gap-3">
        <el-button circle @click="$router.push('/issue-requisition-lists')" size="small">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
        <div>
          <h1 class="text-xl font-bold text-gray-800 tracking-tight">Issue Requisition (IR)</h1>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Departmental Stock Request</p>
        </div>
      </div>
      <div class="flex gap-2">
        <el-button size="small" type="primary" class="!bg-[#1e40af]" @click="handleSave('Submitted')" :loading="saving">Save</el-button>
        <el-button size="small" type="danger" plain class="legacy-btn" @click="$router.push('/issue-requisition-lists')">Cancel</el-button>
      </div>
    </div>

    <!-- IR Header Grid (bg-[#c0d5e8]) -->
    <div class="bg-[#c0d5e8] p-4 rounded border border-gray-400 shadow-inner mb-4">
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
      <legend class="text-xs font-bold text-blue-800 px-2 uppercase bg-white border border-blue-400 rounded">Item List</legend>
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
            <el-button type="primary" size="small" class="flex-1 !h-6 !font-black !bg-[#104ba9] !border-none" @click="addItem">Update</el-button>
            <el-button type="primary" size="small" class="flex-1 !h-6 !font-black !bg-[#104ba9] !border-none" @click="resetItemForm">Clear</el-button>
          </el-col>
        </el-row>
      </el-form>
    </fieldset>

    <!-- Detailed Table -->
    <div class="bg-white p-1 border border-gray-300 rounded shadow-sm">
      <div class="max-h-[400px] overflow-auto">
        <table class="min-w-full border-collapse text-[11px]">
          <thead class="bg-gray-100 font-bold select-none sticky top-0 z-10">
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
                <button @click="removeItem(idx)" class="bg-gray-200 hover:bg-red-500 hover:text-white px-2 rounded font-bold">X</button>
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
    <div class="bg-[#c0d5e8] p-4 rounded border border-gray-400 mt-2 shadow-inner">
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useIRStore } from '@/stores/inventory/transaction/irStore'
import { ArrowLeft, CaretRight } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import api from '@/plugins/axios'

const router = useRouter()
const route = useRoute()
const store = useIRStore()
const saving = ref(false)
const isEdit = computed(() => !!route.params.id)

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
  status: 'Close',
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
.ir-form { @apply bg-slate-50 p-2 min-h-screen font-sans; }
.dense-form :deep(.el-form-item) { @apply !mb-1; }
.dense-form :deep(.el-form-item__label) { @apply !text-[11px] !pb-0 !font-bold text-slate-700; }
.compact-input :deep(.el-input__inner) { @apply !h-6 !text-xs; }

.dense-item-form :deep(.el-form-item) { @apply !mb-0; }
.dense-item-form :deep(.el-form-item__label) { @apply !text-[10px] !font-black !pb-0 !mb-[-4px] uppercase text-slate-500 tracking-tighter; }

.th { 
  border: 1px solid #ccc; padding: 4px 6px; text-align: left; 
  background-color: #f3f4f6; color: #374151; font-weight: 800; text-transform: uppercase;
}
.td { border: 1px solid #eee; padding: 4px 6px; }

.legacy-btn { @apply !rounded-none !border-[#1e3a8a] !text-[#1e3a8a] font-bold hover:!bg-[#1e3a8a] hover:!text-white transition-colors min-w-[80px] shadow-sm; }

:deep(.el-input__wrapper) { @apply !shadow-none border border-slate-300 rounded-none; }
</style>
