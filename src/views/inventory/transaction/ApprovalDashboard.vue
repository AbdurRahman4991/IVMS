<template>
  <div class="min-h-screen bg-slate-50 p-4 md:p-6">
    <div class="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 class="text-xl font-black uppercase tracking-tight text-slate-800">Approval Dashboard</h1>
        <p class="text-xs font-semibold text-slate-500">Current user wise approval, reject and cancel summary</p>
      </div>
      <div class="flex items-center gap-2">
        <el-button :icon="Refresh" :loading="store.loading" class="!font-bold" @click="() => loadDashboard(true)">Refresh</el-button>
        <el-button type="primary" class="!font-bold" @click="router.push('/document-approvals')">Document Approval</el-button>
      </div>
    </div>

    <div v-loading="store.loading" class="space-y-5">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div v-for="card in cards" :key="card.label" class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[11px] font-black uppercase tracking-wide text-slate-400">{{ card.label }}</p>
              <p class="mt-2 text-3xl font-black leading-none" :class="card.valueClass">{{ card.value }}</p>
            </div>
            <div class="rounded-md p-2" :class="card.iconClass">
              <el-icon class="text-xl"><component :is="card.icon" /></el-icon>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm xl:col-span-1">
          <div class="mb-4 flex items-center justify-between">
            <h2 class="text-sm font-black uppercase tracking-tight text-slate-700">Pending Summary</h2>
            <el-tag type="warning" effect="plain">{{ summary.pendingTotal }} Pending</el-tag>
          </div>
          <div class="space-y-3">
            <div v-for="row in pendingRows" :key="row.documentType" class="space-y-1">
              <div class="flex items-center justify-between text-xs font-bold">
                <span class="text-slate-600">{{ row.documentType }} Pending</span>
                <span class="text-slate-900">{{ row.pendingCount }}</span>
              </div>
              <el-progress :percentage="pendingPercent(row.pendingCount)" :show-text="false" :stroke-width="8" />
            </div>
          </div>
        </div>

        <div class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm xl:col-span-2">
          <div class="mb-4 flex items-center justify-between">
            <h2 class="text-sm font-black uppercase tracking-tight text-slate-700">Period Summary</h2>
            <span class="text-[11px] font-bold text-slate-400">Approved vs Cancelled/Rejected</span>
          </div>
          <div class="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div v-for="period in periodRows" :key="period.label" class="rounded-lg border border-slate-100 bg-slate-50 p-4">
              <p class="text-xs font-black uppercase tracking-wide text-slate-500">{{ period.label }}</p>
              <div class="mt-4 space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold text-emerald-700">Approved</span>
                  <span class="text-lg font-black text-emerald-700">{{ period.approved }}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold text-rose-700">Cancelled/Rejected</span>
                  <span class="text-lg font-black text-rose-700">{{ period.cancelled }}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold text-amber-700">Pending</span>
                  <span class="text-lg font-black text-amber-700">{{ period.pending }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="text-sm font-black uppercase tracking-tight text-slate-700">Recent Activity</h2>
          <el-button text type="primary" class="!font-bold" @click="router.push('/document-cancels')">Document Cancel</el-button>
        </div>
        <el-table :data="recentActivities" border stripe class="w-full" empty-text="No recent activity">
          <el-table-column prop="documentNo" label="Document No" min-width="150" />
          <el-table-column prop="documentType" label="Document Type" width="130" />
          <el-table-column label="Status" width="130">
            <template #default="{ row }">
              <el-tag :type="statusTag(row.status)" effect="plain">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="actionBy" label="Approved/Cancelled By" min-width="160" />
          <el-table-column label="Date" width="140">
            <template #default="{ row }">{{ formatDate(row.actionDate) }}</template>
          </el-table-column>
          <el-table-column prop="remarks" label="Remarks" min-width="220" show-overflow-tooltip />
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Refresh, Clock, CircleCheck, CircleClose, Calendar, Files } from '@element-plus/icons-vue'
import { useCommonApprovalStore } from '@/stores/commonApprovalStore'

const router = useRouter()
const store = useCommonApprovalStore()

const summary = computed(() => store.dashboardSummary)
const pendingRows = computed(() => summary.value.pendingByDocumentType || [])
const recentActivities = computed(() => summary.value.recentActivities || [])

const cards = computed(() => [
  { label: 'Pending Approval', value: summary.value.pendingTotal, icon: Clock, valueClass: 'text-amber-600', iconClass: 'bg-amber-50 text-amber-600' },
  { label: 'Today Approved', value: summary.value.todayApproved, icon: CircleCheck, valueClass: 'text-emerald-600', iconClass: 'bg-emerald-50 text-emerald-600' },
  { label: 'Today Cancelled', value: summary.value.todayCancelled, icon: CircleClose, valueClass: 'text-rose-600', iconClass: 'bg-rose-50 text-rose-600' },
  { label: 'This Week Approved', value: summary.value.weekApproved, icon: Calendar, valueClass: 'text-blue-600', iconClass: 'bg-blue-50 text-blue-600' },
  { label: 'This Week Cancelled', value: summary.value.weekCancelled, icon: CircleClose, valueClass: 'text-rose-600', iconClass: 'bg-rose-50 text-rose-600' },
  { label: 'This Month Approved', value: summary.value.monthApproved, icon: Files, valueClass: 'text-indigo-600', iconClass: 'bg-indigo-50 text-indigo-600' },
  { label: 'This Month Cancelled', value: summary.value.monthCancelled, icon: CircleClose, valueClass: 'text-rose-600', iconClass: 'bg-rose-50 text-rose-600' }
])

const periodRows = computed(() => [
  { label: 'Today', approved: summary.value.todayApproved, cancelled: summary.value.todayCancelled, pending: summary.value.todayPending },
  { label: 'This Week', approved: summary.value.weekApproved, cancelled: summary.value.weekCancelled, pending: summary.value.weekPending },
  { label: 'This Month', approved: summary.value.monthApproved, cancelled: summary.value.monthCancelled, pending: summary.value.monthPending }
])

const pendingPercent = (count) => {
  const total = Number(summary.value.pendingTotal || 0)
  return total > 0 ? Math.round((Number(count || 0) / total) * 100) : 0
}

const statusTag = (status = '') => {
  const value = String(status).toLowerCase()
  if (value.includes('approve')) return 'success'
  if (value.includes('reject') || value.includes('cancel')) return 'danger'
  return 'warning'
}

const formatDate = (value) => {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString()
}

const loadDashboard = (force = false) => store.fetchDashboardSummary(force)

onMounted(() => loadDashboard(false))
</script>
