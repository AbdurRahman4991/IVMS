<template>
  <div class="mob qc-list">
    <!-- Header -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-bold text-gray-700 uppercase tracking-tight">Quality Certificate (QC) List</h2>
      <el-button type="primary" @click="$router.push('/quality-certificate-create')">
        <el-icon class="mr-1"><Plus /></el-icon> New QC
      </el-button>
    </div>

    <!-- Filters -->
    <div class="bg-white p-3 border border-gray-200 rounded shadow-sm mb-4">
      <el-form :inline="true" :model="store.filters" size="default">
        <el-form-item label="Search">
          <el-input v-model="store.filters.search" placeholder="QC No / MRR No..." clearable @keyup.enter="handleSearch" class="!w-48" />
        </el-form-item>
        <el-form-item label="Status">
          <el-select v-model="store.filters.status" placeholder="All" clearable class="!w-32">
            <el-option label="Pending" value="Pending" />
            <el-option label="Passed" value="Passed" />
            <el-option label="Failed" value="Failed" />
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
            <th class="th w-[130px]">QC Number</th>
            <th class="th w-[100px]">Date</th>
            <th class="th w-[130px]">MRR Number</th>
            <th class="th min-w-[200px]">Inspected Material</th>
            <th class="th w-[100px] text-center">Samples</th>
            <th class="th w-[100px]">Result</th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in store.qcs" :key="row.id || index" class="hover:bg-gray-50 border-b border-gray-200">
            <td class="td text-center">{{ index + 1 }}</td>
            <td class="td font-bold text-blue-600">{{ row.qc_no || 'TBD' }}</td>
            <td class="td">{{ row.date }}</td>
            <td class="td font-mono">{{ row.mrr_no }}</td>
            <td class="td font-semibold tracking-tight">{{ row.material_name }}</td>
            <td class="td text-center">{{ row.sample_qty }}</td>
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
                  @click="$router.push(`/quality-certificate-view/${row.id}`)" 
                  class="!border-none !bg-slate-100 hover:!bg-slate-200 !text-slate-600 font-bold"
                >
                  View
                </el-button>
                <el-button 
                  size="small" 
                  type="primary" 
                  plain 
                  @click="$router.push(`/quality-certificate-edit/${row.id}`)" 
                  class="hover:shadow-md !border-sky-200 !text-sky-600 font-bold"
                >
                  Verify
                </el-button>
              </div>
            </td>
          </tr>
          <tr v-if="store.qcs.length === 0">
             <td colspan="8" class="td text-center text-gray-400 py-16 bg-gray-50 italic">Waiting for inspections.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQCStore } from '@/stores/inventory/transaction/qcStore'
import { Plus } from '@element-plus/icons-vue'

const store = useQCStore()
const router = useRouter()

onMounted(() => store.fetchQCs())

const getStatusClass = (status) => {
  if (status === 'Passed') return 'bg-green-100 text-green-700'
  if (status === 'Failed') return 'bg-red-100 text-red-700'
  return 'bg-blue-100 text-blue-700'
}

const handleSearch = () => store.fetchQCs(1)
const resetFilters = () => { store.filters = { search: '', status: '' }; store.fetchQCs(1) }
</script>

<style scoped>
.qc-list { @apply bg-gray-50 p-4 min-h-screen text-gray-700; }
.th { border: 1px solid #1e3a8a; padding: 0.6rem; text-align: left; }
.td { border: 1px solid #e5e7eb; padding: 0.5rem 0.6rem; }
.bg-secondary { background-color: #334155; }
</style>
