<template>
  <div class="mob mrr-form pb-10">
    <!-- Action Header -->
    <div class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm border border-gray-200">
      <div class="flex items-center gap-3">
        <el-tooltip content="Back to MRR List" placement="top">
          <el-button circle @click="$router.push('/material-received-return-lists')" size="small" class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
        </el-tooltip>
        <div>
          <h1 class="text-xl font-bold text-gray-800 tracking-tight">Material Received Return</h1>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Return Goods to Supplier</p>
        </div>
      </div>
      <div class="flex gap-2">
        <el-tooltip content="Save Return" placement="top">
          <el-button 
            v-if="isEdit"
            v-can:edit="'toolStripMenuItemReturnToParty'"
            size="small" 
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold font-bold shadow-sm" 
            @click="handleSave('Completed')" 
            :loading="saving"
          >Update</el-button>
          <el-button 
            v-else
            v-can:add="'toolStripMenuItemReturnToParty'"
            size="small" 
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold font-bold shadow-sm" 
            @click="handleSave('Completed')" 
            :loading="saving"
          >Save</el-button>
        </el-tooltip>
        <el-tooltip content="Discard changes" placement="top">
          <el-button size="small" class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] shadow-sm" @click="$router.push('/material-received-return-lists')">Cancel</el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Header Grid -->
    <div class="bg-[var(--form-header-bg)] p-4 rounded border border-gray-400 shadow-inner mb-4">
      <el-form :model="form" label-position="left" label-width="110px" size="small" class="dense-form">
        <el-row :gutter="15">
          <!-- Column 1 -->
          <el-col :span="8">
            <el-form-item label="Return No:">
              <el-input v-model="form.return_no" placeholder="MRR-RET-1001" class="compact-input" readonly />
            </el-form-item>
            <el-form-item label="Date:">
              <el-date-picker v-model="form.date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" />
            </el-form-item>
            <el-form-item label="Reference MRR:">
              <el-input v-model="form.mrr_ref" class="compact-input" placeholder="Enter MRR No" />
            </el-form-item>
          </el-col>

          <!-- Column 2 -->
          <el-col :span="8">
            <el-form-item label="Supplier:">
              <el-select v-model="form.supplier_id" class="w-full" filterable placeholder="Select Supplier">
                <el-option v-for="s in suppliers" :key="s.id" :label="s.name" :value="s.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="Contact Person:">
              <el-input v-model="form.contact_person" class="compact-input" />
            </el-form-item>
            <el-form-item label="Remarks:">
              <el-input v-model="form.remarks" type="textarea" :rows="2" />
            </el-form-item>
          </el-col>

          <!-- Column 3 -->
          <el-col :span="8">
             <el-form-item label="Status:">
              <el-select v-model="form.status" class="w-full" size="small">
                 <el-option label="Pending" value="Pending" />
                 <el-option label="Completed" value="Completed" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Item List Inline Input -->
    <fieldset class="border border-blue-400 p-3 rounded mb-4 bg-white/50">
      <legend class="text-xs font-bold text-blue-800 px-2 uppercase bg-white border border-blue-400 rounded">Return Items</legend>
      <el-form :model="itemForm" size="small" label-position="top" class="dense-item-form">
        <el-row :gutter="5">
          <el-col :span="6">
            <el-form-item label="Item Name">
              <el-select v-model="itemForm.item_name" class="w-full" placeholder="-Select-">
                <el-option label="Item A" value="Item A" />
                <el-option label="Item B" value="Item B" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Code">
              <el-input v-model="itemForm.code" />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Return Qty">
              <el-input-number v-model="itemForm.returned_qty" :min="1" controls-position="right" class="!w-full" />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Unit Price">
              <el-input v-model="itemForm.unit_price" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="Reason">
               <el-input v-model="itemForm.reason" placeholder="e.g. Damaged" />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="&nbsp;">
              <div class="flex gap-2">
                <el-tooltip content="Add Item to List" placement="top">
                  <el-button class="flex-1 !h-[24px] !font-black !bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] !border-none hover:opacity-90 transition-all font-bold" @click="addItem">Add</el-button>
                </el-tooltip>
                <el-tooltip content="Clear Inputs" placement="top">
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
              <th class="th w-[30px]"></th>
              <th class="th">Item Name</th>
              <th class="th w-[100px]">Code</th>
              <th class="th w-[80px] text-right">Return Qty</th>
              <th class="th w-[80px] text-right">Unit Price</th>
              <th class="th min-w-[150px]">Reason</th>
              <th class="th w-[30px] text-center">X</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in form.items" :key="idx" class="hover:bg-blue-50">
              <td class="td text-center"><el-icon><CaretRight /></el-icon></td>
              <td class="td font-bold text-blue-700 bg-blue-50/30">{{ item.item_name }}</td>
              <td class="td text-center">{{ item.code }}</td>
              <td class="td text-right">{{ Number(item.returned_qty).toFixed(2) }}</td>
              <td class="td text-right">{{ Number(item.unit_price || 0).toFixed(2) }}</td>
              <td class="td">{{ item.reason }}</td>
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
            </tr>
            <tr v-if="form.items.length === 0">
              <td colspan="7" class="td text-center text-gray-400 py-20 bg-gray-50 italic font-bold">No items added to return.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useMRRReturnStore } from '@/stores/inventory/transaction/mrrReturnStore'
import { ArrowLeft, CaretRight } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const store = useMRRReturnStore()
const saving = ref(false)
const isEdit = computed(() => !!route.params.id)

const suppliers = ref([{ id: 1, name: 'ACI Limited' }, { id: 2, name: 'Standard Suppliers' }])

const form = reactive({
  id: null,
  return_no: 'MRR-RET-1002',
  date: new Date().toISOString().split('T')[0],
  mrr_ref: '',
  supplier_id: null,
  contact_person: '',
  status: 'Pending',
  remarks: '',
  items: []
})

const itemForm = reactive({
  item_name: '',
  code: '',
  returned_qty: 1,
  unit_price: 0,
  reason: ''
})

onMounted(async () => {
  if (isEdit.value) {
    const data = await store.fetchReturn(route.params.id)
    if (data) {
      Object.assign(form, data)
    }
  }
})

const addItem = () => {
  if (!itemForm.item_name) return
  form.items.push({ ...itemForm })
  resetItemForm()
}

const removeItem = (idx) => form.items.splice(idx, 1)

const resetItemForm = () => {
  Object.assign(itemForm, {
    item_name: '', code: '', returned_qty: 1, unit_price: 0, reason: ''
  })
}

const handleSave = async (status) => { 
  saving.value = true
  try {
    form.status = status || form.status
    await store.saveReturn(form)
    router.push('/material-received-return-lists')
  } catch (err) {
    console.error('Save MRR Return failed:', err)
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.mrr-form {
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
.td { border: 1px solid #eee; padding: 4px 6px; }

:deep(.el-input__wrapper) {
  box-shadow: none !important;
  border: 1px solid #cbd5e1 !important;
  border-radius: 0 !important;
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

