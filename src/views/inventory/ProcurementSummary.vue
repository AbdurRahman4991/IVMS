<template>
  <div class="mob procurement-summary pb-10 mt-28">
    <!-- Header -->
    <div class="flex justify-between items-center mb-6 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
      <div class="flex items-center gap-4">
        <div class="p-3 bg-blue-50 rounded-lg">
          <el-icon class="text-2xl text-blue-600"><Monitor /></el-icon>
        </div>
        <div>
          <h1 class="text-2xl font-black text-slate-800 tracking-tight">Procurement Summary</h1>
          <p class="text-xs font-bold text-blue-500 uppercase tracking-widest">Management Dashboard</p>
        </div>
      </div>
      <div class="flex gap-3">
        <el-button type="primary" plain @click="exportData">
          <el-icon class="mr-1"><Download /></el-icon> Export Report
        </el-button>
        <el-button type="primary" @click="refreshData" :loading="refreshing">
          <el-icon class="mr-1"><Refresh /></el-icon> Refresh
        </el-button>
      </div>
    </div>

    <!-- Filters Section -->
    <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm mb-6">
      <el-form :inline="true" :model="filters" size="default" class="flex flex-wrap gap-4">
        <el-form-item label="Date Range" class="!mb-0">
          <el-date-picker
            v-model="filters.dateRange"
            type="daterange"
            range-separator="To"
            start-placeholder="Start"
            end-placeholder="End"
            class="!w-[280px]"
          />
        </el-form-item>
        <el-form-item label="Supplier" class="!mb-0">
          <el-select v-model="filters.supplier_id" placeholder="All Suppliers" clearable class="!w-48">
            <el-option v-for="s in suppliers" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="Warehouse" class="!mb-0">
          <el-select v-model="filters.warehouse_id" placeholder="All Warehouses" clearable class="!w-48">
            <el-option v-for="w in warehouses" :key="w.id" :label="w.name" :value="w.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="Status" class="!mb-0">
          <el-select v-model="filters.status" placeholder="All Status" clearable class="!w-40">
            <el-option label="Pending" value="Pending" />
            <el-option label="Approved" value="Approved" />
            <el-option label="Completed" value="Completed" />
          </el-select>
        </el-form-item>
        <el-form-item class="!mb-0 !mr-0 ml-auto">
          <el-button type="primary" @click="handleFilter" class="!font-bold">Apply Filters</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- KPI Summary Section -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
      <div v-for="kpi in kpiData" :key="kpi.label" class="kpi-card group">
        <div class="flex justify-between items-start mb-4">
          <div :class="['p-3 rounded-lg shadow-sm transition-all group-hover:scale-110', kpi.bgClass]">
            <el-icon class="text-xl" :class="kpi.iconClass"><component :is="kpi.icon" /></el-icon>
          </div>
          <span :class="['text-[10px] font-black px-2 py-1 rounded shadow-inner uppercase tracking-tighter', kpi.trendClass]">
            {{ kpi.trend }}
          </span>
        </div>
        <div class="space-y-1">
          <h3 class="text-2xl font-black text-slate-800">{{ kpi.value }}</h3>
          <p class="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{{ kpi.label }}</p>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Procurement Overview -->
      <div class="summary-card">
        <div class="flex justify-between items-center mb-6">
          <h3 class="text-lg font-black text-slate-800 tracking-tight flex items-center gap-2">
            <span class="w-2 h-6 bg-blue-600 rounded-full"></span>
            Procurement Overview
          </h3>
          <el-radio-group v-model="procurementView" size="small">
            <el-radio-button label="Count" />
            <el-radio-button label="Value" />
          </el-radio-group>
        </div>
        <div class="space-y-6">
          <div v-for="item in procurementDetails" :key="item.name" class="space-y-2">
            <div class="flex justify-between text-xs font-bold uppercase text-slate-600">
              <span>{{ item.name }}</span>
              <span>{{ item.value }} / {{ item.total }}</span>
            </div>
            <div class="h-2 bg-slate-100 rounded-full overflow-hidden shadow-inner border border-slate-50">
              <div 
                class="h-full rounded-full transition-all duration-1000" 
                :class="item.colorClass"
                :style="{ width: (item.value / item.total * 100) + '%' }"
              ></div>
            </div>
            <div class="flex gap-2">
               <span v-for="status in item.subStatus" :key="status.label" 
                 class="text-[9px] font-black px-2 py-0.5 bg-slate-100 text-slate-500 rounded border border-slate-200 tracking-tighter uppercase">
                 {{ status.label }}: {{ status.count }}
               </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Inventory Movement & Returns -->
      <div class="summary-card bg-slate-50/50">
        <h3 class="text-lg font-black text-slate-800 tracking-tight mb-6 flex items-center gap-2">
          <span class="w-2 h-6 bg-red-500 rounded-full"></span>
          Movement & Returns
        </h3>
        <div class="grid grid-cols-2 gap-4">
          <!-- Return Blocks -->
          <div v-for="ret in returnMetrics" :key="ret.title" class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div class="flex items-center gap-2 mb-2">
              <div :class="['p-2 rounded-lg text-white', ret.bgShadow]">
                <el-icon><component :is="ret.icon" /></el-icon>
              </div>
              <span class="text-[10px] font-black text-slate-500 uppercase tracking-widest">{{ ret.title }}</span>
            </div>
            <div class="mt-4">
               <div class="text-xl font-black text-slate-800">{{ ret.value }}</div>
               <div class="text-[9px] font-bold text-red-500 uppercase">{{ ret.footer }}</div>
            </div>
          </div>
        </div>
        
        <div class="mt-8">
           <h4 class="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Stock Highlights</h4>
           <div class="space-y-3">
              <div v-for="stock in stockHighlights" :key="stock.item" class="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg shadow-sm">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded bg-slate-100 flex items-center justify-center font-black text-xs text-slate-500">{{ stock.code }}</div>
                  <div>
                    <div class="text-[11px] font-bold text-slate-800 leading-none mb-1">{{ stock.item }}</div>
                    <div class="text-[9px] font-bold text-slate-400 uppercase">{{ stock.category }}</div>
                  </div>
                </div>
                <div class="text-right">
                  <div class="text-xs font-black" :class="stock.qty < stock.min ? 'text-red-500' : 'text-slate-800'">{{ stock.qty }} {{ stock.uom }}</div>
                  <div class="text-[9px] font-bold text-slate-400 uppercase">Min: {{ stock.min }}</div>
                </div>
              </div>
           </div>
        </div>
      </div>
    </div>

    <!-- Detailed Section: Supplier Store Overview -->
    <div class="mt-8 bg-white p-6 rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div class="flex justify-between items-center mb-6">
        <h3 class="text-lg font-black text-slate-800 tracking-tight flex items-center gap-2">
          <span class="w-2 h-6 bg-teal-500 rounded-full"></span>
          Supplier Store Summary
        </h3>
        <el-input v-model="supplierSearch" placeholder="Search Supplier..." class="!w-64" clearable>
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
      </div>
      <div class="overflow-x-auto rounded-lg border border-slate-100">
        <table class="min-w-full border-collapse text-left">
          <thead class="bg-slate-50 font-black text-[10px] uppercase text-slate-500 tracking-widest">
            <tr>
              <th class="p-4 border-b">Supplier Name</th>
              <th class="p-4 border-b text-center">Open POs</th>
              <th class="p-4 border-b text-right">Pending Value (৳)</th>
              <th class="p-4 border-b text-right">Last Received</th>
              <th class="p-4 border-b text-center">Performance</th>
              <th class="p-4 border-b text-center">Status</th>
            </tr>
          </thead>
          <tbody class="text-xs font-bold text-slate-700">
            <tr v-for="s in filteredSupplierStore" :key="s.supplier" class="hover:bg-teal-50/30 transition-colors border-b border-slate-50 last:border-none">
              <td class="p-4">
                <div class="font-black text-blue-600">{{ s.supplier }}</div>
                <div class="text-[9px] text-slate-400 uppercase">{{ s.category }}</div>
              </td>
              <td class="p-4 text-center">{{ s.openPo }}</td>
              <td class="p-4 text-right font-black">{{ s.pendingValue.toLocaleString() }}</td>
              <td class="p-4 text-right text-slate-500">{{ s.lastReceived }}</td>
              <td class="p-4 text-center">
                 <div class="flex justify-center gap-0.5">
                   <div v-for="i in 5" :key="i" class="w-1.5 h-3 rounded-full" 
                     :class="i <= s.rating ? 'bg-teal-500' : 'bg-slate-200'"></div>
                 </div>
              </td>
              <td class="p-4 text-center">
                 <span class="px-2 py-0.5 rounded text-[9px] font-black uppercase"
                   :class="s.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-600'">
                   {{ s.status }}
                 </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { 
  Monitor, ArrowUp, ArrowDown, ShoppingCart, Document, 
  TakeawayBox, Back, Files, Refresh, Download, Search, Warning, Box
} from '@element-plus/icons-vue'

const refreshing = ref(false)
const procurementView = ref('Count')
const supplierSearch = ref('')

const filters = reactive({
  dateRange: null,
  supplier_id: null,
  warehouse_id: null,
  status: null
})

// KPI Data with dummy values
const kpiData = ref([
  { label: 'Purchase Requisitions', value: '142', trend: '+12%', trendClass: 'bg-green-100 text-green-700', icon: 'Document', bgClass: 'bg-blue-50', iconClass: 'text-blue-600' },
  { label: 'Purchase Orders', value: '86', trend: '+5%', trendClass: 'bg-green-100 text-green-700', icon: 'ShoppingCart', bgClass: 'bg-indigo-50', iconClass: 'text-indigo-600' },
  { label: 'Stock Received (MRR)', value: '1,250', trend: '-2.4%', trendClass: 'bg-red-100 text-red-700', icon: 'TakeawayBox', bgClass: 'bg-teal-50', iconClass: 'text-teal-600' },
  { label: 'Stock Requisition (SR)', value: '412', trend: '+18%', trendClass: 'bg-green-100 text-green-700', icon: 'Files', bgClass: 'bg-purple-50', iconClass: 'text-purple-600' },
  { label: 'Inventory Issues (IS)', value: '985', trend: '+8.2%', trendClass: 'bg-green-100 text-green-700', icon: 'Box', bgClass: 'bg-amber-50', iconClass: 'text-amber-600' },
])

const procurementDetails = ref([
  { name: 'PR Conversion Rate', value: 86, total: 142, colorClass: 'bg-blue-500', subStatus: [{ label: 'Open', count: 12 }, { label: 'In-Process', count: 44 }] },
  { name: 'PO Fulfillment (MRR)', value: 1120, total: 1250, colorClass: 'bg-teal-500', subStatus: [{ label: 'Pending GRN', count: 8 }, { label: 'Invoiced', count: 1202 }] },
  { name: 'SR Fulfillment (IS)', value: 380, total: 412, colorClass: 'bg-purple-500', subStatus: [{ label: 'Pending Issue', count: 15 }, { label: 'Partial', count: 17 }] },
])

const returnMetrics = ref([
  { title: 'MRR Return Total', value: '৳ 14.5L', footer: '24 Successful Returns', icon: 'Back', bgShadow: 'bg-red-500 shadow-red-200' },
  { title: 'IS Return Total', value: '480 Units', footer: 'Defect Rate: 1.2%', icon: 'Refresh', bgShadow: 'bg-orange-500 shadow-orange-200' },
])

const stockHighlights = ref([
  { code: 'C-01', item: 'Cement OPC 50KG', category: 'Raw Materials', qty: 120, min: 300, uom: 'Bags' },
  { code: 'G-12', item: 'Gypsum Raw', category: 'Raw Materials', qty: 2450, min: 1000, uom: 'MT' },
  { code: 'S-05', item: 'Safety Helmet', category: 'Safety Gear', qty: 15, min: 20, uom: 'Pcs' },
])

const supplierStoreData = ref([
  { supplier: 'UltraCem Industries', category: 'Cement', openPo: 12, pendingValue: 1250000, lastReceived: '12-Feb-2026', rating: 4, status: 'Active' },
  { supplier: 'BuildRight Corp', category: 'Aggregates', openPo: 5, pendingValue: 480000, lastReceived: '01-Mar-2026', rating: 3, status: 'Pending' },
  { supplier: 'CemCore Ltd', category: 'Clinker', openPo: 8, pendingValue: 2100000, lastReceived: '24-Feb-2026', rating: 5, status: 'Active' },
  { supplier: 'StrongBase Cement', category: 'Chemicals', openPo: 2, pendingValue: 95000, lastReceived: '15-Jan-2026', rating: 2, status: 'Active' },
])

const suppliers = ref([
  { id: 1, name: 'UltraCem Industries' },
  { id: 2, name: 'BuildRight Corp' },
  { id: 3, name: 'CemCore Ltd' }
])

const warehouses = ref([
  { id: 1, name: 'Dhaka Main WH' },
  { id: 2, name: 'Chattogram Store' },
  { id: 3, name: 'Site Warehouse A' }
])

const filteredSupplierStore = computed(() => {
  const query = supplierSearch.value.toLowerCase()
  if (!query) return supplierStoreData.value
  return supplierStoreData.value.filter(s => 
    s.supplier.toLowerCase().includes(query) || 
    s.category.toLowerCase().includes(query)
  )
})

const handleFilter = () => {
  console.log('Filtering with:', filters)
  refreshData()
}

const refreshData = () => {
  refreshing.value = true
  setTimeout(() => {
    refreshing.value = false
  }, 800)
}

const exportData = () => {
  console.log('Exporting data...')
}
</script>

<style scoped>
.procurement-summary {
  background-color: #f8fafc;
  padding-left: 1.5rem;
  padding-right: 1.5rem;
  min-height: 100vh;
  font-family: 'Outfit', ui-sans-serif, system-ui, sans-serif;
}

.kpi-card {
  background: white;
  padding: 1.25rem;
  border-radius: 1rem;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.kpi-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 20px -5px rgba(0, 0, 0, 0.1);
  border-color: #3b82f6;
}

.summary-card {
  background: white;
  padding: 1.5rem;
  border-radius: 1.25rem;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

:deep(.el-form-item__label) {
  font-weight: 900 !important;
  font-size: 10px !important;
  text-transform: uppercase !important;
  color: #64748b !important;
  padding-bottom: 0 !important;
  margin-bottom: -4px !important;
}

:deep(.el-input__wrapper) {
  box-shadow: none !important;
  border: 1px solid #e2e8f0 !important;
  border-radius: 8px !important;
  background-color: #f8fafc !important;
}

:deep(.el-radio-button__inner) {
  font-weight: 800 !important;
  font-size: 10px !important;
  text-transform: uppercase !important;
}
</style>
