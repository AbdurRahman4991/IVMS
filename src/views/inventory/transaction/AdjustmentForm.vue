<template>
  <div class="mob adjustment-form pb-10">
    <!-- Action Header -->
    <div class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm border border-gray-200">
      <div class="flex items-center gap-3">
        <el-tooltip content="Back to Adjustment List" placement="top">
          <el-button circle @click="$router.push('/adjustment-lists')" size="small" class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
        </el-tooltip>
        <div>
          <h1 class="text-xl font-bold text-gray-800 tracking-tight">Inventory Adjustment</h1>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Adjust Stock In/Out</p>
        </div>
      </div>
      <div class="flex gap-2">
        <el-tooltip content="Save Adjustment" placement="top">
          <el-button size="small" class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold" @click="handleSave('Completed')" :loading="saving">Save</el-button>
        </el-tooltip>
        <el-tooltip content="Discard changes" placement="top">
          <el-button size="small" class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] shadow-sm" @click="$router.push('/adjustment-lists')">Cancel</el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Header Grid -->
    <div class="bg-[var(--form-header-bg)] p-4 rounded border border-gray-400 shadow-inner mb-4">
      <el-form :model="form" :rules="rules" ref="formRef" label-position="left" label-width="110px" size="small" class="dense-form">
        <el-row :gutter="15">
          <!-- Column 1 -->
          <el-col :span="8">
            <el-form-item label="Adjustment No:" prop="adjustment_no">
              <el-input v-model="form.adjustment_no" placeholder="ADJ-1002" class="compact-input" readonly />
            </el-form-item>
            <p v-if="store.errors?.adjustment_no" class="text-xs text-red-500 mt-1"> {{ store.errors.adjustment_no[0] }} </p>
            <el-form-item label="Date:" prop="date">
              <el-date-picker v-model="form.date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" />
            </el-form-item>
            <p v-if="store.errors?.date" class="text-xs text-red-500 mt-1"> {{ store.errors.date[0] }} </p>
          </el-col>

          <!-- Column 2 -->
          <el-col :span="8">
            <el-form-item label="Type:">
              <el-select v-model="form.type" class="w-full" placeholder="--Select--">
                <el-option label="Stock In" value="Stock In" />
                <el-option label="Stock Out" value="Stock Out" />
              </el-select>
            </el-form-item>
            <el-form-item label="Remarks:">
              <el-input v-model="form.remarks" type="textarea" :rows="2" />
            </el-form-item>
          </el-col>

          <!-- Column 3 -->
          <el-col :span="8">
             <el-form-item label="Status:" prop="status">
              <el-select v-model="form.status" class="w-full" size="small">
                 <el-option label="Pending" value="Pending" />
                 <el-option label="Completed" value="Completed" />
              </el-select>
            </el-form-item>
            <p v-if="store.errors?.status" class="text-xs text-red-500 mt-1"> {{ store.errors.status[0] }} </p>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Item List Inline Input -->
    <fieldset class="border border-blue-400 p-3 rounded mb-4 bg-white/50">
      <legend class="px-1">
        <span class="item-list-header">
          <span class="item-list-title-box text-xs font-bold text-blue-800 uppercase bg-white border border-blue-400 rounded">Adjustment Items</span>
          <span class="reference-type-box bg-white border border-blue-400 rounded">
            <span class="legend-reference-label">Ref Type</span>
            <el-select v-model="form.ref_type" class="reference-type-select" placeholder="--Select--" size="small">
              <el-option label="Stock Adjustment" value="Stock Adjustment" />
            </el-select>
          </span>
        </span>
      </legend>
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
            <el-form-item label="System Qty">
              <el-input-number v-model="itemForm.system_qty" :min="0" controls-position="right" class="!w-full" />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Physical Qty">
              <el-input-number v-model="itemForm.physical_qty" :min="0" controls-position="right" class="!w-full" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="Reason">
               <el-input v-model="itemForm.reason" placeholder="e.g. Expired/Found" />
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
              <th class="th w-[100px] text-right">System Qty</th>
              <th class="th w-[100px] text-right">Physical Qty</th>
              <th class="th w-[100px] text-right">Adjusted Qty</th>
              <th class="th min-w-[200px]">Reason</th>
              <th class="th w-[30px] text-center">X</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in form.items" :key="idx" class="hover:bg-blue-50">
              <td class="td text-center"><el-icon><CaretRight /></el-icon></td>
              <td class="td font-bold text-slate-700">{{ item.item_name }}</td>
              <td class="td text-center font-bold text-blue-700 bg-blue-50/30">{{ item.code }}</td>
              <td class="td text-right font-semibold">{{ Number(item.system_qty).toFixed(2) }}</td>
              <td class="td text-right font-bold text-green-700">{{ Number(item.physical_qty).toFixed(2) }}</td>
              <td class="td text-right font-bold text-red-600">{{ Number(item.physical_qty - item.system_qty).toFixed(2) }}</td>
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
              <td colspan="8" class="td text-center text-gray-400 py-20 bg-gray-50 italic font-bold">No adjusted items added yet.</td>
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
import { useAdjustmentStore } from '@/stores/inventory/transaction/adjustmentStore'
import { ArrowLeft, CaretRight } from '@element-plus/icons-vue'

// validtion rules 
import { storeToRefs } from 'pinia' 
import { issueReturnRules } from '@/validation/Rules'


const router = useRouter()
const route = useRoute()
const store = useAdjustmentStore()
const saving = ref(false)
const isEdit = computed(() => !!route.params.id)

//validation rules
const rules = issueReturnRules

const form = reactive({
  id: null,
  adjustment_no: 'ADJ-1002',
  date: new Date().toISOString().split('T')[0],
  type: 'Stock In',
  ref_type: 'Stock Adjustment',
  status: 'Pending',
  remarks: '',
  items: []
})

const itemForm = reactive({
  item_name: '',
  code: '',
  system_qty: 0,
  physical_qty: 0,
  reason: ''
})

onMounted(async () => {
  if (isEdit.value) {
    const data = await store.fetchAdjustment(route.params.id)
    if (data) Object.assign(form, data)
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
    item_name: '', code: '', system_qty: 0, physical_qty: 0, reason: ''
  })
}

const formRef = ref(null)
const handleSave = async (status) => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) {
      console.log('Validation failed')
      return
    }

    saving.value = true
    try {
      form.status = status || form.status
      await store.saveAdjustment(form)
      router.push('/adjustment-lists')
    } catch (err) {
      console.error('Save Adjustment failed:', err)
    } finally {
      saving.value = false
    }
  })
}

// const handleSave = async (status) => {
//   saving.value = true
//   try {
//     form.status = status || form.status
//     await store.saveAdjustment(form)
//     router.push('/adjustment-lists')
//   } catch (err) {
//     console.error('Save Adjustment failed:', err)
//   } finally {
//     saving.value = false
//   }
// }
</script>

<style scoped>
.adjustment-form {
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
</style>
