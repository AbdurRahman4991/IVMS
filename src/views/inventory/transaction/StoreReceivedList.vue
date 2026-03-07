<template>
  <div class="mob sr-list">
    <!-- Header -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-bold text-gray-700 uppercase tracking-tight">Store Received (SR) List</h2>
      <el-button type="primary" @click="$router.push('/store-received-create')">
        <el-icon class="mr-1"><Plus /></el-icon> New SR
      </el-button>
    </div>

    <!-- Filters -->
    <div class="bg-white p-3 border border-gray-200 rounded shadow-sm mb-4">
      <el-form :inline="true" :model="store.filters" size="default">
        <el-form-item label="Search">
          <el-input v-model="store.filters.search" placeholder="SR No / MRR No..." clearable @keyup.enter="handleSearch" class="!w-48" />
        </el-form-item>
        <el-form-item label="Status">
          <el-select v-model="store.filters.status" placeholder="All" clearable class="!w-32">
            <el-option label="Stored" value="Stored" />
            <el-option label="Pending" value="Pending" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">Search</el-button>
          <el-button @click="resetFilters">Reset</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- Table -->
    <div class="max-h-[600px] overflow-y-auto border border-gray-300 rounded shadow-sm">
      <table class="min-w-full border-collapse text-xs">
        <thead class="bg-secondary text-white sticky top-0 z-10 font-bold">
          <tr>
            <th class="th w-[50px] text-center">SL</th>
            <th class="th w-[130px]">SR Number</th>
            <th class="th w-[100px]">Date</th>
            <th class="th w-[130px]">MRR Number</th>
            <th class="th min-w-[200px]">Destination Store</th>
            <th class="th w-[100px] text-center">Items</th>
            <th class="th w-[100px]">Status</th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in store.srs" :key="row.id || index" class="hover:bg-gray-50 border-b border-gray-200">
            <td class="td text-center">{{ index + 1 }}</td>
            <td class="td font-bold text-blue-600">{{ row.sr_no || 'DRAFT' }}</td>
            <td class="td">{{ row.date }}</td>
            <td class="td font-mono text-slate-500 italic">{{ row.mrr_no }}</td>
            <td class="td uppercase font-black tracking-tighter">{{ row.warehouse_name }}</td>
            <td class="td text-center">{{ row.items_count }}</td>
            <td class="td">
              <span :class="getStatusClass(row.status)" class="px-2 py-0.5 rounded text-[10px] font-black uppercase">
                {{ row.status }}
              </span>
            </td>
            <td class="td text-center">
              <div class="flex justify-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                <el-button 
                  size="small" 
                  type="info" 
                  plain 
                  @click="$router.push(`/store-received-view/${row.id}`)" 
                  class="!border-none !bg-slate-100 hover:!bg-slate-200 !text-slate-600 font-bold"
                >
                  View
                </el-button>
                <el-button 
                  size="small" 
                  type="primary" 
                  plain 
                  @click="$router.push(`/store-received-edit/${row.id}`)" 
                  class="hover:shadow-md !border-sky-200 !text-sky-600 font-bold"
                >
                  Process
                </el-button>
              </div>
            </td>
          </tr>
          <tr v-if="store.srs.length === 0">
             <td colspan="8" class="td text-center text-gray-400 py-16 bg-gray-50 italic">Storage pipeline empty.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useSRStore } from '@/stores/inventory/transaction/srStore'
import { Plus } from '@element-plus/icons-vue'

const store = useSRStore()
const router = useRouter()

onMounted(() => store.fetchSRs())

const getStatusClass = (status) => {
  if (status === 'Stored') return 'bg-green-100 text-green-700'
  return 'bg-blue-100 text-blue-700'
}

const handleSearch = () => store.fetchSRs(1)
const resetFilters = () => { store.filters = { search: '', status: '' }; store.fetchSRs(1) }
</script>

<style scoped>
.sr-list { @apply bg-gray-50 p-4 min-h-screen text-gray-700; }
.th { border: 1px solid #064e3b; padding: 0.6rem; text-align: left; }
.td { border: 1px solid #e5e7eb; padding: 0.5rem 0.6rem; }
.bg-secondary { background-color: #065f46; }
</style>
