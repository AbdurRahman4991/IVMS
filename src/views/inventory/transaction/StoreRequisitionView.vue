<template>
  <div class="mob store-requisition-view pt-6 pb-20 max-w-5xl mx-auto">
    <!-- Header Card -->
    <div class="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div class="flex items-center gap-4">
        <div class="w-14 h-14 bg-cyan-50 rounded-2xl flex items-center justify-center border border-cyan-100 text-cyan-600 shadow-sm">
          <el-icon class="text-3xl"><House /></el-icon>
        </div>
        <div>
          <div class="flex items-center gap-3">
            <h2 class="text-3xl font-black text-slate-800 tracking-tighter uppercase italic">Store Requisition Details</h2>
            <span :class="getStatusClass(form.status)" class="px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border">
              {{ form.status }}
            </span>
          </div>
          <p class="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mt-1">Requisition Ref: {{ form.sr_no || 'TBD' }}</p>
        </div>
      </div>
      <div class="flex gap-3">
        <el-tooltip content="Return to Store Requisition List" placement="top">
          <el-button @click="$router.push('/store-requisition-lists')" class="!rounded-xl font-bold uppercase tracking-widest text-[10px] px-6 bg-[var(--info-btn-bg)] text-[var(--info-btn-color)] border-none hover:opacity-90">
            Back to List
          </el-button>
        </el-tooltip>
        <el-tooltip content="Modify Requisition Details" placement="top">
          <el-button size="large" @click="$router.push(`/store-requisition-edit/${form.id}`)" class="!rounded-xl font-black uppercase tracking-widest text-[10px] px-8 shadow-lg shadow-primary/20 !bg-[var(--primary-btn-bg)] text-[var(--primary-btn-color)] border-none hover:opacity-90">
            Update Placement
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Info Grid -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Warehouse Location</span>
        <span class="text-lg font-black text-cyan-700 uppercase tracking-tight">{{ form.warehouse_name || 'Central Store' }}</span>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Source MRR</span>
        <span class="text-lg font-black text-slate-700 uppercase tracking-tight">{{ form.mrr_no || 'Manual' }}</span>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Storage Date</span>
        <span class="text-lg font-black text-slate-700 tracking-tight">{{ form.date }}</span>
      </div>
    </div>

    <!-- Items Table -->
    <div class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-8">
      <div class="p-6 border-b border-gray-50 flex items-center justify-between">
         <div class="flex items-center gap-2">
            <span class="w-1.5 h-6 bg-cyan-500 rounded-full"></span>
            <h3 class="font-black text-slate-700 uppercase tracking-widest text-xs">Bin Allocation Records</h3>
         </div>
         <span class="px-4 py-1 bg-slate-100 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-widest">
           SKUs Stored: {{ form.items?.length || 0 }}
         </span>
      </div>
      
      <table class="min-w-full border-collapse text-xs">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase tracking-widest font-black text-[9px]">
          <tr>
            <th class="th-ve w-[60px] text-center">SL</th>
            <th class="th-ve text-left">MATERIAL / PRODUCT</th>
            <th class="th-ve w-[150px] text-center">RACK / BIN</th>
            <th class="th-ve w-[120px] text-center">QTY</th>
            <th class="th-ve w-[150px]">CONDITION</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in form.items" :key="index" class="border-b border-gray-50 last:border-0 hover:bg-slate-50/50 transition-colors">
            <td class="td-ve text-center font-bold text-gray-300">{{ index + 1 }}</td>
            <td class="td-ve font-black text-slate-700 uppercase tracking-tight">
              <div class="flex flex-col">
                <span>{{ item.item_name }}</span>
                <span class="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{{ item.code }}</span>
              </div>
            </td>
            <td class="td-ve text-center">
               <span class="px-3 py-1 bg-slate-100 rounded text-slate-500 font-mono font-black text-[9px] uppercase">
                 {{ item.rack_name }}
               </span>
            </td>
            <td class="td-ve text-center font-black text-slate-800 text-sm tracking-tighter">{{ item.quantity }} {{ item.unit_name }}</td>
            <td class="td-ve font-black text-emerald-600 uppercase text-[10px] tracking-widest">{{ item.condition }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Final Remarks -->
    <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
       <div class="flex items-center gap-2 mb-4">
          <el-icon class="text-cyan-500"><Document /></el-icon>
          <h3 class="font-black text-slate-700 uppercase tracking-widest text-xs">Storage Notes</h3>
       </div>
       <p class="text-slate-500 text-sm leading-relaxed italic border-l-4 border-cyan-100 pl-6 py-2">
         {{ form.remarks || 'No specific storage instructions provided.' }}
       </p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStoreRequisitionStore } from '@/stores/inventory/transaction/storeRequisitionStore'
import { House, Document } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const store = useStoreRequisitionStore()

const form = ref({
  id: route.params.id,
  sr_no: 'SR-2025/112',
  date: '2025-03-05',
  mrr_no: 'MRR-2025/089',
  warehouse_name: 'Main Chemical Store',
  status: 'Stored',
  remarks: 'Items placed in high-security zone. Bin allocation finalized.',
  items: [
    { code: 'CH-882', item_name: 'Caustic Soda Flakes', rack_name: 'RACK-A1', quantity: 1000, unit_name: 'Kgs', condition: 'Good' },
    { code: 'CH-412', item_name: 'Hydrogen Peroxide 50%', rack_name: 'RACK-B5', quantity: 475, unit_name: 'Ltr', condition: 'Good' }
  ]
})

onMounted(async () => {
  if (route.params.id) {
    const data = await store.fetchStoreRequisition(route.params.id)
    if (data) form.value = data
  }
})

const getStatusClass = (status) => {
  const base = 'px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border '
  if (status === 'Stored') return base + 'bg-green-50 text-green-700 border-green-200 shadow-sm shadow-green-100'
  return base + 'bg-blue-50 text-blue-700 border-blue-200'
}
</script>

<style scoped>
.store-requisition-view {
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
