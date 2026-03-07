<template>
  <div class="inventory-dashboard pt-10 pb-20 px-4 max-w-2xl mx-auto">
    <!-- Header -->
    <div class="text-center mb-10">
      <h1 class="text-3xl font-black text-slate-800 tracking-tight uppercase">Inventory Operations</h1>
      <p class="text-xs font-bold text-slate-400 uppercase tracking-[0.3em] mt-2">Transaction Management Portal</p>
    </div>

    <!-- Operations List -->
    <div class="space-y-4">
      <div 
        v-for="item in operations" 
        :key="item.id"
        @click="$router.push(item.path)"
        class="operation-card group"
      >
        <div class="flex items-center justify-between w-full p-5">
          <div class="flex items-center gap-6">
            <!-- Icon Container -->
            <div :class="['icon-box', item.colorClass]">
              <el-icon class="text-2xl"><component :is="item.icon" /></el-icon>
            </div>
            
            <!-- Label Content -->
            <div>
              <h3 class="text-lg font-black text-slate-700 group-hover:text-primary transition-colors tracking-tight">
                {{ item.fullLabel }}
              </h3>
              <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">
                {{ item.shortLabel }} Module
              </p>
            </div>
          </div>

          <!-- Arrow -->
          <div class="opacity-0 group-hover:opacity-100 transform translate-x-4 group-hover:translate-x-0 transition-all duration-300">
            <el-icon class="text-xl text-primary"><ArrowRightBold /></el-icon>
          </div>
        </div>
      </div>
    </div>

    <!-- Footer Note -->
    <div class="mt-12 text-center">
      <p class="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Aman Group Inventory System v2.0</p>
    </div>
  </div>
</template>

<script setup>
import { 
  Document, 
  ShoppingCart, 
  Box, 
  Checked, 
  House, 
  Share,
  ArrowRightBold
} from '@element-plus/icons-vue'

const operations = [
  {
    id: 'pr',
    shortLabel: 'PR',
    fullLabel: 'Purchase Requisition',
    icon: Document,
    path: '/purchase-requisition-lists',
    colorClass: 'bg-blue-50 text-blue-600 border-blue-100'
  },
  {
    id: 'po',
    shortLabel: 'PO',
    fullLabel: 'Purchase Order',
    icon: ShoppingCart,
    path: '/purchase-order-lists',
    colorClass: 'bg-indigo-50 text-indigo-600 border-indigo-100'
  },
  {
    id: 'mrr',
    shortLabel: 'MRR',
    fullLabel: 'Material Receiving Report',
    icon: Box,
    path: '/material-received-lists',
    colorClass: 'bg-amber-50 text-amber-600 border-amber-100'
  },
  {
    id: 'qc',
    shortLabel: 'QC',
    fullLabel: 'Quality Control',
    icon: Checked,
    path: '/quality-certificate-lists',
    colorClass: 'bg-emerald-50 text-emerald-600 border-emerald-100'
  },
  {
    id: 'sr',
    shortLabel: 'SR',
    fullLabel: 'Store Requisition',
    icon: House,
    path: '/store-received-lists',
    colorClass: 'bg-cyan-50 text-cyan-600 border-cyan-100'
  },
  {
    id: 'is',
    shortLabel: 'IS',
    fullLabel: 'Issue Slip',
    icon: Share,
    path: '/issue-requisition-lists',
    colorClass: 'bg-rose-50 text-rose-600 border-rose-100'
  }
]
</script>

<style scoped>
.inventory-dashboard {
  background-color: var(--table-body-bg);
  min-height: 100vh;
}

.operation-card {
  @apply bg-white rounded-2xl border border-slate-100 shadow-sm cursor-pointer 
         transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 
         hover:-translate-y-1 active:scale-[0.98] flex;
}

.icon-box {
  @apply w-14 h-14 rounded-xl flex items-center justify-center border transition-all duration-300
         group-hover:scale-110 shadow-sm font-black;
}

:deep(.el-icon) {
  stroke-width: 2;
}
</style>
