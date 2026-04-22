<template>
  <div class="mob pr-form pb-10">
    <!-- Action Header -->
    <div class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm border border-gray-200">
      <div class="flex items-center gap-3">
        <el-tooltip content="Back to PR List" placement="top">
          <el-button circle @click="$router.push('/purchase-requisition-lists')" size="small" class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
        </el-tooltip>
        <div>
          <h1 class="text-xl font-bold text-gray-800 tracking-tight">Purchase Requisition</h1>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Aman Group Inventory System</p>
        </div>
      </div>
      <div class="flex gap-2">
         <el-tooltip content="Save Requisition" placement="top">
          <el-button 
            v-if="isEdit"
            v-can:edit="'purchaseRequisitionTSMI'"
            size="small" 
            :loading="saving" 
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] shadow-sm" 
            @click="handleSave('Pending')"
          >Update</el-button>
          <el-button 
            v-else
            v-can:add="'purchaseRequisitionTSMI'"
            size="small" 
            :loading="saving" 
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] shadow-sm" 
            @click="handleSave('Pending')"
          >Save</el-button>
        </el-tooltip>
        <el-tooltip content="Cancel and Go Back" placement="top">
          <el-button size="small" class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] shadow-sm" @click="$router.push('/purchase-requisition-lists')">Cancel</el-button>
        </el-tooltip>
       
      </div>
    </div>

    <!-- Main Form Grid (Dense Screenshot Style - Refined) -->
    <div class="bg-[var(--form-header-bg)] p-4 rounded border border-gray-400 shadow-inner mb-4">
      <el-form :model="form" :rules="rules" ref="formRef" label-position="left" label-width="100px" size="small" class="dense-form">
        <el-row :gutter="20">
          <!-- Left Col -->
          <el-col :span="6">
            <el-form-item label="Ref No:" prop="pr_no">
              <el-input v-model="form.pr_no" readonly placeholder="PR-XXXX/XX" class="compact-input" />
            </el-form-item>
            <p v-if="store.errors?.pr_no" class="text-xs text-red-500 mt-1"> {{ store.errors.pr_no[0] }} </p>
            <el-form-item label="Department:">
              <el-select v-model="form.department_id" class="w-full" filterable>
                <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="Date:" prop="date">
              <el-date-picker v-model="form.date" type="date" class="!w-full" format="DD-MMM-YYYY" />
            </el-form-item>
            <p v-if="store.errors?.date" class="text-xs text-red-500 mt-1"> {{ store.errors.date[0] }} </p>
            <el-form-item label="Delivery Date:">
              <el-date-picker v-model="form.delivery_date" type="date" class="!w-full" format="DD-MMM-YYYY" />
            </el-form-item>
          </el-col>
          
          <!-- Mid Col -->
          <el-col :span="4">
            <el-form-item label="Veh No:">
              <el-input v-model="form.vehicle_no" class="compact-input" />
            </el-form-item>
            <div class="pl-[100px] py-1">
              <el-checkbox v-model="form.is_direct" label="Is Direct" />
            </div>
          </el-col>

          <!-- Remarks Col -->
          <el-col :span="8">
            <el-form-item label="Remarks:">
              <el-input v-model="form.remarks" type="textarea" :rows="4" placeholder="Enter remarks..." />
            </el-form-item>
          </el-col>

          <!-- Right Col -->
          <el-col :span="6">
            <el-form-item label="Doc. Status:" prop="status">
              <el-input v-model="form.status" readonly class="compact-input font-bold" />
            </el-form-item>
            <p v-if="store.errors?.status" class="text-xs text-red-500 mt-1"> {{ store.errors.status[0] }} </p>

            <el-form-item label="App. Status:">
              <el-input v-model="form.approval_status" readonly class="compact-input" />
            </el-form-item>
            <el-form-item label="Project:">
              <el-select v-model="form.project_id" class="w-full" filterable placeholder="--Select--">
                <el-option v-for="p in projects" :key="p.id" :label="p.name" :value="p.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="Cost Center:">
              <el-select v-model="form.cost_center_id" class="w-full" filterable placeholder="--Select--">
                <el-option v-for="c in costCenters" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Item List Inline Input (Screenshot Grid) -->
    <fieldset class="border border-blue-400 p-3 rounded mb-4 bg-white/50">
      <legend class="text-xs font-bold text-blue-800 px-2 uppercase bg-white border border-blue-400 rounded">Item List</legend>
      <el-form :model="itemForm" size="small" label-position="top" class="dense-item-form">
        <el-row :gutter="5">
          <el-col :span="6">
            <el-form-item label="Item Name">
              <el-select v-model="itemForm.item_id" filterable remote :remote-method="fetchItems" class="w-full" @change="onItemChange">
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
              <el-input v-model="itemForm.category_name" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Group">
              <el-input v-model="itemForm.group_name" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="Ware House">
              <el-select v-model="itemForm.warehouse_id" class="w-full">
                <el-option v-for="w in warehouses" :key="w.id" :label="w.name" :value="w.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Rack">
              <el-select v-model="itemForm.rack_id" class="w-full" placeholder="--Select--">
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
          <el-col :span="3">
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
            <el-form-item label="Priority">
              <el-select v-model="itemForm.priority" class="w-full">
                <el-option label="Low" value="Low" />
                <el-option label="Medium" value="Medium" />
                <el-option label="High" value="High" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Required Date">
              <div class="flex items-center gap-1">
                <el-checkbox v-model="itemForm.has_date" />
                <el-date-picker v-model="itemForm.required_date" type="date" size="small" class="!w-full" format="DD-MMM-YYYY" />
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="&nbsp;">
              <div class="flex gap-2">
                <el-tooltip content="Add Item to List" placement="top">
                  <el-button class="flex-1 !h-[24px] !font-black !bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 transition-all font-bold" @click="addItem">Add</el-button>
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
            <th class="th w-[120px]">Remarks</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, idx) in form.items" :key="idx" class="bg-white">
            <td class="td font-mono text-blue-600 bg-blue-50/30">{{ item.code }}</td>
            <td class="td">{{ item.item_name }}</td>
            <td class="td text-right font-mono">{{ Number(item.proposed_rate || 0).toFixed(10) }}</td>
            <td class="td text-center font-bold">{{ item.quantity }}</td>
            <td class="td text-center">{{ item.quantity }}</td>
            <td class="td text-center">{{ item.unit_name || 'Pcs' }}</td>
            <td class="td">{{ item.brand_origin }}</td>
            <td class="td text-center">{{ item.required_date }}</td>
            <td class="td">{{ item.warehouse_name }}</td>
            <td class="td text-center">
              <el-tooltip content="Remove Item" placement="top">
                <el-button
                  @click="removeItem(idx)"
                  type="danger"
                  size="small"
                  class="!w-6 !h-6 !p-0 !min-w-0 !bg-red-500 !border-none hover:!bg-red-600 !text-white !font-black !rounded shadow-sm transition-all"
                >
                  X
                </el-button>
              </el-tooltip>
            </td>
            <td class="td">{{ item.rack_name }}</td>
            <td class="td text-gray-500 italic">{{ item.item_remarks }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { usePRStore } from '@/stores/inventory/transaction/prStore'
import { ArrowLeft, Plus, RefreshRight } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import api from '@/plugins/axios'
import { useRoleStore } from '@/stores/user/setup/roleStore'
import { storeToRefs } from 'pinia' 
import { issueReturnRules } from '@/validation/Rules'


const router = useRouter()
const route = useRoute()
const store = usePRStore()

const isEdit = ref(false)
const saving = ref(false)
const items = ref([])
const warehouses = ref([{ id: 1, name: 'Admin Store' }, { id: 2, name: 'Main Store' }])
const racks = ref([{ id: 1, name: 'A1-01' }])
const departments = ref([{ id: 1, name: 'Admin' }, { id: 2, name: 'Production' }])
const projects = ref([])
const costCenters = ref([])
const rules = issueReturnRules

const form = reactive({
  id: null,
  pr_no: '',
  department_id: 1,
  date: dayjs().format('YYYY-MM-DD'),
  delivery_date: dayjs().format('YYYY-MM-DD'),
  vehicle_no: '',
  is_direct: false,
  remarks: '',
  status: 'Open',
  approval_status: '',
  project_id: null,
  cost_center_id: null,
  items: []
})

const itemForm = reactive({
  item_id: null,
  item_name: '',
  code: '',
  category_name: '',
  group_name: '',
  warehouse_id: 1,
  rack_id: null,
  quantity: 1,
  brand_origin: '',
  specification: '',
  item_remarks: '',
  last_purchase_price: '0.0000000000',
  proposed_rate: 0,
  unit_name: 'Pcs',
  current_stock: '0.0000',
  priority: 'Low',
  required_date: dayjs().format('YYYY-MM-DD'),
  has_date: true
})

onMounted(async () => {
  if (route.params.id) {
    isEdit.value = true
    const data = await store.fetchPR(route.params.id)
    Object.assign(form, data)
  }
})

const fetchItems = async (query) => {
  if (!query) return
  const res = await api.get('/inventory/items', { params: { search: query } })
  items.value = res.data.data
}

const onItemChange = (val) => {
  const selected = items.value.find(i => i.id === val)
  if (selected) {
    itemForm.item_name = selected.name
    itemForm.code = selected.code
    itemForm.category_name = selected.category_name || 'General'
    itemForm.group_name = selected.group_name || 'Standard'
    itemForm.unit_name = selected.unit_name || 'Pcs'
    itemForm.last_purchase_price = Number(selected.last_purchase_price || 0).toFixed(10)
    itemForm.current_stock = Number(selected.current_stock || 0).toFixed(4)
  }
}

const addItem = () => {
  if (!itemForm.item_id) return
  const warehouse = warehouses.value.find(w => w.id === itemForm.warehouse_id)
  const rack = racks.value.find(r => r.id === itemForm.rack_id)
  
  form.items.push({
    ...itemForm,
    warehouse_name: warehouse?.name || '',
    rack_name: rack?.name || '',
    required_date: itemForm.has_date ? dayjs(itemForm.required_date).format('DD/MM/YYYY') : ''
  })
  resetItemForm()
}

const removeItem = (idx) => form.items.splice(idx, 1)

const resetItemForm = () => {
  Object.assign(itemForm, {
    item_id: null,
    item_name: '',
    code: '',
    category_name: '',
    group_name: '',
    warehouse_id: 1,
    rack_id: null,
    quantity: 1,
    brand_origin: '',
    specification: '',
    item_remarks: '',
    last_purchase_price: '0.0000000000',
    proposed_rate: 0,
    unit_name: 'Pcs',
    current_stock: '0.0000',
    priority: 'Low',
    required_date: dayjs().format('YYYY-MM-DD'),
    has_date: true
  })
}

const formRef = ref(null)

const handleSave = async (status) => {
  saving.value = true
  try {
    form.status = status
    await store.savePR(form)
    router.push('/purchase-requisition-lists')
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

.dense-item-form :deep(.el-form-item) {
  margin-bottom: 0 !important;
}

.dense-item-form :deep(.el-form-item__label) {
  font-size: 10px !important;
  font-weight: 700 !important;
  padding-bottom: 0 !important;
  margin-bottom: -4px !important;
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
