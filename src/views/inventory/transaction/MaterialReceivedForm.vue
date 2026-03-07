<template>
  <div class="mob mrr-form pb-10">
    <!-- Action Header -->
    <div class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm border border-gray-200">
      <div class="flex items-center gap-3">
        <el-button circle @click="$router.push('/material-received-lists')" size="small"><el-icon><ArrowLeft /></el-icon></el-button>
        <div>
          <h1 class="text-xl font-bold text-gray-800 tracking-tight">{{ isEdit ? 'Edit' : 'New' }} Material Received Report (MRR)</h1>
          <p class="text-[10px] font-bold text-orange-500 uppercase tracking-widest">Incoming Goods Validation</p>
        </div>
      </div>
      <div class="flex gap-2">
        <el-button size="small" @click="$router.push('/material-received-lists')">Cancel</el-button>
        <el-button size="small" type="primary" @click="handleSave('Received')" :loading="saving">{{ isEdit ? 'Update' : 'Confirm' }} Goods Receipt</el-button>
      </div>
    </div>

    <!-- MRR Header Grid -->
    <div class="bg-[#fde6d2] p-4 rounded border border-orange-200 shadow-inner mb-4">
      <el-form :model="form" label-position="left" label-width="110px" size="small" class="dense-form">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="MRR Number:">
              <el-input v-model="form.mrr_no" readonly placeholder="Auto-gen" />
            </el-form-item>
            <el-form-item label="Date:">
              <el-date-picker v-model="form.date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="Ref (PO):">
              <el-select v-model="form.po_id" class="w-full" filterable placeholder="Select Linked PO">
                <el-option v-for="po in pos" :key="po.id" :label="po.po_no" :value="po.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="Challan No:">
              <el-input v-model="form.challan_no" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="Gate Entry:">
              <el-input v-model="form.gate_entry_no" />
            </el-form-item>
            <el-form-item label="Vehicle No:">
              <el-input v-model="form.vehicle_no" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="Remarks:">
              <el-input v-model="form.remarks" type="textarea" :rows="2" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Item Entry Grid -->
    <fieldset class="border border-orange-300 p-3 rounded mb-4 bg-white/60">
      <legend class="text-[10px] font-black text-orange-700 px-3 py-0.5 uppercase bg-orange-50 border border-orange-300 rounded-full tracking-widest">Entry Lines</legend>
      <el-form :model="itemForm" size="small" label-position="top" class="dense-item-form">
        <el-row :gutter="5">
          <el-col :span="6">
            <el-form-item label="Material Description">
              <el-select v-model="itemForm.item_id" filterable class="w-full" @change="onItemChange">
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
            <el-form-item label="PO Qty">
              <el-input v-model="itemForm.po_qty" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Received Qty">
              <el-input-number v-model="itemForm.quantity" :min="1" controls-position="right" class="!w-full" />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Reject Qty">
              <el-input-number v-model="itemForm.rejected_qty" :min="0" controls-position="right" class="!w-full" />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Unit">
              <el-input v-model="itemForm.unit_name" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="&nbsp;">
              <div class="flex gap-1">
                <el-button type="primary" size="small" class="flex-1 !font-black" @click="addItem">ADD ITEM</el-button>
                <el-button type="warning" plain size="small" class="flex-1 !font-black" @click="resetItemForm">CLEAR</el-button>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </fieldset>

    <!-- Detailed Table -->
    <div class="overflow-x-auto border border-orange-100 rounded shadow-sm">
      <table class="min-w-full border-collapse text-xs">
        <thead class="bg-slate-800 text-white font-bold">
          <tr>
            <th class="th w-[50px] text-center">SL</th>
            <th class="th">Material</th>
            <th class="th w-[100px] text-center">PO Qty</th>
            <th class="th w-[100px] text-center">Received</th>
            <th class="th w-[100px] text-center">Rejected</th>
            <th class="th w-[80px] text-center">Unit</th>
            <th class="th w-[150px]">Remarks</th>
            <th class="th w-[60px] text-center">X</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, idx) in form.items" :key="idx" class="bg-white">
            <td class="td text-center border-r border-orange-50 font-bold text-gray-400">{{ idx + 1 }}</td>
            <td class="td">
               <span class="font-black text-slate-700">{{ item.item_name }}</span>
               <span class="block text-[9px] text-blue-500 font-bold uppercase tracking-tighter">{{ item.code }}</span>
            </td>
            <td class="td text-center font-bold text-gray-400">{{ item.po_qty }}</td>
            <td class="td text-center font-black text-orange-600 bg-orange-50/20">{{ item.quantity }}</td>
            <td class="td text-center text-red-500">{{ item.rejected_qty }}</td>
            <td class="td text-center uppercase font-bold text-gray-400">{{ item.unit_name }}</td>
            <td class="td text-gray-500 italic">{{ item.item_remarks }}</td>
            <td class="td text-center">
              <el-button size="small" type="danger" link @click="removeItem(idx)"><el-icon><Delete /></el-icon></el-button>
            </td>
          </tr>
          <tr v-if="form.items.length === 0">
            <td colspan="8" class="td text-center text-gray-400 py-16 bg-gray-50 italic">No records found.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useMRRStore } from '@/stores/inventory/transaction/mrrStore'
import { ArrowLeft, Plus, Delete } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const router = useRouter()
const route = useRoute()
const store = useMRRStore()
const saving = ref(false)
const isEdit = computed(() => !!route.params.id)

const form = reactive({
  id: null,
  mrr_no: '',
  date: dayjs().format('YYYY-MM-DD'),
  po_id: null,
  challan_no: '',
  gate_entry_no: '',
  vehicle_no: '',
  remarks: '',
  status: 'Pending',
  items: []
})

const itemForm = reactive({
  item_id: null,
  item_name: '',
  code: '',
  po_qty: 0,
  quantity: 0,
  rejected_qty: 0,
  unit_name: '',
  item_remarks: ''
})

const items = ref([{ id: 1, name: 'Sample Item', code: 'ITM-001', unit_name: 'Pcs' }])
const pos = ref([{ id: 1, po_no: 'PO-2025/001' }])

onMounted(async () => {
  if (isEdit.value) {
    const data = await store.fetchMRR(route.params.id)
    if (data) {
      Object.assign(form, data)
    }
  }
})

const onItemChange = (val) => {
  const s = items.value.find(i => i.id === val)
  if (s) { 
    itemForm.item_name = s.name 
    itemForm.code = s.code 
    itemForm.unit_name = s.unit_name || 'Pcs'
    itemForm.po_qty = s.po_qty || 100
  }
}

const addItem = () => { if (!itemForm.item_id) return; form.items.push({ ...itemForm }); resetItemForm() }
const removeItem = (idx) => form.items.splice(idx, 1)

const resetItemForm = () => {
  Object.assign(itemForm, {
    item_id: null,
    item_name: '',
    code: '',
    po_qty: 0,
    quantity: 0,
    rejected_qty: 0,
    unit_name: '',
    item_remarks: ''
  })
}

const handleSave = async (status) => { 
  saving.value = true
  try {
    form.status = status || form.status
    await store.saveMRR(form)
    router.push('/material-received-lists')
  } catch (err) {
    console.error('Save MRR failed:', err)
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.mrr-form { @apply bg-[#fffbf9] p-3 min-h-screen font-sans; }
.dense-form :deep(.el-form-item) { @apply !mb-1.5; }
.dense-form :deep(.el-form-item__label) { @apply !text-[11px] !pb-0 !font-bold text-orange-800/60; }
.dense-item-form :deep(.el-form-item) { @apply !mb-0; }
.dense-item-form :deep(.el-form-item__label) { @apply !text-[10px] !font-black !pb-0 !mb-[-4px] uppercase text-orange-400; }
.th { border: 1px solid #1e293b; padding: 6px; text-align: left; }
.td { border: 1px solid #f973161a; padding: 6px; }
</style>
