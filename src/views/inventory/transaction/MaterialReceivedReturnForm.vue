<template>
  <div class="mob mrr-return-form pb-10">
    <!-- Action Header -->
    <div class="flex justify-between items-center mb-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div class="flex items-center gap-4">
        <div class="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100 text-indigo-600 shadow-sm">
          <el-icon class="text-3xl"><RefreshLeft /></el-icon>
        </div>
        <div>
          <h2 class="text-3xl font-black text-slate-800 tracking-tighter uppercase italic">Material Received Return</h2>
          <p class="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mt-1">Returned Shipments & Supplier Credits</p>
        </div>
      </div>
      <div class="flex gap-3">
        <el-tooltip content="Confirm and Save" placement="top">
          <el-button 
            v-if="isEdit"
            v-can:edit="'toolStripMenuItemReturnToParty'"
            class="!rounded-xl font-black uppercase tracking-widest text-[10px] px-8 !h-11 !bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 shadow-lg shadow-indigo-100 transition-all active:scale-95" 
            @click="handleSave" 
            :loading="store.submitting"
          >Update Registry</el-button>
          <el-button 
            v-else
            v-can:add="'toolStripMenuItemReturnToParty'"
            class="!rounded-xl font-black uppercase tracking-widest text-[10px] px-8 !h-11 !bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 shadow-lg shadow-indigo-100 transition-all active:scale-95" 
            @click="handleSave" 
            :loading="store.submitting"
          >Confirm Return</el-button>
        </el-tooltip>
        <el-tooltip content="Back to Registry" placement="top">
          <el-button @click="$router.push('/material-received-return-lists')" class="!rounded-xl font-bold uppercase tracking-widest text-[10px] px-6 !bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none hover:opacity-90 transition-all">
            Cancel
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Return Header Grid -->
    <div class="bg-[var(--form-header-bg)] p-6 rounded-2xl border border-gray-300 shadow-inner mb-6">
      <el-form :model="form" ref="formRef" label-position="top" size="small" class="dense-form">
        <el-row :gutter="20">
          <!-- Column 1 -->
          <el-col :span="6">
            <el-form-item label="Return Number">
              <el-input v-model="form.return_no" placeholder="Generating..." class="compact-input" readonly />
            </el-form-item>
            <el-form-item label="Return Date">
              <el-date-picker v-model="form.date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>

          <!-- Column 2 -->
          <el-col :span="6">
            <el-form-item label="Reference MRR No">
               <el-input v-model="form.mrr_ref" placeholder="MRR-1234/25" class="compact-input" />
            </el-form-item>
            <el-form-item label="Supplier">
              <el-select v-model="form.supplier_id" class="w-full" filterable placeholder="Select Supplier">
                <el-option v-for="s in suppliers" :key="s.id" :label="s.name" :value="s.id" />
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
            <el-form-item label="Return Remarks">
              <el-input v-model="form.remarks" type="textarea" :rows="3" placeholder="Reason for return..." class="premium-textarea" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Item Detail Editor -->
    <div class="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-6">
      <div class="p-4 bg-slate-50 border-b border-gray-100 flex items-center justify-between">
         <h3 class="font-black text-slate-700 uppercase tracking-widest text-[10px]">Add Return Materials</h3>
         <div class="flex gap-2">
            <el-button @click="addItem" class="!bg-indigo-600 !text-white !border-none !rounded-lg font-black uppercase text-[9px] px-4 !h-7 tracking-widest shadow-md shadow-indigo-100">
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
            <el-col :span="4">
              <el-form-item label="Warehouse">
                <el-select v-model="itemForm.warehouseId" class="w-full">
                  <el-option v-for="w in warehouses" :key="w.id" :label="w.name" :value="w.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="Return Qty">
                <el-input-number v-model="itemForm.quantity" :min="0.01" controls-position="right" class="!w-full" />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="Reason / Condition">
                <el-input v-model="itemForm.reason" placeholder="e.g. Damaged" class="compact-input" />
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
            <span class="w-1.5 h-6 bg-indigo-500 rounded-full"></span>
            <h3 class="font-black text-slate-700 uppercase tracking-widest text-xs">Returned Material Breakdown</h3>
         </div>
         <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total SKUs: {{ form.items.length }}</span>
      </div>
      
      <div class="max-h-[600px] overflow-auto custom-scrollbar">
        <table class="min-w-full border-collapse text-[11px]">
          <thead>
            <tr class="bg-slate-900 sticky top-0 z-10">
              <th class="ph-th w-[120px]">Material Code</th>
              <th class="ph-th text-left">Product Description</th>
              <th class="ph-th w-[100px] text-center">Unit</th>
              <th class="ph-th w-[120px] text-right">Return Qty</th>
              <th class="ph-th w-[150px]">Return Reason</th>
              <th class="ph-th w-[50px] text-center">X</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in form.items" :key="idx" 
                @click="editItem(idx)"
                class="hover:bg-indigo-50/50 transition-all border-b border-gray-50 last:border-none group cursor-pointer"
                :class="{
                  'bg-red-50': item.isRejected,
                  'bg-green-50/20': item.isApproved
                }">
              <td class="ph-td font-black text-indigo-700 font-mono tracking-tight">{{ item.code || item.itemCode }}</td>
              <td class="ph-td">
                <div class="flex flex-col">
                   <span class="font-black text-slate-800 uppercase tracking-tighter leading-tight">{{ item.name || item.item_name || item.itemName }}</span>
                   <span v-if="item.specification" class="text-[9px] text-gray-400 font-bold uppercase mt-0.5 italic">{{ item.specification }}</span>
                </div>
              </td>
              <td class="ph-td text-center text-gray-500 font-bold uppercase">{{ item.unitName || item.unit_name || 'Pcs' }}</td>
              <td class="ph-td text-right font-black text-indigo-600">{{ Number(item.quantity).toFixed(2) }}</td>
              <td class="ph-td font-bold text-slate-400 uppercase tracking-widest text-[9px] italic">
                {{ item.reason || item.remarks || '---' }}
              </td>
              <td class="ph-td text-center p-0">
                <el-button
                  v-if="!item.isApproved"
                  @click.stop="removeItem(idx)"
                  circle
                  size="small"
                  class="!bg-rose-50 !text-rose-400 !border-rose-100 hover:!bg-rose-100 hover:!text-rose-600 transition-all shadow-sm opacity-0 group-hover:opacity-100"
                >
                  <el-icon><Delete /></el-icon>
                </el-button>
                <el-icon v-else class="text-green-600 font-black"><Check /></el-icon>
              </td>
            </tr>
            <tr v-if="form.items.length === 0">
              <td colspan="6" class="ph-td text-center py-24 bg-slate-50/50 text-gray-400 italic font-black uppercase tracking-[0.3em]">
                No returned items added yet.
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
import { useMRRReturnStore } from '@/stores/inventory/transaction/mrrReturnStore'
import { RefreshLeft, Plus, Delete, ArrowLeft } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import api from '@/plugins/axios'
import { ElMessage } from 'element-plus'
import { showApiError } from '@/utils/errorHandler'
import Swal from 'sweetalert2'

const router = useRouter()
const route = useRoute()
const store = useMRRReturnStore()
const formRef = ref(null)
const isEdit = computed(() => !!route.params.id)

const suppliers = ref([])
const projects = ref([])
const warehouses = ref([])
const items = ref([])

const form = reactive({
  id: null,
  return_no: '',
  date: dayjs().format('YYYY-MM-DD'),
  mrr_ref: '',
  supplier_id: null,
  project_id: null,
  status: 'Pending',
  remarks: '',
  items: []
})

const itemForm = reactive({
  itemId: null,
  name: '',
  code: '',
  warehouseId: null,
  quantity: 1,
  reason: '',
  isApproved: false,
  isRejected: false
})

onMounted(async () => {
  fetchLookups()

  if (isEdit.value) {
    try {
      const data = await store.fetchReturn(route.params.id)
      if (data) {
        Object.assign(form, data)
        form.return_no = data.refNo || data.return_no
        form.date = data.returnDate || data.date
        form.items = (data.details || data.items || []).map(item => ({
          ...item,
          isApproved: !!(item.isApproved ?? item.IsApproved),
          isRejected: !!(item.isRejected ?? item.IsRejected)
        }))
      }
    } catch (e) {
      showApiError(e, 'Failed to load Return record')
      router.push('/material-received-return-lists')
    }
  } else {
    const nextNo = await store.generateReturnNo()
    if (nextNo) form.return_no = nextNo
  }
})

const fetchLookups = async () => {
    try {
        const [sups, pros, whs, prods] = await Promise.all([
            api.get('cmn-suppliers/lookup'),
            api.get('pms-projects/lookup'),
            api.get('inv-warehouses/lookup'),
            api.get('inv-items/search', { params: { PageSize: 100 } })
        ])
        suppliers.value = sups.data?.data || []
        projects.value = pros.data?.data || []
        warehouses.value = whs.data?.data || []
        items.value = prods.data?.data?.items || prods.data?.Data?.Items || []
    } catch (e) {
        console.error('Lookup fetch failed', e)
        showApiError(e, 'Failed to load lookups')
    }
}

const editingItemIndex = ref(null)

const onItemChange = (val) => {
    const item = items.value.find(i => i.id === val)
    if (item) {
        itemForm.name = item.name
        itemForm.code = item.code || item.itemCode
    }
}

const addItem = () => {
  if (!itemForm.itemId) return
  
  const row = { ...itemForm }
  if (editingItemIndex.value !== null) {
    form.items.splice(editingItemIndex.value, 1, row)
  } else {
    form.items.push(row)
  }
  resetItemForm()
}

const removeItem = (idx) => form.items.splice(idx, 1)

const editItem = (idx) => {
  const item = form.items[idx]
  if (!item) return

  // Rule 21: Block editing approved items
  if (item.isApproved) {
    ElMessage.warning("Approved item edit/delete করা যাবে না.")
    return
  }

  editingItemIndex.value = idx
  Object.assign(itemForm, {
    ...item,
    itemId: item.itemId || item.invItemId,
    isApproved: !!item.isApproved,
    isRejected: !!item.isRejected,
  })

  // Rule 22: Reset rejection flags when editing rejected item
  if (itemForm.isRejected) {
    itemForm.isApproved = false
    itemForm.isRejected = false
  }
}

const resetItemForm = () => {
  editingItemIndex.value = null
  Object.assign(itemForm, {
    itemId: null, name: '', code: '', warehouseId: null, quantity: 1, reason: '', isApproved: false, isRejected: false
  })
}

const handleSave = async () => {
  if (!form.items.length) {
    ElMessage.warning('Please add at least one item to the return registry')
    return
  }

  const result = await Swal.fire({
    title: 'Are you sure?',
    text: isEdit.value ? 'Are you sure you want to update this Material Receive Return data?' : 'Are you sure you want to save this Material Receive Return data?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes',
    cancelButtonText: 'No',
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33',
  })

  if (!result.isConfirmed) return

  try {
    const payload = {
        ...form,
        status: 0,
        refNo: form.return_no,
        returnDate: form.date,
        details: form.items.map(i => ({
            invItemId: i.itemId || i.id,
            wareHouseId: i.warehouseId || 1,
            returnedQuantity: i.quantity,
            reason: i.reason,
            isApproved: !!i.isApproved,
            isRejected: !!i.isRejected
        }))
    }

    await store.saveReturn(payload)
    router.push('/material-received-return-lists')
  } catch (err) {
    console.error('Save failed', err)
    showApiError(err, 'Failed to save Material Received Return')
  }
}
</script>

<style scoped>
.ph-th { 
    padding: 1rem; 
    font-size: 10px; 
    font-weight: 900; 
    color: #9ca3af; 
    text-transform: uppercase; 
    letter-spacing: 0.2em; 
    background-color: #0f172a; 
}
.ph-td { 
    padding: 1rem; 
    font-size: 11px; 
}

.custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }

.premium-textarea :deep(.el-textarea__inner) {
    border-radius: 0.75rem;
    background-color: #f8fafc;
    border-color: #e2e8f0;
    box-shadow: none;
    font-size: 12px;
}

.dense-item-form :deep(.el-form-item__label) {
    font-size: 10px;
    font-weight: 900;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: -0.05em;
    margin-bottom: 0.25rem;
}
</style>
