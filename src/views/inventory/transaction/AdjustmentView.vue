<template>
  <div class="mob adjustment-view pt-6 pb-20 max-w-5xl mx-auto">
    <!-- Header Card -->
    <div class="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div class="flex items-center gap-4">
        <div class="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center border border-amber-100 text-amber-600 shadow-sm">
          <el-icon class="text-3xl"><Operation /></el-icon>
        </div>
        <div>
          <div class="flex items-center gap-3">
            <h2 class="text-3xl font-black text-slate-800 tracking-tighter uppercase italic">Adjustment Details</h2>
            <span :class="getStatusClass(form.status)" class="px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border">
              {{ form.status || 'Verified' }}
            </span>
          </div>
          <p class="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mt-1">Registry Ref: {{ form.refNo || form.adjustment_no || 'TBD' }}</p>
        </div>
      </div>
      <div class="flex gap-3">
        <el-tooltip content="Return to Registry" placement="top">
          <el-button @click="$router.push('/adjustment-lists')" class="!rounded-xl font-bold uppercase tracking-widest text-[10px] px-6 !bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none hover:opacity-90 transition-all">
            Registry
          </el-button>
        </el-tooltip>
        <el-button 
            v-if="form.status !== 'Approved'"
            v-can:edit="'stockAdjustmentToolStripMenuItem'"
            size="large" 
            @click="$router.push(`/adjustment-edit/${form.id}`)" 
            class="!rounded-xl font-black uppercase tracking-widest text-[10px] px-8 shadow-lg shadow-amber-100 !bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 active:scale-95 transition-all"
        >
            Modify Entry
        </el-button>
      </div>
    </div>

    <!-- Info Grid -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Adjustment Type</span>
        <span class="text-lg font-black text-amber-600 uppercase tracking-tight">{{ form.type || 'Standard' }}</span>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Registry Date</span>
        <span class="text-lg font-black text-slate-700 tracking-tight">{{ formatDate(form.adjustmentDate || form.date) }}</span>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cost Center</span>
        <span class="text-lg font-black text-slate-700 uppercase tracking-tight">{{ form.costCenterName || '---' }}</span>
      </div>
       <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Project</span>
        <span class="text-lg font-black text-slate-700 uppercase tracking-tight">{{ form.projectName || '---' }}</span>
      </div>
    </div>

    <!-- Items Table -->
    <div class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-8">
      <div class="p-6 border-b border-gray-50 flex items-center justify-between bg-slate-50/50">
         <div class="flex items-center gap-2">
            <span class="w-1.5 h-6 bg-amber-500 rounded-full"></span>
            <h3 class="font-black text-slate-700 uppercase tracking-widest text-xs">Adjustment Material Breakdown</h3>
         </div>
         <span class="px-4 py-1 bg-slate-100 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-widest">
           SKUs Corrected: {{ form.items?.length || 0 }}
         </span>
      </div>
      
      <table class="min-w-full border-collapse">
        <thead>
          <tr class="bg-slate-900 text-white uppercase tracking-widest font-black text-[9px]">
            <th class="ph-th w-[60px] text-center border-none">SL</th>
            <th class="ph-th text-left border-none">ITEM DESCRIPTION</th>
            <th class="ph-th w-[100px] text-right border-none">SYSTEM QTY</th>
            <th class="ph-th w-[100px] text-right border-none text-emerald-400">PHYSICAL QTY</th>
            <th class="ph-th w-[100px] text-right border-none text-rose-400">VARIANCE</th>
            <th class="ph-th border-none text-left">WAREHOUSE</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in form.items" :key="index" class="border-b border-gray-50 last:border-0 hover:bg-amber-50/20 transition-colors">
            <td class="ph-td text-center font-bold text-gray-300 border-none">{{ index + 1 }}</td>
            <td class="ph-td border-none">
                <div class="flex flex-col">
                    <span class="font-black text-slate-700 uppercase tracking-tight">{{ item.itemName || item.name }}</span>
                    <span class="text-[9px] text-gray-400 font-bold tracking-widest uppercase">{{ item.itemCode || item.code }}</span>
                </div>
            </td>
            <td class="ph-td text-right font-bold text-gray-400 border-none">{{ Number(item.systemQuantity || item.system_qty || 0).toFixed(2) }}</td>
            <td class="ph-td text-right font-black text-emerald-600 border-none">{{ Number(item.physicalQuantity || item.physical_qty || 0).toFixed(2) }}</td>
            <td class="ph-td text-right font-black text-rose-600 border-none">
                {{ Number((item.physicalQuantity || item.physical_qty || 0) - (item.systemQuantity || item.system_qty || 0)).toFixed(2) }}
            </td>
            <td class="ph-td border-none font-black text-slate-500 uppercase tracking-tighter text-[10px]">
                {{ item.warehouseName || 'Main Store' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Final Remarks -->
    <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
       <div class="flex items-center gap-2 mb-4">
          <el-icon class="text-amber-500 font-black"><Document /></el-icon>
          <h3 class="font-black text-slate-700 uppercase tracking-widest text-xs">Official Justification</h3>
       </div>
       <p class="text-slate-500 text-sm leading-relaxed italic border-l-4 border-amber-100 pl-6 py-2">
         {{ form.remarks || 'No specific justification notes provided.' }}
       </p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAdjustmentStore } from '@/stores/inventory/transaction/adjustmentStore'
import { Operation, Document } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()
const store = useAdjustmentStore()

const form = ref({
  id: route.params.id,
  refNo: '',
  date: '',
  type: '',
  status: '',
  remarks: '',
  items: []
})

onMounted(async () => {
  if (route.params.id) {
    const data = await store.fetchAdjustment(route.params.id)
    if (data) {
        form.value = {
            ...data,
            items: data.items || data.details || []
        }
    }
  }
})

const getStatusClass = (status) => {
  const base = 'px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border '
  if (status === 'Approved' || status === 'Completed') return base + 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm shadow-emerald-100'
  if (status === 'Rejected' || status === 'Cancelled') return base + 'bg-rose-50 text-rose-600 border-rose-200 shadow-sm shadow-rose-100'
  return base + 'bg-amber-50 text-amber-700 border-amber-200 shadow-sm shadow-amber-100'
}

const formatDate = (val) => {
    if (!val) return 'N/A'
    return dayjs(val).format('DD-MMM-YYYY')
}
</script>

<style scoped>
.adjustment-view {
  background-color: #fcfcfc;
  min-height: 100vh;
  color: #334155;
}
.ph-th { @apply !py-4 !px-4 !text-[9px] !font-black !text-gray-400 !uppercase !tracking-[0.2em] !bg-slate-900; }
.ph-td { @apply !py-6 !px-4 !text-[11px]; }
</style>
