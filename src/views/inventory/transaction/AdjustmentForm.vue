<template>
  <div class="mob adjustment-form pb-10">
    <!-- Action Header -->
    <div class="flex justify-between items-center mb-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div class="flex items-center gap-4">
        <div class="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center border border-amber-100 text-amber-600 shadow-sm">
          <el-icon class="text-3xl"><Operation /></el-icon>
        </div>
        <div>
          <h2 class="text-3xl font-black text-slate-800 tracking-tighter uppercase italic">Inventory Adjustment</h2>
          <p class="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mt-1">Stock Correction & Quantity Normalization</p>
        </div>
      </div>
      <div class="flex gap-3">
        <el-tooltip content="Confirm and Save" placement="top">
          <el-button 
            v-if="isEdit"
            v-can:edit="'stockAdjustmentToolStripMenuItem'"
            class="!rounded-xl font-black uppercase tracking-widest text-[10px] px-8 !h-11 !bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 shadow-lg shadow-amber-100 transition-all active:scale-95" 
            @click="handleSave" 
            :loading="store.submitting"
          >Update Registry</el-button>
          <el-button 
            v-else
            v-can:add="'stockAdjustmentToolStripMenuItem'"
            class="!rounded-xl font-black uppercase tracking-widest text-[10px] px-8 !h-11 !bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 shadow-lg shadow-amber-100 transition-all active:scale-95" 
            @click="handleSave" 
            :loading="store.submitting"
          >Confirm Adjustment</el-button>
        </el-tooltip>
        <el-tooltip content="Back to Registry" placement="top">
          <el-button @click="$router.push('/adjustment-lists')" class="!rounded-xl font-bold uppercase tracking-widest text-[10px] px-6 !bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none hover:opacity-90 transition-all">
            Cancel
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Adjustment Header Grid -->
    <div class="bg-[var(--form-header-bg)] p-6 rounded-2xl border border-gray-300 shadow-inner mb-6">
      <el-form :model="form" ref="formRef" label-position="top" size="small" class="dense-form">
        <el-row :gutter="20">
          <!-- Column 1 -->
          <el-col :span="6">
            <el-form-item label="Adjustment Number">
              <el-input v-model="form.adjustment_no" placeholder="Generating..." class="compact-input" readonly />
            </el-form-item>
            <el-form-item label="Adjustment Date">
              <el-date-picker v-model="form.date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>

          <!-- Column 2 -->
          <el-col :span="6">
            <el-form-item label="Adjustment Type">
              <el-select v-model="form.type" class="w-full" placeholder="Select Type">
                <el-option label="Stock In" value="Stock In" />
                <el-option label="Stock Out" value="Stock Out" />
              </el-select>
            </el-form-item>
             <el-form-item label="Cost Center (Optional)">
              <el-select v-model="form.cost_center_id" class="w-full" filterable placeholder="Select Cost Center">
                <el-option v-for="c in costCenters" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
          </el-col>

          <!-- Column 3 -->
          <el-col :span="6">
            <el-form-item label="Status">
              <el-select v-model="form.status" class="w-full">
                <el-option label="Pending" value="Pending" />
                <el-option label="Completed" value="Completed" />
              </el-select>
            </el-form-item>
            <el-form-item label="Project (Optional)">
              <el-select v-model="form.project_id" class="w-full" filterable placeholder="Select Project">
                <el-option v-for="p in projects" :key="p.id" :label="p.name" :value="p.id" />
              </el-select>
            </el-form-item>
          </el-col>

          <!-- Column 4 -->
          <el-col :span="6">
            <el-form-item label="Official Remarks">
              <el-input v-model="form.remarks" type="textarea" :rows="3" placeholder="Reason for adjustment..." class="premium-textarea" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Item Detail Editor -->
    <div class="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-6">
      <div class="p-4 bg-slate-50 border-b border-gray-100 flex items-center justify-between">
         <h3 class="font-black text-slate-700 uppercase tracking-widest text-[10px]">Add Adjustment Materials</h3>
         <div class="flex gap-2">
            <el-button @click="addItem" class="!bg-amber-600 !text-white !border-none !rounded-lg font-black uppercase text-[9px] px-4 !h-7 tracking-widest shadow-md shadow-amber-100">
               Add SKU
            </el-button>
            <el-button @click="resetItemForm" class="!rounded-lg font-bold uppercase text-[9px] px-4 !h-7 tracking-widest">
               Clear
            </el-button>
         </div>
      </div>
      <div class="p-6">
        <el-form :model="itemForm" size="small" label-position="top" class="dense-item-form">
          <el-row :gutter="15">
            <el-col :span="8">
              <el-form-item label="Material Selection">
                <el-select v-model="itemForm.itemId" class="w-full" filterable placeholder="Search product..." @change="onItemChange">
                  <el-option v-for="i in items" :key="i.id" :label="i.name" :value="i.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="Code">
                <el-input v-model="itemForm.code" readonly class="compact-input" />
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
              <el-form-item label="Reason / Observation">
                <el-input v-model="itemForm.reason" placeholder="e.g. Expired" class="compact-input" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
    </div>

    <!-- Detailed Table -->
    <div class="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-6">
      <div class="p-6 border-b border-gray-50 flex items-center justify-between bg-slate-50/50">
         <div class="flex items-center gap-2">
            <span class="w-1.5 h-6 bg-amber-500 rounded-full"></span>
            <h3 class="font-black text-slate-700 uppercase tracking-widest text-xs">Adjustment Material Breakdown</h3>
         </div>
         <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total SKUs: {{ form.items.length }}</span>
      </div>
      
      <div class="max-h-[600px] overflow-auto custom-scrollbar">
        <table class="min-w-full border-collapse">
          <thead>
            <tr class="bg-slate-900 sticky top-0 z-10">
              <th class="ph-th w-[120px]">Material Code</th>
              <th class="ph-th text-left">Product Description</th>
              <th class="ph-th w-[100px] text-right">System Qty</th>
              <th class="ph-th w-[100px] text-right text-emerald-400">Physical Qty</th>
              <th class="ph-th w-[100px] text-right text-rose-400">Variance</th>
              <th class="ph-th w-[150px]">Adjustment Reason</th>
              <th class="ph-th w-[50px] text-center">X</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in form.items" :key="idx" class="hover:bg-amber-50/50 transition-all border-b border-gray-50 last:border-none group">
              <td class="ph-td font-black text-amber-700 font-mono tracking-tight">{{ item.code }}</td>
              <td class="ph-td">
                <div class="flex flex-col">
                   <span class="font-black text-slate-800 uppercase tracking-tighter leading-tight">{{ item.name || item.item_name }}</span>
                   <span v-if="item.specification" class="text-[9px] text-gray-400 font-bold uppercase mt-0.5 italic">{{ item.specification }}</span>
                </div>
              </td>
              <td class="ph-td text-right font-bold text-gray-400">{{ Number(item.system_qty).toFixed(2) }}</td>
              <td class="ph-td text-right font-black text-emerald-600">{{ Number(item.physical_qty).toFixed(2) }}</td>
              <td class="ph-td text-right font-black text-rose-600">{{ Number(item.physical_qty - item.system_qty).toFixed(2) }}</td>
              <td class="ph-td font-bold text-slate-400 uppercase tracking-widest text-[9px] italic">
                {{ item.reason || '---' }}
              </td>
              <td class="ph-td text-center p-0">
                <el-button
                  @click="removeItem(idx)"
                  circle
                  size="small"
                  class="!bg-rose-50 !text-rose-400 !border-rose-100 hover:!bg-rose-100 hover:!text-rose-600 transition-all shadow-sm opacity-0 group-hover:opacity-100"
                >
                  <el-icon><Delete /></el-icon>
                </el-button>
              </td>
            </tr>
            <tr v-if="form.items.length === 0">
              <td colspan="7" class="ph-td text-center py-24 bg-slate-50/50 text-gray-400 italic font-black uppercase tracking-[0.3em]">
                No adjusted items added yet.
              </td>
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
import { Operation, Plus, Delete, ArrowLeft } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import api from '@/plugins/axios'
import { ElMessage } from 'element-plus'
import { showApiError } from '@/utils/errorHandler'

const router = useRouter()
const route = useRoute()
const store = useAdjustmentStore()
const formRef = ref(null)
const isEdit = computed(() => !!route.params.id)

const costCenters = ref([])
const projects = ref([])
const warehouses = ref([])
const items = ref([])

const form = reactive({
  id: null,
  adjustment_no: '',
  date: dayjs().format('YYYY-MM-DD'),
  type: 'Stock In',
  cost_center_id: null,
  project_id: null,
  status: 'Pending',
  remarks: '',
  items: []
})

const itemForm = reactive({
  itemId: null,
  name: '',
  code: '',
  system_qty: 0,
  physical_qty: 0,
  reason: ''
})

onMounted(async () => {
  fetchLookups()

  if (isEdit.value) {
    try {
      const data = await store.fetchAdjustment(route.params.id)
      if (data) {
        Object.assign(form, data)
        // Map fields
        form.adjustment_no = data.refNo || data.adjustment_no
        form.date = data.adjustmentDate || data.date
        form.items = data.details || data.items || []
      }
    } catch (e) {
      showApiError(e, 'Failed to load Adjustment record')
      router.push('/adjustment-lists')
    }
  } else {
    const nextNo = await store.generateAdjustmentNo()
    if (nextNo) form.adjustment_no = nextNo
  }
})

const fetchLookups = async () => {
    try {
        const [centers, pros, whs, prods] = await Promise.all([
            api.get('anf-cost-centers/lookup'),
            api.get('pms-projects/lookup'),
            api.get('inv-warehouses/lookup'),
            api.get('inv-items/search', { params: { PageSize: 100 } })
        ])
        costCenters.value = centers.data?.data || []
        projects.value = pros.data?.data || []
        warehouses.value = whs.data?.data || []
        items.value = prods.data?.data?.items || prods.data?.Data?.Items || []
    } catch (e) {
        console.error('Lookup fetch failed', e)
        showApiError(e, 'Failed to load lookups')
    }
}

const onItemChange = (val) => {
    const item = items.value.find(i => i.id === val)
    if (item) {
        itemForm.name = item.name
        itemForm.code = item.code || item.itemCode
    }
}

const addItem = () => {
  if (!itemForm.itemId) return
  form.items.push({ ...itemForm })
  resetItemForm()
}

const removeItem = (idx) => form.items.splice(idx, 1)

const resetItemForm = () => {
  Object.assign(itemForm, {
    itemId: null, name: '', code: '', system_qty: 0, physical_qty: 0, reason: ''
  })
}

const handleSave = async () => {
  if (!form.items.length) {
    ElMessage.warning('Please add at least one item to the adjustment registry')
    return
  }

  try {
    const payload = {
        ...form,
        refNo: form.adjustment_no,
        adjustmentDate: form.date,
        details: form.items.map(i => ({
            invItemId: i.itemId || i.id,
            wareHouseId: i.warehouseId || 1,
            systemQuantity: i.system_qty,
            physicalQuantity: i.physical_qty,
            reason: i.reason
        }))
    }

    await store.saveAdjustment(payload)
    router.push('/adjustment-lists')
  } catch (err) {
    console.error('Save failed', err)
    showApiError(err, 'Failed to save Adjustment')
  }
}
</script>

<style scoped>
.ph-th { @apply !py-4 !px-4 !text-[10px] !font-black !text-gray-400 !uppercase !tracking-[0.2em] !bg-slate-900; }
.ph-td { @apply !py-4 !px-4 !text-[11px]; }

.custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }

.premium-textarea :deep(.el-textarea__inner) {
    @apply !rounded-xl !bg-slate-50 !border-slate-200 shadow-none !text-[12px];
}

.dense-item-form :deep(.el-form-item__label) {
    @apply !text-[10px] !font-black !text-slate-400 !uppercase !tracking-tighter !mb-1;
}
</style>
