<template>
  <div class="mob issue-requisition-view pt-6 pb-20 max-w-5xl mx-auto">
    <!-- Header Card -->
    <div class="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div class="flex items-center gap-4">
        <div class="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100 text-indigo-600 shadow-sm">
          <el-icon class="text-3xl"><Checked /></el-icon>
        </div>
        <div>
          <div class="flex items-center gap-3">
            <h2 class="text-3xl font-black text-slate-800 tracking-tighter uppercase italic">Issue Details</h2>
            <span :class="getStatusClass(form.approvalStatus || form.status)" class="px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border">
              {{ form.approvalStatus || form.status || 'Verified' }}
            </span>
          </div>
          <p class="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mt-1">Issue Ref: {{ form.transNo || form.refNo || 'TBD' }}</p>
        </div>
      </div>
      <div class="flex gap-3">
        <el-tooltip content="Return to List" placement="top">
          <el-button @click="$router.push('/issue-requisition-lists')" class="!rounded-xl font-bold uppercase tracking-widest text-[10px] px-6 !bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none hover:opacity-90 transition-all">
            <el-icon class="mr-2"><ArrowLeft /></el-icon> Back to List
          </el-button>
        </el-tooltip>
        <el-button 
            v-if="!isApproved"
            v-can:edit="'issueToolStripMenuItem'"
            size="large" 
            @click="$router.push(`/issue-requisition-edit/${form.id}`)" 
            class="!rounded-xl font-black uppercase tracking-widest text-[10px] px-8 shadow-lg shadow-indigo-100 !bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 active:scale-95 transition-all"
        >
            Modify Registry
        </el-button>
      </div>
    </div>

    <!-- Info Grid -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Department</span>
        <span class="text-lg font-black text-indigo-600 uppercase tracking-tight">{{ form.departmentName || 'N/A' }}</span>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cost Center</span>
        <span class="text-lg font-black text-slate-700 uppercase tracking-tight">{{ form.costCenterName || 'N/A' }}</span>
      </div>
       <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Project</span>
        <span class="text-lg font-black text-slate-700 uppercase tracking-tight">{{ form.projectName || 'N/A' }}</span>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Issue Date</span>
        <span class="text-lg font-black text-slate-700 tracking-tight">{{ formatDate(form.issueDate || form.date) }}</span>
      </div>
    </div>

    <!-- Items Table -->
    <div class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-8">
      <div class="p-6 border-b border-gray-50 flex items-center justify-between bg-slate-50/50">
         <div class="flex items-center gap-2">
            <span class="w-1.5 h-6 bg-indigo-500 rounded-full"></span>
            <h3 class="font-black text-slate-700 uppercase tracking-widest text-xs">Issued Material Breakdown</h3>
         </div>
         <span class="px-4 py-1 bg-slate-100 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-widest">
           SKUs Issued: {{ form.items?.length || 0 }}
         </span>
      </div>
      
      <table class="min-w-full border-collapse">
        <thead>
          <tr class="bg-slate-900 text-white uppercase tracking-widest font-black text-[9px]">
            <th class="ph-th w-[60px] text-center border-none">SL</th>
            <th class="ph-th text-left border-none">ITEM DESCRIPTION</th>
            <th class="ph-th w-[100px] text-right border-none">REQ QTY</th>
            <th class="ph-th w-[100px] text-right border-none text-indigo-400">ISSUED QTY</th>
            <th class="ph-th w-[80px] text-center border-none">UNIT</th>
            <th class="ph-th border-none text-left">WAREHOUSE / RACK</th>
            <th class="ph-th border-none text-left">REMARKS</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in form.items" :key="index" class="border-b border-gray-50 last:border-0 hover:bg-indigo-50/20 transition-colors">
            <td class="ph-td text-center font-bold text-gray-300 border-none">{{ index + 1 }}</td>
            <td class="ph-td border-none">
                <div class="flex flex-col">
                    <span class="font-black text-slate-700 uppercase tracking-tight">{{ item.itemName || item.item_name }}</span>
                    <span class="text-[9px] text-gray-400 font-bold tracking-widest uppercase">{{ item.itemCode || item.code }}</span>
                </div>
            </td>
            <td class="ph-td text-right font-bold text-gray-400 border-none">{{ Number(item.requestedQuantity || 0).toFixed(2) }}</td>
            <td class="ph-td text-right font-black text-indigo-600 border-none">{{ Number(item.issuedQuantity || item.issueQuantity || 0).toFixed(2) }}</td>
            <td class="ph-td text-center text-gray-500 font-bold uppercase border-none">{{ item.unitName || item.unit_name || 'Pcs' }}</td>
            <td class="ph-td border-none">
                <div class="flex flex-col">
                    <span class="font-black text-slate-500 uppercase tracking-tighter leading-none text-[10px]">{{ item.warehouseName || item.warehouse_name }}</span>
                    <span class="text-[9px] text-gray-400 font-bold tracking-widest uppercase mt-1">{{ item.rackName || item.rack_name || '---' }}</span>
                </div>
            </td>
            <td class="ph-td border-none">
                <span class="text-[10px] font-bold text-slate-500 uppercase italic">{{ item.remarks || item.item_remarks || '---' }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Final Remarks -->
    <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
       <div class="flex items-center gap-2 mb-4">
          <el-icon class="text-indigo-500 font-black"><Document /></el-icon>
          <h3 class="font-black text-slate-700 uppercase tracking-widest text-xs">Official Remarks</h3>
       </div>
       <p class="text-slate-500 text-sm leading-relaxed italic border-l-4 border-indigo-100 pl-6 py-2">
         {{ form.remarks || 'No specific issuance notes provided.' }}
       </p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useIRStore } from '@/stores/inventory/transaction/irStore'
import { ArrowLeft, Document, Checked } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()
const store = useIRStore()

const form = ref({
  id: route.params.id,
  transNo: '',
  date: '',
  departmentName: '',
  costCenterName: '',
  projectName: '',
  status: '',
  approvalStatus: '',
  remarks: '',
  items: []
})

const isApproved = computed(() => {
    const s = form.value.approvalStatus || form.value.status
    return s === 'Approved' || s === 'Verified'
})

onMounted(async () => {
  if (route.params.id) {
    const data = await store.fetchIR(route.params.id)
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
  if (status === 'Approved' || status === 'Verified') return base + 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm shadow-emerald-100'
  if (status === 'Rejected') return base + 'bg-rose-50 text-rose-600 border-rose-200 shadow-sm shadow-rose-100'
  return base + 'bg-indigo-50 text-indigo-700 border-indigo-200'
}

const formatDate = (val) => {
    if (!val) return 'N/A'
    return dayjs(val).format('DD-MMM-YYYY')
}
</script>

<style scoped>
.issue-requisition-view {
  background-color: #fcfcfc;
  min-height: 100vh;
  color: #334155;
}
.ph-th {
  padding-top: 1rem !important;
  padding-bottom: 1rem !important;
  padding-left: 1rem !important;
  padding-right: 1rem !important;
  font-size: 9px !important;
  font-weight: 900 !important;
  color: #94a3b8 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.2em !important;
  background-color: #0f172a !important;
}
.ph-td {
  padding-top: 1.5rem !important;
  padding-bottom: 1.5rem !important;
  padding-left: 1rem !important;
  padding-right: 1rem !important;
  font-size: 11px !important;
}
</style>
