<template>
  <div class="mob sr-form pb-10">
    <!-- Action Header -->
    <div class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm border border-gray-200">
      <div class="flex items-center gap-3">
        <el-button circle @click="$router.push('/store-received-lists')" size="small"><el-icon><ArrowLeft /></el-icon></el-button>
        <div>
          <h1 class="text-xl font-bold text-gray-800 tracking-tight text-emerald-800">Store Received (SR)</h1>
          <p class="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Final Inventory Placement</p>
        </div>
      </div>
      <div class="flex gap-2">
        <el-button size="small" @click="$router.push('/store-received-lists')">Cancel</el-button>
        <el-button size="small" type="success" @click="handleSave('Stored')" :loading="saving">Finalize Storage</el-button>
      </div>
    </div>

    <!-- SR Header Grid -->
    <div class="bg-[#ecfdf5] p-4 rounded border border-emerald-200 shadow-inner mb-4">
      <el-form :model="form" label-position="left" label-width="110px" size="small" class="dense-form">
        <el-row :gutter="20">
          <el-col :span="6">
             <el-form-item label="SR Number:">
                <el-input v-model="form.sr_no" readonly placeholder="Auto-gen" />
             </el-form-item>
             <el-form-item label="Date:">
                <el-date-picker v-model="form.date" type="date" class="!w-full" format="DD-MMM-YYYY" />
             </el-form-item>
          </el-col>
          <el-col :span="6">
             <el-form-item label="Ref (MRR):">
                <el-select v-model="form.mrr_id" class="w-full" filterable placeholder="Select MRR No">
                   <el-option v-for="m in mrrs" :key="m.id" :label="m.mrr_no" :value="m.id" />
                </el-select>
             </el-form-item>
             <el-form-item label="Warehouse:">
                <el-select v-model="form.warehouse_id" class="w-full">
                   <el-option v-for="w in warehouses" :key="w.id" :label="w.name" :value="w.id" />
                </el-select>
             </el-form-item>
          </el-col>
          <el-col :span="12">
             <el-form-item label="Remarks:">
                <el-input v-model="form.remarks" type="textarea" :rows="2" placeholder="Storage location details..." />
             </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Storage Asset Grid -->
    <fieldset class="border border-emerald-300 p-3 rounded mb-4 bg-white/60">
       <legend class="text-[10px] font-black text-emerald-700 px-3 py-0.5 uppercase bg-emerald-50 border border-emerald-300 rounded-full tracking-widest">Stock Allocation</legend>
       <el-form :model="itemForm" size="small" label-position="top" class="dense-item-form">
          <el-row :gutter="5">
             <el-col :span="5">
                <el-form-item label="Item">
                   <el-select v-model="itemForm.item_id" class="w-full" @change="onItemChange">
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
                <el-form-item label="Rack">
                   <el-select v-model="itemForm.rack_id" class="w-full">
                      <el-option v-for="r in racks" :key="r.id" :label="r.name" :value="r.id" />
                   </el-select>
                </el-form-item>
             </el-col>
             <el-col :span="3">
                <el-form-item label="Qty Received">
                   <el-input-number v-model="itemForm.quantity" :min="1" controls-position="right" class="!w-full" />
                </el-form-item>
             </el-col>
             <el-col :span="3">
                <el-form-item label="Unit">
                   <el-input v-model="itemForm.unit_name" readonly />
                </el-form-item>
             </el-col>
             <el-col :span="4">
                <el-form-item label="Condition">
                   <el-select v-model="itemForm.condition" class="w-full">
                      <el-option label="Good" value="Good" />
                      <el-option label="Minor Damaged" value="Minor Damaged" />
                   </el-select>
                </el-form-item>
             </el-col>
             <el-col :span="4" class="flex items-end pb-1 gap-1">
                <el-button type="success" class="flex-1 font-black !h-8" @click="addItem">ALLOCATE</el-button>
                <el-button type="warning" plain class="flex-1 font-black !h-8" @click="resetItemForm">CLEAR</el-button>
             </el-col>
          </el-row>
       </el-form>
    </fieldset>

    <!-- Table -->
    <div class="overflow-x-auto border border-emerald-100 rounded shadow-sm">
       <table class="min-w-full border-collapse text-xs">
          <thead class="bg-emerald-900 text-white font-bold tracking-widest">
             <tr>
                <th class="th w-[50px] text-center border-emerald-800">SL</th>
                <th class="th border-emerald-800">Item Name</th>
                <th class="th w-[120px] text-center border-emerald-800">Rack</th>
                <th class="th w-[100px] text-center border-emerald-800">Qty</th>
                <th class="th w-[80px] text-center border-emerald-800">Unit</th>
                <th class="th w-[120px] border-emerald-800">Condition</th>
                <th class="th w-[60px] text-center border-emerald-800">X</th>
             </tr>
          </thead>
          <tbody>
             <tr v-for="(item, idx) in form.items" :key="idx" class="bg-white border-b border-emerald-50 hover:bg-emerald-50/50">
                <td class="td text-center font-bold text-emerald-200">{{ idx + 1 }}</td>
                <td class="td font-black text-slate-800 uppercase italic">{{ item.item_name }}</td>
                <td class="td text-center font-mono font-bold">{{ item.rack_name }}</td>
                <td class="td text-center font-black text-emerald-700 bg-emerald-50/20">{{ item.quantity }}</td>
                <td class="td text-center font-bold text-slate-400 uppercase">{{ item.unit_name }}</td>
                <td class="td">
                   <span class="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded text-[9px] font-black uppercase">{{ item.condition }}</span>
                </td>
                <td class="td text-center">
                   <el-button size="small" type="danger" link @click="removeItem(idx)"><el-icon><Delete /></el-icon></el-button>
                </td>
             </tr>
          </tbody>
       </table>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useSRStore } from '@/stores/inventory/transaction/srStore'
import { ArrowLeft, Plus, Delete } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const router = useRouter()
const store = useSRStore()
const saving = ref(false)

const form = reactive({ sr_no: '', date: dayjs().format('YYYY-MM-DD'), mrr_id: null, warehouse_id: 1, remarks: '', items: [] })
const itemForm = reactive({ item_id: null, item_name: '', code: '', rack_id: null, rack_name: '', quantity: 0, unit_name: 'Pcs', condition: 'Good' })

const items = ref([{ id: 1, name: 'Cotton Yarn 40s', code: 'ITM-40S' }])
const warehouses = ref([{ id: 1, name: 'Main Production Store' }])
const racks = ref([{ id: 1, name: 'RACK-B12' }])
const mrrs = ref([{ id: 1, mrr_no: 'MRR-2025/112' }])

const onItemChange = (val) => { const s = items.value.find(i => i.id === val); if (s) { itemForm.item_name = s.name; itemForm.code = s.code } }
const addItem = () => { if (!itemForm.item_id) return; const r = racks.value.find(x => x.id === itemForm.rack_id); itemForm.rack_name = r?.name || 'TBD'; form.items.push({ ...itemForm }); resetItemForm() }
const removeItem = (idx) => form.items.splice(idx, 1)
const resetItemForm = () => Object.assign(itemForm, { item_id: null, item_name: '', code: '', rack_id: null, quantity: 0 })

const handleSave = async (s) => { saving.value = true; await store.saveSR(form); router.push('/store-received-lists') }
</script>

<style scoped>
.sr-form { @apply bg-[#f0fdf4] p-3 min-h-screen font-sans; }
.dense-form :deep(.el-form-item) { @apply !mb-1.5; }
.dense-form :deep(.el-form-item__label) { @apply !text-[11px] !pb-0 !font-bold text-emerald-800/60; }
.dense-item-form :deep(.el-form-item) { @apply !mb-0; }
.dense-item-form :deep(.el-form-item__label) { @apply !text-[10px] !font-black !pb-0 !mb-[-4px] uppercase text-emerald-400; }
.th { border: 1px solid #064e3b; padding: 6px; text-align: left; }
.td { border: 1px solid #10b9811a; padding: 6px; }
</style>
