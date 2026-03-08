<template>
  <div class="bg-white rounded-lg shadow p-6 mb-6">
    <h2 class="text-xl font-medium mb-4">Approval Timeline</h2>
    <el-steps :active="currentStep" finish-status="success" direction="vertical">
      <el-step
        v-for="(step, index) in steps"
        :key="index"
        :title="step.name"
        :description="getStepDescription(step)"
      >
        <template #icon v-if="getStepStatus(index) === 'rejected'">
          <i class="ri-close-circle-fill text-red-500"></i>
        </template>
        <template #icon v-if="getStepStatus(index) === 'sent-back'">
          <i class="ri-arrow-go-back-line text-indigo-500"></i>
        </template>
      </el-step>
    </el-steps>
  </div>
</template>

<script setup lang="ts">


const props = defineProps<{
  steps: any[]
  currentStep: number
  rejectedAt?: number
  sentBackAt?: number
}>()

function getStepDescription(step: any) {
  let desc = `Approver: ${step.approverType} (${step.approverId || 'Not Assigned'})`
  if (step.actedBy) {
    desc += ` • Acted by: ${step.actedBy} on ${step.actedAt}`
  }
  return desc
}

function getStepStatus(index: number) {
  const stepNo = index + 1
  if (props.rejectedAt === stepNo) return 'rejected'
  if (props.sentBackAt === stepNo) return 'sent-back'
  if (stepNo < props.currentStep) return 'success'
  if (stepNo === props.currentStep) return 'process'
  return 'wait'
}
</script>

<style scoped>
/* Tailwind styling */
</style>
