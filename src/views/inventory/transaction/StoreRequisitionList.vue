<template>
  <div class="mob store-requisition-list">
    <!-- Header -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-bold text-gray-700 uppercase tracking-tight">Store Requisition List</h2>
      <el-tooltip content="Create New Store Requisition" placement="top">
        <el-button class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 font-bold shadow-sm" @click="$router.push('/store-requisition-create')">
          <el-icon class="mr-1"><Plus /></el-icon> New Requisition
        </el-button>
      </el-tooltip>
    </div>

    <!-- Filters -->
    <div class="bg-white p-3 border border-gray-200 rounded shadow-sm mb-4">
      <el-form :inline="true" :model="store.filters" size="default">
        <el-form-item label="Search">
          <el-input v-model="store.filters.search" placeholder="Req No / MRR No..." clearable @keyup.enter="handleSearch" class="!w-48" />
        </el-form-item>
        <el-form-item label="Status">
          <el-select v-model="store.filters.status" placeholder="All" clearable class="!w-32">
            <el-option label="Stored" value="Stored" />
            <el-option label="Pending" value="Pending" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-tooltip content="Run Search" placement="top">
            <el-button class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] !border-none hover:opacity-90 font-bold px-6" @click="handleSearch">Search</el-button>
          </el-tooltip>
          <el-tooltip content="Clear All Filters" placement="top">
            <el-button class="!bg-[var(--warning-btn-bg)] !text-[var(--warning-btn-color)] !border-none hover:opacity-90 font-bold px-6" @click="resetFilters">Reset</el-button>
          </el-tooltip>
        </el-form-item>
      </el-form>
    </div>

    <!-- Table -->
    <div class="max-h-[600px] overflow-y-auto border border-gray-300 rounded shadow-sm">
      <table class="min-w-full border-collapse text-xs">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10 font-bold">
          <tr>
            <th class="th w-[50px] text-center">SL</th>
            <th class="th w-[130px]">Requisition Number</th>
            <th class="th w-[100px]">Date</th>
            <th class="th w-[130px]">MRR Number</th>
            <th class="th min-w-[200px]">Destination Store</th>
            <th class="th w-[100px] text-center">Items</th>
            <th class="th w-[100px]">Status</th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in store.storeRequisitions" :key="row.id || index" class="hover:bg-gray-50 border-b border-gray-200">
            <td class="td text-center">{{ index + 1 }}</td>
            <td class="td font-bold">{{ row.sr_no || 'DRAFT' }}</td>
            <td class="td">{{ row.date }}</td>
            <td class="td font-mono italic">{{ row.mrr_no }}</td>
            <td class="td uppercase font-black tracking-tighter">{{ row.warehouse_name }}</td>
            <td class="td text-center">{{ row.items_count }}</td>
            <td class="td">
              <span :class="getStatusClass(row.status)" class="px-2 py-0.5 rounded text-[10px] font-black uppercase">
                {{ row.status }}
              </span>
            </td>
            <td class="td text-center">
              <div class="flex justify-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                <el-tooltip content="View Details" placement="top">
                  <el-button size="small" 
                    class="!bg-[var(--info-btn-bg)] !text-[var(--info-btn-color)] !border-none font-bold hover:opacity-90 shadow-sm transition-all" 
                    @click="$router.push(`/store-requisition-view/${row.id}`)" 
                  >
                    View
                  </el-button>
                </el-tooltip>
                <el-tooltip content="Process Requisition" placement="top">
                  <el-button size="small" 
                    class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] !border-none font-bold hover:opacity-90 shadow-sm transition-all" 
                    @click="$router.push(`/store-requisition-edit/${row.id}`)" 
                  >
                    Process
                  </el-button>
                </el-tooltip>
              </div>
            </td>
          </tr>
          <tr v-if="store.storeRequisitions.length === 0">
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
import { useStoreRequisitionStore } from '@/stores/inventory/transaction/storeRequisitionStore'
import { Plus } from '@element-plus/icons-vue'

const store = useStoreRequisitionStore()
const router = useRouter()

onMounted(() => store.fetchStoreRequisitions())

const getStatusClass = (status) => {
  if (status === 'Stored') return 'bg-green-100 text-green-700'
  return 'bg-blue-100 text-blue-700'
}

const handleSearch = () => store.fetchStoreRequisitions(1)
const resetFilters = () => { store.filters = { search: '', status: '' }; store.fetchStoreRequisitions(1) }
</script>

<style scoped>
.store-requisition-list { @apply bg-gray-50 p-4 min-h-screen text-gray-700; }
</style>
