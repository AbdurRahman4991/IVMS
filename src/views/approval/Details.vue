<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-2xl font-semibold">Approval Details</h1>
    </div>
    <div class="bg-white rounded-lg shadow p-4 mb-6">
      <h2 class="text-xl font-medium mb-2">Request Info</h2>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="Document #">{{ request.documentNumber }}</el-descriptions-item>
        <el-descriptions-item label="Type">{{ request.type }}</el-descriptions-item>
        <el-descriptions-item label="Status">
          <ApprovalStatusBadge :status="request.status" />
        </el-descriptions-item>
        <el-descriptions-item label="Created At">{{ request.createdAt }}</el-descriptions-item>
      </el-descriptions>
    </div>
    <ApprovalTimeline :steps="request.steps" :currentStep="request.currentStep" />
    <ApprovalActionPanel :requestId="request.id" :availableActions="request.availableActions" @action="handleAction" />
    <ApprovalHistoryList :history="request.history" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useApprovalStore } from '@/stores/approvalStore'
import ApprovalStatusBadge from '@/components/approval/ApprovalStatusBadge.vue'
import ApprovalTimeline from '@/components/approval/ApprovalTimeline.vue'
import ApprovalActionPanel from '@/components/approval/ApprovalActionPanel.vue'
import ApprovalHistoryList from '@/components/approval/ApprovalHistoryList.vue'

const route = useRoute()
const store = useApprovalStore()
const request = ref({})

onMounted(async () => {
  const data = await store.fetchRequest(route.params.id as string)
  request.value = data
})

function handleAction(action: string) {
  store.actOnRequest(request.value.id, action)
}
</script>

<style scoped>
/* Tailwind styling */
</style>
