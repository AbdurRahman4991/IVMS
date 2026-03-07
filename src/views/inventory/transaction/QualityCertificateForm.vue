<template>
  <div class="mob qc-form pb-10">
    <!-- Action Header -->
    <div class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm border border-gray-200">
      <div class="flex items-center gap-3">
        <el-button circle @click="$router.push('/quality-certificate-lists')" size="small"><el-icon><ArrowLeft /></el-icon></el-button>
        <div>
          <h1 class="text-xl font-bold text-gray-800 tracking-tight">Quality Certificate (QC)</h1>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Laboratory Inspection Log</p>
        </div>
      </div>
      <div class="flex gap-2">
        <el-button size="small" @click="$router.push('/quality-certificate-lists')">Cancel</el-button>
        <el-button size="small" type="success" @click="handleSave('Passed')" :loading="saving">Verify & Pass</el-button>
        <el-button size="small" type="danger" plain @click="handleSave('Failed')" :loading="saving">Flag as Failed</el-button>
      </div>
    </div>

    <!-- QC Header Grid -->
    <div class="bg-[#e0f2fe] p-4 rounded border border-blue-200 shadow-inner mb-4">
      <el-form :model="form" label-position="left" label-width="110px" size="small" class="dense-form">
        <el-row :gutter="20">
          <el-col :span="6">
             <el-form-item label="QC Number:">
                <el-input v-model="form.qc_no" readonly placeholder="QC-XXXX/XX" />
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
             <el-form-item label="Inspector:">
                <el-input v-model="form.inspector_name" />
             </el-form-item>
          </el-col>
          <el-col :span="12">
             <el-form-item label="Overall Result:">
                <el-input v-model="form.remarks" type="textarea" :rows="2" placeholder="Summary of quality test..." />
             </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Inspection Lines Grid -->
    <fieldset class="border border-blue-300 p-3 rounded mb-4 bg-white/60">
       <legend class="text-[10px] font-black text-blue-700 px-3 py-0.5 uppercase bg-blue-50 border border-blue-300 rounded-full tracking-widest">Inspection Metrics</legend>
       <el-form :model="itemForm" size="small" label-position="top" class="dense-item-form">
          <el-row :gutter="5">
             <el-col :span="6">
                <el-form-item label="Material Line">
                   <el-select v-model="itemForm.item_id" class="w-full" @change="onItemChange">
                      <el-option v-for="i in items" :key="i.id" :label="i.name" :value="i.id" />
                   </el-select>
                </el-form-item>
             </el-col>
             <el-col :span="3">
                <el-form-item label="Parameter">
                   <el-input v-model="itemForm.parameter" placeholder="e.g. Strength" />
                </el-form-item>
             </el-col>
             <el-col :span="3">
                <el-form-item label="Standard">
                   <el-input v-model="itemForm.standard_val" />
                </el-form-item>
             </el-col>
             <el-col :span="3">
                <el-form-item label="Actual Val">
                   <el-input v-model="itemForm.actual_val" />
                </el-form-item>
             </el-col>
             <el-col :span="3">
                <el-form-item label="Status">
                   <el-select v-model="itemForm.status" class="w-full">
                      <el-option label="Passed" value="Passed" />
                      <el-option label="Failed" value="Failed" />
                   </el-select>
                </el-form-item>
             </el-col>
             <el-col :span="6" class="flex items-end pb-1 gap-1">
                <el-button type="primary" class="flex-1 font-black !h-8" @click="addItem">LOG TEST</el-button>
                <el-button type="warning" plain class="flex-1 font-black !h-8" @click="resetItemForm">CLEAR</el-button>
             </el-col>
          </el-row>
       </el-form>
    </fieldset>

    <!-- Detailed Table -->
    <div class="overflow-x-auto border border-blue-100 rounded shadow-sm">
       <table class="min-w-full border-collapse text-xs">
          <thead class="bg-blue-900 text-white font-bold font-mono">
             <tr>
                <th class="th w-[50px] text-center border-blue-800">SL</th>
                <th class="th border-blue-800">Material</th>
                <th class="th w-[130px] border-blue-800">Parameter</th>
                <th class="th w-[100px] border-blue-800">Standard</th>
                <th class="th w-[100px] border-blue-800">Actual</th>
                <th class="th w-[100px] text-center border-blue-800">Result</th>
                <th class="th w-[60px] text-center border-blue-800">X</th>
             </tr>
          </thead>
          <tbody>
             <tr v-for="(item, idx) in form.items" :key="idx" class="bg-white border-b border-blue-50 group">
                <td class="td text-center font-bold text-blue-200">{{ idx + 1 }}</td>
                <td class="td font-black text-slate-700">{{ item.item_name }}</td>
                <td class="td italic text-blue-600">{{ item.parameter }}</td>
                <td class="td font-mono">{{ item.standard_val }}</td>
                <td class="td font-mono font-bold">{{ item.actual_val }}</td>
                <td class="td text-center">
                   <span :class="item.status === 'Passed' ? 'text-green-600' : 'text-red-600'" class="font-black text-[10px] uppercase">{{ item.status }}</span>
                </td>
                <td class="td text-center">
                   <el-button size="small" type="danger" link @click="removeItem(idx)" class="opacity-0 group-hover:opacity-100 transition-opacity"><el-icon><Delete /></el-icon></el-button>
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
import { useQCStore } from '@/stores/inventory/transaction/qcStore'
import { ArrowLeft, Plus, Delete } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const router = useRouter()
const store = useQCStore()
const saving = ref(false)

const form = reactive({ qc_no: '', date: dayjs().format('YYYY-MM-DD'), mrr_id: null, inspector_name: '', remarks: '', items: [] })
const itemForm = reactive({ item_id: null, item_name: '', parameter: '', standard_val: '', actual_val: '', status: 'Passed' })

const items = ref([{ id: 1, name: 'Cotton Fibre Batch A' }])
const mrrs = ref([{ id: 1, mrr_no: 'MRR-2025/112' }])

const onItemChange = (val) => { const s = items.value.find(i => i.id === val); if (s) itemForm.item_name = s.name }
const addItem = () => { if (!itemForm.item_id) return; form.items.push({ ...itemForm }); resetItemForm() }
const removeItem = (idx) => form.items.splice(idx, 1)
const resetItemForm = () => Object.assign(itemForm, { item_id: null, item_name: '', parameter: '', actual_val: '' })

const handleSave = async (s) => { saving.value = true; await store.saveQC(form); router.push('/quality-certificate-lists') }
</script>

<style scoped>
.qc-form { @apply bg-[#f8fbff] p-3 min-h-screen font-sans; }
.dense-form :deep(.el-form-item) { @apply !mb-1.5; }
.dense-form :deep(.el-form-item__label) { @apply !text-[11px] !pb-0 !font-bold text-blue-800/60; }
.dense-item-form :deep(.el-form-item) { @apply !mb-0; }
.dense-item-form :deep(.el-form-item__label) { @apply !text-[10px] !font-black !pb-0 !mb-[-4px] uppercase text-blue-400; }
.th { border: 1px solid #1e3a8a; padding: 6px; text-align: left; }
.td { border: 1px solid #e2e8f0; padding: 6px; }
</style>
