<template>
  <div class="mob po-list pb-10">
    <!-- Action Header -->
    <div class="flex justify-between items-center mb-8 bg-white p-6 rounded-[2rem] shadow-2xl shadow-gray-100 border border-gray-50 sticky top-0 z-30">
      <div>
        <h1 class="text-2xl font-black text-gray-800 tracking-tight text-green-700">Purchase Orders (Premium)</h1>
        <p class="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-0.5">Corporate Procurement Pipeline</p>
      </div>
      <div class="flex gap-3">
        <el-tooltip :content="isFilterVisible ? 'Hide Filters' : 'Show Filters'" placement="top">
          <el-button @click="isFilterVisible = !isFilterVisible" :type="isFilterVisible ? 'primary' : 'default'" class="!rounded-xl !h-12 !px-6">
            <el-icon class="mr-2"><Filter /></el-icon> {{ isFilterVisible ? 'Hide Filters' : 'Toggle Filters' }}
          </el-button>
        </el-tooltip>
        <el-tooltip content="Create New Purchase Order" placement="top">
          <el-button class="!h-12 !px-8 !rounded-2xl font-black shadow-xl !bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90" @click="$router.push('/purchase-order-drawer-create')">
             <el-icon class="mr-2"><Plus /></el-icon> NEW ORDER
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table Section -->
    <div class="bg-white rounded-[2rem] shadow-2xl shadow-gray-100 border border-gray-100 overflow-hidden">
      <div class="max-h-[600px] overflow-y-auto">
        <table class="min-w-full border-collapse">
          <thead>
            <tr class="bg-slate-900 border-none sticky top-0 z-20">
              <th class="ph-th w-[70px] text-center border-none">SL</th>
              <th class="ph-th border-none">PO NUMBER</th>
              <th class="ph-th border-none">DATE</th>
              <th class="ph-th border-none">SUPPLIER</th>
              <th class="ph-th w-[100px] text-center border-none">SKUS</th>
              <th class="ph-th w-[140px] text-right border-none">NET VALUE</th>
              <th class="ph-th w-[150px] border-none text-center">STATUS</th>
              <th class="ph-th w-[150px] text-center border-none">ACTION</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, index) in store.pos" :key="row.id || index" class="hover:bg-green-50/30 transition-all border-b border-gray-50 last:border-none group">
              <td class="ph-td text-center font-bold text-gray-400 border-none">{{ index + 1 }}</td>
              <td class="ph-td border-none">
                <div class="font-mono font-black text-green-700 bg-green-50 px-3 py-1 rounded-lg border border-green-100 inline-block tracking-tighter">
                  {{ row.po_no || 'DRAFT-PO' }}
                </div>
              </td>
              <td class="ph-td font-bold text-gray-600 border-none">{{ row.date }}</td>
              <td class="ph-td border-none font-black text-slate-800 uppercase tracking-tight">{{ row.supplier_name }}</td>
              <td class="ph-td text-center border-none">
                <span class="px-2 py-1 bg-slate-100 rounded-full font-black text-[10px] text-slate-500">{{ row.items_count || 0 }} SKU</span>
              </td>
              <td class="ph-td text-right font-mono font-black text-green-800 border-none tracking-tight">
                ৳{{ Number(row.total_amount || 0).toLocaleString() }}
              </td>
              <td class="ph-td border-none text-center">
                <div :class="getStatusClass(row.status)" class="status-pill inline-flex px-3 py-1 rounded-full border">
                  <div class="dot mr-2"></div>
                  {{ row.status }}
                </div>
              </td>
              <td class="ph-td text-center border-none">
                <div class="flex gap-2 justify-center">
                   <el-tooltip content="View Details" placement="top">
                     <el-button circle size="small" @click="$router.push(`/purchase-order-view/${row.id}`)" class="!bg-[var(--show-btn-bg)] !text-[var(--show-btn-color)] border-none hover:shadow-lg">
                        <el-icon><View /></el-icon>
                     </el-button>
                   </el-tooltip>
                   <el-tooltip content="Edit Order" placement="top">
                     <el-button circle size="small" class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none font-bold hover:opacity-90 shadow-sm transition-all hover:shadow-lg" @click="$router.push(`/purchase-order-drawer-edit/${row.id}`)">
                        <el-icon><Edit /></el-icon>
                     </el-button>
                   </el-tooltip>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { usePOStore } from '@/stores/inventory/transaction/poStore'
import { Plus, Filter, View, Edit } from '@element-plus/icons-vue'

const store = usePOStore()
const router = useRouter()
const isFilterVisible = ref(false)

onMounted(() => store.fetchPOs())

const getStatusClass = (status) => {
  const base = 'flex items-center text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border '
  if (status === 'Draft') return base + 'bg-slate-50 text-slate-600 border-slate-200'
  if (status === 'Pending') return base + 'bg-green-50 text-green-700 border-green-200'
  return base + 'bg-blue-50 text-blue-600'
}
</script>

<style scoped>
.ph-th { @apply !text-[10px] !font-black !text-gray-400 !uppercase !tracking-[0.2em] !py-6 !px-6; }
.ph-td { @apply !py-6 !px-6 !text-sm; }
.status-pill .dot { @apply w-1.5 h-1.5 rounded-full bg-current; }
</style>
