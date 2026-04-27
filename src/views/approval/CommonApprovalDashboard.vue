<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-800 tracking-tight">Common Approval Dashboard</h2>
      <el-button class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none font-bold shadow-sm" @click="$router.push('/common-approval/pending')">
        View Pending Approvals
      </el-button>
    </div>

    <!-- Summary Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-8">
      <div v-for="card in summaryCards" :key="card.label" class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 transition-transform hover:scale-[1.02]">
        <div :class="['w-12 h-12 rounded-full flex items-center justify-center', card.iconBg, card.iconColor]">
            <el-icon class="text-2xl"><component :is="card.icon" /></el-icon>
        </div>
        <div>
          <p class="text-sm font-semibold text-gray-500 uppercase tracking-wider">{{ card.label }}</p>
          <h3 class="text-3xl font-black text-gray-800">{{ card.value }}</h3>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Type-wise Count Table -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div class="px-6 py-4 border-b border-gray-100 bg-gray-50">
                <h3 class="font-bold text-gray-700 uppercase text-xs tracking-widest">Type-wise Statistics</h3>
            </div>
            <div v-loading="store.loading" class="overflow-x-auto">
                <table class="w-full border-collapse">
                <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black text-[11px]">
                    <tr>
                    <th class="p-3 border-b text-center w-12">SL</th>
                    <th class="p-3 border-b text-left">Type</th>
                    <th class="p-3 border-b text-center">Pending</th>
                    <th class="p-3 border-b text-center">Approved</th>
                    <th class="p-3 border-b text-center text-red-500">Rejected</th>
                    <th class="p-3 border-b text-center text-orange-500">On Hold</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(item, index) in store.summary.typeWiseCounts" :key="index" class="hover:bg-gray-50 transition-colors">
                    <td class="p-3 border-b text-center font-bold text-gray-400">{{ index + 1 }}</td>
                    <td class="p-3 border-b font-black text-gray-700 uppercase italic whitespace-normal break-words leading-snug">{{ item.transactionType || item.type }}</td>
                    <td class="p-3 border-b text-center font-bold text-orange-600">{{ item.pendingCount || 0 }}</td>
                    <td class="p-3 border-b text-center font-bold text-green-600">{{ item.approvedCount || 0 }}</td>
                    <td class="p-3 border-b text-center font-bold text-red-600">{{ item.rejectedCount || 0 }}</td>
                    <td class="p-3 border-b text-center font-bold text-orange-400">{{ item.onHoldCount || 0 }}</td>
                    </tr>
                    <tr v-if="!store.loading && (!store.summary.typeWiseCounts || store.summary.typeWiseCounts.length === 0)">
                    <td colspan="6" class="p-10 text-center text-gray-400 italic">No type-wise data found.</td>
                    </tr>
                </tbody>
                </table>
            </div>
        </div>

        <!-- Configuration Table -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div class="px-6 py-4 border-b border-gray-100 bg-gray-50">
                <h3 class="font-bold text-gray-700 uppercase text-xs tracking-widest">Approval Configuration</h3>
            </div>
            <div v-loading="store.loading" class="overflow-x-auto">
                <table class="w-full border-collapse">
                <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black text-[11px]">
                    <tr>
                    <th class="p-3 border-b text-center w-12">SL</th>
                    <th class="p-3 border-b text-center w-24">ID</th>
                    <th class="p-3 border-b text-left">Type Name</th>
                    <th class="p-3 border-b text-center w-24">On</th>
                    <th class="p-3 border-b text-center w-24">Stages</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(item, index) in store.configuration" :key="item.transactionTypeId" class="hover:bg-gray-50 transition-colors">
                    <td class="p-3 border-b text-center font-bold text-gray-400">{{ index + 1 }}</td>
                    <td class="p-3 border-b text-center text-gray-500 font-mono">{{ item.transactionTypeId }}</td>
                    <td class="p-3 border-b font-bold text-gray-700 whitespace-normal break-words leading-snug">{{ item.typeName }}</td>
                    <td class="p-3 border-b text-center">
                        <el-tag :type="item.isApprovalOn ? 'success' : 'danger'" size="small">{{ item.isApprovalOn ? 'ON' : 'OFF' }}</el-tag>
                    </td>
                    <td class="p-3 border-b text-center font-black text-blue-600">{{ item.totalStages || 0 }}</td>
                    </tr>
                    <tr v-if="!store.loading && store.configuration.length === 0">
                    <td colspan="5" class="p-10 text-center text-gray-400 italic">No configuration found.</td>
                    </tr>
                </tbody>
                </table>
            </div>
        </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useCommonApprovalStore } from '@/stores/commonApprovalStore'
import { Timer, Check, Close, Warning } from '@element-plus/icons-vue'

const store = useCommonApprovalStore()

const summaryCards = computed(() => [
  { label: 'Total Pending', value: store.summary.totalPending, icon: Timer, iconBg: 'bg-orange-100', iconColor: 'text-orange-600' },
  { label: 'Approved Today', value: store.summary.approvedToday, icon: Check, iconBg: 'bg-green-100', iconColor: 'text-green-600' },
  { label: 'Rejected Today', value: store.summary.rejectedToday, icon: Close, iconBg: 'bg-red-100', iconColor: 'text-red-600' },
  { label: 'On Hold', value: store.summary.onHoldCount, icon: Warning, iconBg: 'bg-yellow-100', iconColor: 'text-yellow-600' },
])

onMounted(() => {
  store.fetchSummary()
  store.fetchConfiguration()
})
</script>

<style scoped>
th { font-size: 11px; }
td { font-size: 13px; }
</style>
