<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-800 tracking-tight">Approval Dashboard</h2>
      <el-button class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none font-bold shadow-sm" @click="$router.push('/approvals/pending')">
        View All Pending
      </el-button>
    </div>

    <!-- Summary Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="bg-white p-6 rounded-2xl shadow-sm border border-orange-100 flex items-center gap-4 transition-transform hover:scale-[1.02]">
        <div class="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
            <el-icon class="text-2xl"><Timer /></el-icon>
        </div>
        <div>
          <p class="text-sm font-semibold text-gray-500 uppercase tracking-wider">Pending</p>
          <h3 class="text-3xl font-black text-gray-800">{{ store.dashboard.totalPending }}</h3>
        </div>
      </div>

      <div class="bg-white p-6 rounded-2xl shadow-sm border border-green-100 flex items-center gap-4 transition-transform hover:scale-[1.02]">
        <div class="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600">
            <el-icon class="text-2xl"><Check /></el-icon>
        </div>
        <div>
          <p class="text-sm font-semibold text-gray-500 uppercase tracking-wider">Approved</p>
          <h3 class="text-3xl font-black text-gray-800">{{ store.dashboard.totalApproved }}</h3>
        </div>
      </div>

      <div class="bg-white p-6 rounded-2xl shadow-sm border border-red-100 flex items-center gap-4 transition-transform hover:scale-[1.02]">
        <div class="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-red-600">
            <el-icon class="text-2xl"><Close /></el-icon>
        </div>
        <div>
          <p class="text-sm font-semibold text-gray-500 uppercase tracking-wider">Rejected</p>
          <h3 class="text-3xl font-black text-gray-800">{{ store.dashboard.totalRejected }}</h3>
        </div>
      </div>
    </div>

    <!-- Module-wise Count Table -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div class="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
        <h3 class="font-bold text-gray-700 uppercase text-xs tracking-widest">Module Statistics</h3>
        <el-button size="small" :icon="Refresh" @click="store.fetchDashboard">Refresh</el-button>
      </div>
      
      <div v-loading="store.loading" class="overflow-x-auto">
        <table class="w-full border-collapse">
          <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black text-[11px]">
            <tr>
              <th class="p-3 border-b border-gray-100 w-16 text-center">SL</th>
              <th class="p-3 border-b border-gray-100 text-left">Module</th>
              <th class="p-3 border-b border-gray-100 text-center">Pending</th>
              <th class="p-3 border-b border-gray-100 text-center">Approved</th>
              <th class="p-3 border-b border-gray-100 text-center">Rejected</th>
              <th class="p-3 border-b border-gray-100 text-center w-32">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(mod, index) in store.dashboard.modules" :key="mod.transactionTypeId" class="hover:bg-blue-50 transition-colors">
              <td class="p-3 border-b border-gray-50 text-center font-bold text-gray-400">{{ index + 1 }}</td>
              <td class="p-3 border-b border-gray-50 font-black text-gray-700 uppercase italic">{{ mod.displayName || mod.transactionTypeName }}</td>
              <td class="p-3 border-b border-gray-50 text-center">
                <span class="px-3 py-1 rounded-full bg-orange-100 text-orange-700 font-bold text-xs">{{ mod.pendingCount }}</span>
              </td>
              <td class="p-3 border-b border-gray-50 text-center text-green-600 font-bold">{{ mod.approvedCount }}</td>
              <td class="p-3 border-b border-gray-50 text-center text-red-600 font-bold">{{ mod.rejectedCount }}</td>
              <td class="p-3 border-b border-gray-50 text-center">
                <el-button 
                  size="small" 
                  class="!bg-blue-600 !text-white border-none font-bold"
                  @click="goToPending(mod)"
                >
                  View Pending
                </el-button>
              </td>
            </tr>
            <tr v-if="!store.loading && (!store.dashboard.modules || store.dashboard.modules.length === 0)">
              <td colspan="6" class="p-10 text-center text-gray-400 italic">No module data found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useApprovalStore } from '@/stores/approvalStore'
import { Timer, Check, Close, Refresh } from '@element-plus/icons-vue'

const store = useApprovalStore()
const router = useRouter()

const goToPending = (mod) => {
  store.resetFilters()
  // Use transactionTypeName as backend likely expects code for filtering
  store.filters.TransactionType = mod.transactionTypeName
  router.push('/approvals/pending')
}

onMounted(() => {
  store.fetchDashboard()
})
</script>

<style scoped>
.th { font-size: 11px; }
.td { font-size: 13px; }
</style>
