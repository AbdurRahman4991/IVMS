<template>
  <div class="step-card bg-[#eef5ff] p-4 rounded-xl border border-[#d7e6ff] shadow-sm mb-4 transition-all hover:shadow-md">
    <div class="flex justify-between items-center mb-3 border-b border-[#cbdfff] pb-2">
      <div class="flex items-center gap-2">
        <span class="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
            {{ step.stepNo }}
        </span>
        <h3 class="text-sm font-bold text-blue-900 uppercase italic tracking-tight">{{ step.name || 'Untitled Step' }}</h3>
      </div>
      
      <div class="flex gap-1">
        <el-tooltip content="Move Up" placement="top">
          <el-button size="small" :disabled="isFirst" class="!bg-white !text-blue-600 border border-blue-200 hover:!bg-blue-50 font-bold" @click="$emit('move-up')">
            <el-icon><ArrowUp /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip content="Move Down" placement="top">
          <el-button size="small" :disabled="isLast" class="!bg-white !text-blue-600 border border-blue-200 hover:!bg-blue-50 font-bold" @click="$emit('move-down')">
            <el-icon><ArrowDown /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip content="Remove Step" placement="top">
          <el-button size="small" class="!bg-[var(--danger-btn-bg)] !text-white border-none hover:opacity-90 font-bold shadow-sm" @click="$emit('remove')">
            <el-icon><Delete /></el-icon>
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <el-form :model="step" label-position="top" size="small" class="dense-form">
      <el-row :gutter="12">
        <el-col :xs="24" :sm="12" :md="6">
          <el-form-item label="Step Name">
            <el-input v-model="step.name" placeholder="e.g. Dept. Head Approval" class="premium-input" />
          </el-form-item>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <el-form-item label="Approver Type">
            <el-select v-model="step.approverType" placeholder="Select type" @change="resetApprover" class="w-full premium-select">
              <el-option label="Specific User" value="user" />
              <el-option label="Role Based" value="role" />
              <el-option label="Designation" value="designation" />
              <el-option label="Immediate Manager" value="manager" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <el-form-item label="Approver Selection">
            <ApproverSelector :type="step.approverType" v-model="step.approverId" class="w-full" />
          </el-form-item>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <el-form-item label="Mode">
            <el-select v-model="step.mode" class="w-full premium-select">
              <el-option label="ANY ONE (Anyone can approve)" value="ANYONE" />
              <el-option label="ALL (Everyone must approve)" value="ALL" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :xs="12" :sm="8" :md="4">
          <el-form-item label="Min Approvers">
            <el-input-number v-model="step.minApprovers" :min="1" controls-position="right" class="w-full premium-input-number" />
          </el-form-item>
        </el-col>
        <el-col :xs="24" :sm="16" :md="10">
          <div class="flex gap-6 items-center h-full pt-1 md:pt-6">
            <el-checkbox v-model="step.canReject" label="Can Reject" class="premium-checkbox" />
            <el-checkbox v-model="step.canSendBack" label="Can Send Back" class="premium-checkbox" />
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
.premium-input :deep(.el-input__wrapper),
.premium-select :deep(.el-input__wrapper),
.premium-input-number :deep(.el-input__wrapper) {
    background-color: white !important;
    border-radius: 6px !important;
    box-shadow: 0 1px 2px rgba(0,0,0,0.05) !important;
}

.step-card :deep(.el-form-item__label) {
    font-size: 11px !important;
    font-weight: 700 !important;
    color: #4b5563 !important;
    text-transform: uppercase !important;
    letter-spacing: 0.025em !important;
    margin-bottom: 2px !important;
}

.premium-checkbox :deep(.el-checkbox__label) {
    font-weight: 600 !important;
    color: #1e40af !important;
}
</style>
