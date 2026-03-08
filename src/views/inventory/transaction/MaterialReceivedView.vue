<template>
  <div class="mob mrr-view pt-6 pb-20 max-w-5xl mx-auto">
    <!-- Header Card -->
    <div class="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div class="flex items-center gap-4">
        <div class="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center border border-amber-100 text-amber-600 shadow-sm">
          <el-icon class="text-3xl"><Box /></el-icon>
        </div>
        <div>
          <div class="flex items-center gap-3">
            <h2 class="text-3xl font-black text-slate-800 tracking-tighter uppercase italic">MRR Details</h2>
            <span :class="getStatusClass(form.status)" class="px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border">
              {{ form.status }}
            </span>
          </div>
          <p class="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mt-1">Receipt Ref: {{ form.mrr_no || 'Pending' }}</p>
        </div>
      </div>
      <div class="flex gap-3">
        <el-tooltip content="Return to Material Received List" placement="top">
          <el-button @click="$router.push('/material-received-lists')" class="!rounded-xl font-bold uppercase tracking-widest text-[10px] px-6 bg-[var(--info-btn-bg)] text-[var(--info-btn-color)] border-none hover:opacity-90">
            Back to List
          </el-button>
        </el-tooltip>
        <el-tooltip content="Modify this Receipt" placement="top">
          <el-button size="large" @click="$router.push(`/material-received-edit/${form.id}`)" class="!rounded-xl font-black uppercase tracking-widest text-[10px] px-8 shadow-lg shadow-primary/20 !bg-[var(--primary-btn-bg)] text-[var(--primary-btn-color)] border-none hover:opacity-90">
            Edit Receipt
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Info Grid -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Linked Purchase Order</span>
        <span class="text-lg font-black text-blue-600 uppercase tracking-tight">{{ form.po_no || 'Direct Entry' }}</span>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Supplier / Vendor</span>
        <span class="text-lg font-black text-slate-700 uppercase tracking-tight">{{ form.supplier_name || 'N/A' }}</span>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Received Date</span>
        <span class="text-lg font-black text-slate-700 tracking-tight">{{ form.date }}</span>
      </div>
    </div>

    <!-- Items Table -->
    <div class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-8">
      <div class="p-6 border-b border-gray-50 flex items-center justify-between">
         <div class="flex items-center gap-2">
            <span class="w-1.5 h-6 bg-amber-500 rounded-full"></span>
            <h3 class="font-black text-slate-700 uppercase tracking-widest text-xs">Goods Receipt Specification</h3>
         </div>
         <span class="px-4 py-1 bg-slate-100 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-widest">
           SKU Count: {{ form.items?.length || 0 }}
         </span>
      </div>
      
      <table class="min-w-full border-collapse text-xs">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase tracking-widest font-black text-[9px]">
          <tr>
            <th class="th-ve w-[60px] text-center">SL</th>
            <th class="th-ve text-left">MATERIAL DESCRIPTION</th>
            <th class="th-ve w-[120px] text-center">UOM</th>
            <th class="th-ve w-[120px] text-right">RCV QTY</th>
            <th class="th-ve w-[120px] text-right">REJ QTY</th>
            <th class="th-ve w-[150px] text-right">NET ACCEPTED</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in form.items" :key="index" class="border-b border-gray-50 last:border-0 hover:bg-slate-50/50 transition-colors">
            <td class="td-ve text-center font-bold text-gray-300">{{ index + 1 }}</td>
            <td class="td-ve font-black text-slate-700 uppercase tracking-tight">
              <div class="flex flex-col">
                <span>{{ item.item_name }}</span>
                <span class="text-[9px] text-slate-400 font-bold uppercase tracking-widest">CODE: {{ item.code }}</span>
              </div>
            </td>
            <td class="td-ve text-center font-bold text-slate-500 uppercase">{{ item.unit_name || 'Pcs' }}</td>
            <td class="td-ve text-right font-black text-slate-800 text-sm tracking-tighter">{{ item.received_qty }}</td>
            <td class="td-ve text-right font-black text-rose-500 text-sm tracking-tighter">{{ item.rejected_qty }}</td>
            <td class="td-ve text-right font-black text-emerald-600 text-sm tracking-tighter">
               {{ item.received_qty - item.rejected_qty }}
            </td>
          </tr>
        </tbody>
        <tfoot class="bg-slate-800 text-white">
           <tr>
             <td colspan="5" class="px-6 py-4 text-right font-black uppercase tracking-widest text-[9px]">Total Accepted Quantity</td>
             <td class="px-6 py-4 text-right font-black text-xl tracking-tighter">{{ totalQty }}</td>
           </tr>
        </tfoot>
      </table>
    </div>

    <!-- Remarks Section -->
    <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
       <div class="flex items-center gap-2 mb-4">
          <el-icon class="text-amber-500"><Document /></el-icon>
          <h3 class="font-black text-slate-700 uppercase tracking-widest text-xs">Receipt Remarks & General Notes</h3>
       </div>
       <p class="text-slate-500 text-sm leading-relaxed italic border-l-4 border-amber-100 pl-6 py-2">
         {{ form.remarks || 'No remarks provided for this transaction.' }}
       </p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMRRStore } from '@/stores/inventory/transaction/mrrStore'
import { Box, Document, Printer } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const store = useMRRStore()

const form = ref({
  id: route.params.id,
  mrr_no: 'MRR-2025/112',
  date: '2025-03-05',
  po_no: 'PO-2025/089',
  supplier_name: 'Standard Chemical Suppliers',
  status: 'Received',
  remarks: 'All items verified against PO. Partial rejection on line #2 due to leakage.',
  items: [
    { code: 'CH-882', item_name: 'Caustic Soda Flakes', received_qty: 1000, rejected_qty: 0, unit_name: 'Kgs' },
    { code: 'CH-412', item_name: 'Hydrogen Peroxide 50%', received_qty: 500, rejected_qty: 25, unit_name: 'Ltr' }
  ]
})

onMounted(async () => {
  if (route.params.id) {
    const data = await store.fetchMRR(route.params.id)
    if (data) form.value = data
  }
})

const totalQty = computed(() => form.value.items?.reduce((sum, item) => sum + (item.received_qty - item.rejected_qty), 0) || 0)

const getStatusClass = (status) => {
  const base = 'px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border '
  if (status === 'Received') return base + 'bg-green-50 text-green-700 border-green-200 shadow-sm shadow-green-100'
  if (status === 'Pending') return base + 'bg-orange-50 text-orange-600 border-orange-200 shadow-sm shadow-orange-100'
  return base + 'bg-blue-50 text-blue-600 border-blue-200 shadow-sm shadow-blue-100'
}
</script>

<style scoped>
.mrr-view {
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
