<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-2xl font-semibold">My Approvals Inbox</h1>
      <ApprovalFilterBar @filter="applyFilter" />
    </div>
    <el-table :data="requests" class="light-table" :cell-style="{ backgroundColor: 'var(--table-body-bg)', color: 'var(--table-body-color)' }" :header-cell-style="{ backgroundColor: 'var(--table-header-bg)', color: 'var(--table-header-color)' }" style="width: 100%">
      <el-table-column prop="documentNumber" label="Doc #" />
      <el-table-column prop="type" label="Type" />
      <el-table-column prop="status" label="Status" width="120">
        <template #default="{ row }">
          <ApprovalStatusBadge :status="row.status" />
        </template>
      </el-table-column>
      <el-table-column label="Actions" width="180" align="center">
        <template #default="{ row }">
          <el-tooltip content="View Approval Details" placement="top">
            <el-button size="small" @click="router.push(`/approval-setup/requests/${row.id}`)"><i class="ri-eye-line"></i></el-button>
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useApprovalStore } from '@/stores/approvalStore'
import ApprovalStatusBadge from '@/components/approval/ApprovalStatusBadge.vue'
import ApprovalFilterBar from '@/components/approval/ApprovalFilterBar.vue'

const router = useRouter()
const store = useApprovalStore()
const requests = computed(() => store.requests)

onMounted(async () => {
  await store.fetchInbox()
})

async function applyFilter(filter) {
  await store.fetchInbox(filter)
}
</script>

<style scoped>
/* Tailwind handles styling */
</style>
