<template>
  <div class="bg-white p-3 rounded border border-gray-200 shadow-sm">
    <div class="flex justify-between items-center mb-2 border-b pb-2">
      <h3 class="text-sm font-bold text-gray-700">Step {{ step.stepNo }}: {{ step.name || 'New Step' }}</h3>
      <div class="flex gap-1">
        <el-tooltip content="Move Up" placement="top">
          <el-button type="primary" size="small" :disabled="isFirst" class="!bg-[var(--primary-btn-bg)] !text-white border-none hover:opacity-90 font-bold" @click="$emit('move-up')">
            <el-icon style="color: white !important;"><ArrowUp /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip content="Move Down" placement="top">
          <el-button type="primary" size="small" :disabled="isLast" class="!bg-[var(--primary-btn-bg)] !text-white border-none hover:opacity-90 font-bold" @click="$emit('move-down')">
            <el-icon style="color: white !important;"><ArrowDown /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip content="Remove" placement="top">
          <el-button type="danger" size="small" class="!bg-[var(--danger-btn-bg)] !text-white border-none hover:opacity-90 font-bold shadow-sm" @click="$emit('remove')">
            <el-icon style="color: white !important;"><Delete /></el-icon>
          </el-button>
        </el-tooltip>
      </div>
    </div>
    <el-form :model="step" label-position="top" size="small" class="dense-item-form">
      <el-row :gutter="10">
        <el-col :xs="24" :sm="12" :md="6">
          <el-form-item label="Step Name">
            <el-input v-model="step.name" placeholder="Enter step name" />
          </el-form-item>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <el-form-item label="Approver Type">
            <el-select v-model="step.approverType" placeholder="Select type" @change="resetApprover" class="w-full">
              <el-option label="User" value="user" />
              <el-option label="Role" value="role" />
              <el-option label="Designation" value="designation" />
              <el-option label="Manager" value="manager" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <el-form-item label="Approver">
            <ApproverSelector :type="step.approverType" v-model="step.approverId" class="w-full" />
          </el-form-item>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <el-form-item label="Approval Mode">
            <el-select v-model="step.mode" class="w-full">
              <el-option label="ANYONE" value="ANYONE" />
              <el-option label="ALL" value="ALL" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :xs="12" :sm="8" :md="4">
          <el-form-item label="Min Approvers">
            <el-input-number v-model="step.minApprovers" :min="1" controls-position="right" class="w-full" />
          </el-form-item>
        </el-col>
        <el-col :xs="24" :sm="16" :md="8">
          <div class="flex gap-4 items-center h-full pt-1 md:pt-6">
            <el-checkbox v-model="step.canReject" label="Can Reject" />
            <el-checkbox v-model="step.canSendBack" label="Can Send Back" />
          </div>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script setup lang="ts">

import ApproverSelector from '@/components/approval/ApproverSelector.vue'
import { ArrowUp, ArrowDown, Delete } from '@element-plus/icons-vue'

const props = defineProps({
  step: {
    type: Object as any,
    required: true,
  },
  isFirst: Boolean,
  isLast: Boolean,
})

const emit = defineEmits(['remove', 'move-up', 'move-down'])

function resetApprover() {
  props.step.approverId = null
}
</script>

<style scoped>
/* Tailwind handles layout */
</style>
