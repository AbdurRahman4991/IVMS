<template>
  <div class="mob ir-view pt-6 pb-20 max-w-5xl mx-auto">
    <!-- Header Card -->
    <div class="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div class="flex items-center gap-4">
        <div class="w-14 h-14 bg-rose-50 rounded-2xl flex items-center justify-center border border-rose-100 text-rose-600 shadow-sm">
          <el-icon class="text-3xl"><Share /></el-icon>
        </div>
        <div>
          <div class="flex items-center gap-3">
            <h2 class="text-3xl font-black text-slate-800 tracking-tighter uppercase italic">Issue Req Details</h2>
            <span :class="getStatusClass(form.status)" class="status-badge-view">{{ form.status }}</span>
          </div>
          <p class="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mt-1">Transaction Ref: {{ form.ir_no || 'Pending Post' }}</p>
        </div>
      </div>
      <div class="flex gap-3">
        <el-tooltip content="Return to Requisition List" placement="top">
          <el-button @click="$router.push('/issue-requisition-lists')" class="!rounded-xl font-bold uppercase tracking-widest text-[10px] px-6 !bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none hover:opacity-90">
            Back to List
          </el-button>
        </el-tooltip>
        <el-tooltip content="Modify this Requisition" placement="top">
          <el-button 
            v-can:edit="'issueToolStripMenuItem'"
            size="large" 
            @click="$router.push(`/issue-requisition-edit/${form.id}`)" 
            class="!rounded-xl font-black uppercase tracking-widest text-[10px] px-8 shadow-lg shadow-primary/20 !bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90"
          >
            Edit Requisition
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Info Grid -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Issuing Department</span>
        <span class="text-lg font-black text-slate-700 uppercase tracking-tight">{{ form.department_name || 'Not Assigned' }}</span>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Source Store</span>
        <span class="text-lg font-black text-slate-700 uppercase tracking-tight">{{ form.store_name || 'General Warehouse' }}</span>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Log Date</span>
        <span class="text-lg font-black text-slate-700 tracking-tight">{{ form.date }}</span>
      </div>
    </div>

    <!-- Items Table -->
    <div class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-8">
      <div class="p-6 border-b border-gray-50 flex items-center justify-between">
         <div class="flex items-center gap-2">
            <span class="w-1.5 h-6 bg-rose-500 rounded-full"></span>
            <h3 class="font-black text-slate-700 uppercase tracking-widest text-xs">Material Requirement List</h3>
         </div>
         <span class="px-4 py-1 bg-slate-100 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-widest">
           Total line items: {{ form.items.length }}
         </span>
      </div>
      
      <table class="min-w-full border-collapse text-xs">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase tracking-widest font-black text-[9px]">
          <tr>
            <th class="th-view w-[60px] text-center">SL</th>
            <th class="th-view text-left">ITEM DESCRIPTION</th>
            <th class="th-view w-[120px] text-center">UOM</th>
            <th class="th-view w-[150px] text-right">QUANTITY</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in form.items" :key="index" class="border-b border-gray-50 last:border-0">
            <td class="td-view text-center font-bold text-gray-300">{{ index + 1 }}</td>
            <td class="td-view font-black text-slate-700 uppercase tracking-tight">
              <div class="flex flex-col">
                <span>{{ item.item_name }}</span>
                <span class="text-[9px] text-slate-400 font-bold uppercase tracking-widest">CODE: {{ item.item_code }}</span>
              </div>
            </td>
            <td class="td-view text-center font-bold text-slate-500">{{ item.uom }}</td>
            <td class="td-view text-right font-black text-slate-800 text-sm tracking-tighter">{{ item.quantity }}</td>
          </tr>
        </tbody>
        <tfoot class="bg-slate-800 text-white">
           <tr>
             <td colspan="3" class="px-6 py-4 text-right font-black uppercase tracking-widest text-[9px]">Aggrigate Quantity Issue</td>
             <td class="px-6 py-4 text-right font-black text-xl tracking-tighter">{{ totalQuantity }}</td>
           </tr>
        </tfoot>
      </table>
    </div>

    <!-- Remarks Section -->
    <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
       <div class="flex items-center gap-2 mb-4">
          <el-icon class="text-rose-500"><Document /></el-icon>
          <h3 class="font-black text-slate-700 uppercase tracking-widest text-xs">Issuance Remarks & Justification</h3>
       </div>
       <p class="text-slate-500 text-sm leading-relaxed italic border-l-4 border-rose-100 pl-6 py-2">
         {{ form.reason || 'No remarks provided for this transaction.' }}
       </p>
    </div>

    <!-- Print Action -->
    <div class="mt-10 flex justify-center">
       <el-tooltip content="Download Report as PDF" placement="top">
         <el-button 
            v-can:print="'issueToolStripMenuItem'"
            plain 
            class="!rounded-2xl !border-dashed !border-2 !px-12 font-black uppercase tracking-[0.2em] text-[10px] !border-[var(--save-btn-bg)] !text-[var(--save-btn-bg)] bg-transparent hover:bg-[var(--save-btn-bg)] hover:text-[var(--save-btn-color)] transition-all"
         >
            Generate Official PDF Document
         </el-button>
       </el-tooltip>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useIRStore } from '@/stores/inventory/transaction/irStore'
import { Share, Document, Printer } from '@element-plus/icons-vue'

const store = useIRStore()
const route = useRoute()

const form = ref({
  id: route.params.id,
  ir_no: 'IR-2026-0089',
  date: '2026-03-05',
  department_name: 'Textile Production Floor',
  store_name: 'Raw Material Warehouse-01',
  reason: 'Required for Batch #892 production run. Urgent consumption for local orders.',
  status: 'Approved',
  items: [
    { item_code: 'RM-501', item_name: 'Cotton Yarn 40s Comb', uom: 'Kgs', quantity: 250 },
    { item_code: 'RM-512', item_name: 'Polyester Fiber High Density', uom: 'Kgs', quantity: 120 }
  ]
})

const totalQuantity = computed(() => {
  return form.value.items.reduce((sum, item) => sum + item.quantity, 0)
})

const getStatusClass = (status) => {
  const base = 'px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border '
  if (status === 'Draft') return base + 'bg-slate-50 text-slate-500 border-slate-200'
  if (status === 'Pending') return base + 'bg-orange-50 text-orange-600 border-orange-200 shadow-sm shadow-orange-100'
  if (status === 'Approved') return base + 'bg-green-50 text-green-700 border-green-200 shadow-sm shadow-green-100'
  if (status === 'Rejected') return base + 'bg-red-50 text-red-600 border-red-200'
  return base + 'bg-blue-50 text-blue-600 border-blue-200'
}
</script>

<style scoped>
.ir-view {
  background-color: rgba(248, 250, 252, 0.5);
  min-height: 100vh;
  color: #334155;
}

.th-view {
  padding: 1rem 1.5rem !important;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
}

.td-view {
  padding: 1.5rem 1.5rem !important;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
}

.status-badge-view {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>

