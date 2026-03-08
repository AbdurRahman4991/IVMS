<template>
  <div class="mob qc-view pt-6 pb-20 max-w-5xl mx-auto">
    <!-- Header Card -->
    <div class="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div class="flex items-center gap-4">
        <div class="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center border border-emerald-100 text-emerald-600 shadow-sm">
          <el-icon class="text-3xl"><Monitor /></el-icon>
        </div>
        <div>
          <div class="flex items-center gap-3">
            <h2 class="text-3xl font-black text-slate-800 tracking-tighter uppercase italic">QC Inspection Details</h2>
            <span :class="getStatusClass(form.status)" class="px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border">
              {{ form.status }}
            </span>
          </div>
          <p class="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mt-1">Inspection Ref: {{ form.qc_no || 'TBD' }}</p>
        </div>
      </div>
      <div class="flex gap-3">
        <el-tooltip content="Return to QC List" placement="top">
          <el-button @click="$router.push('/quality-certificate-lists')" class="!rounded-xl font-bold uppercase tracking-widest text-[10px] px-6 bg-[var(--info-btn-bg)] text-[var(--info-btn-color)] border-none hover:opacity-90">
            Back to List
          </el-button>
        </el-tooltip>
        <el-tooltip content="Modify Inspection Results" placement="top">
          <el-button size="large" @click="$router.push(`/quality-certificate-edit/${form.id}`)" class="!rounded-xl font-black uppercase tracking-widest text-[10px] px-8 shadow-lg shadow-primary/20 !bg-[var(--primary-btn-bg)] text-[var(--primary-btn-color)] border-none hover:opacity-90">
            Re-Inspect
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Info Grid -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Source MRR</span>
        <span class="text-lg font-black text-emerald-600 uppercase tracking-tight">{{ form.mrr_no || 'Manual' }}</span>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lead Inspector</span>
        <span class="text-lg font-black text-slate-700 uppercase tracking-tight">{{ form.inspector_name || 'N/A' }}</span>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Verification Date</span>
        <span class="text-lg font-black text-slate-700 tracking-tight">{{ form.date }}</span>
      </div>
    </div>

    <!-- Items Table -->
    <div class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-8">
      <div class="p-6 border-b border-gray-50 flex items-center justify-between">
         <div class="flex items-center gap-2">
            <span class="w-1.5 h-6 bg-emerald-500 rounded-full"></span>
            <h3 class="font-black text-slate-700 uppercase tracking-widest text-xs">Test Metric Logs</h3>
         </div>
         <span class="px-4 py-1 bg-slate-100 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-widest">
           Metrics Logged: {{ form.items?.length || 0 }}
         </span>
      </div>
      
      <table class="min-w-full border-collapse text-xs">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase tracking-widest font-black text-[9px]">
          <tr>
            <th class="th-ve w-[60px] text-center">SL</th>
            <th class="th-ve text-left">MATERIAL / COMPONENT</th>
            <th class="th-ve w-[150px]">PARAMETER</th>
            <th class="th-ve w-[120px] text-center">STANDARD</th>
            <th class="th-ve w-[120px] text-center">ACTUAL</th>
            <th class="th-ve w-[120px] text-center">RESULT</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in form.items" :key="index" class="border-b border-gray-50 last:border-0 hover:bg-slate-50/50 transition-colors">
            <td class="td-ve text-center font-bold text-gray-300">{{ index + 1 }}</td>
            <td class="td-ve font-black text-slate-700 uppercase tracking-tight">{{ item.item_name }}</td>
            <td class="td-ve font-bold text-blue-600 italic uppercase letter-spacing-widest text-[10px]">{{ item.parameter }}</td>
            <td class="td-ve text-center font-mono font-bold text-slate-400">{{ item.standard_val }}</td>
            <td class="td-ve text-center font-mono font-black text-slate-800">{{ item.actual_val }}</td>
            <td class="td-ve text-center">
               <span :class="item.status === 'Passed' ? 'text-emerald-600' : 'text-rose-600'" class="font-black text-[10px] uppercase">
                 {{ item.status }}
               </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Overall Remarks -->
    <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
       <div class="flex items-center gap-2 mb-4">
          <el-icon class="text-emerald-500"><Document /></el-icon>
          <h3 class="font-black text-slate-700 uppercase tracking-widest text-xs">Evaluation Summary</h3>
       </div>
       <p class="text-slate-500 text-sm leading-relaxed italic border-l-4 border-emerald-100 pl-6 py-2">
         {{ form.remarks || 'No overall remarks provided for this inspection.' }}
       </p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQCStore } from '@/stores/inventory/transaction/qcStore'
import { Monitor, Document } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const store = useQCStore()

const form = ref({
  id: route.params.id,
  qc_no: 'QC-2025/112',
  date: '2025-03-05',
  mrr_no: 'MRR-2025/089',
  inspector_name: 'Dr. Lab Assistant',
  status: 'Passed',
  remarks: 'All parameters within acceptable deviation range. Batch released for storage.',
  items: [
    { item_name: 'Raw Cotton Fibre', parameter: 'Moisture Content', standard_val: '8%', actual_val: '7.8%', status: 'Passed' },
    { item_name: 'Raw Cotton Fibre', parameter: 'Staple Length', standard_val: '28mm', actual_val: '28.2mm', status: 'Passed' }
  ]
})

onMounted(async () => {
  if (route.params.id) {
    const data = await store.fetchQC(route.params.id)
    if (data) form.value = data
  }
})

const getStatusClass = (status) => {
  const base = 'px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border '
  if (status === 'Passed') return base + 'bg-green-50 text-green-700 border-green-200 shadow-sm shadow-green-100'
  if (status === 'Failed') return base + 'bg-red-50 text-red-600 border-red-200 shadow-sm shadow-red-100'
  return base + 'bg-blue-50 text-blue-700 border-blue-200'
}
</script>

<style scoped>
.qc-view {
  background-color: rgba(248, 250, 252, 0.5);
  min-height: 100vh;
  color: #334155;
}
.th-ve {
  padding: 1rem 1.5rem !important;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
}
.td-ve {
  padding: 1.5rem 1.5rem !important;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
}
</style>
