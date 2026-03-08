<template>
  <div class="bg-white rounded-lg shadow p-6 mb-6 flex gap-4" v-if="availableActions && availableActions.length">
    <el-tooltip content="Approve Document" placement="top" v-if="availableActions.includes('approve')">
      <el-button 
        type="success" 
        @click="emitAction('approve')"
      >
        <el-icon class="mr-1"><Check /></el-icon> Approve
      </el-button>
    </el-tooltip>

    <el-tooltip content="Reject Document" placement="top" v-if="availableActions.includes('reject')">
      <el-button 
        type="danger" 
        @click="emitAction('reject')"
      >
        <el-icon class="mr-1"><Close /></el-icon> Reject
      </el-button>
    </el-tooltip>

    <el-tooltip content="Send Back to Previous Step" placement="top" v-if="availableActions.includes('send_back')">
      <el-button 
        type="warning" 
        @click="emitAction('send_back')"
      >
        <el-icon class="mr-1"><RefreshLeft /></el-icon> Send Back
      </el-button>
    </el-tooltip>
  </div>
</template>

<script setup lang="ts">

import { Check, Close, RefreshLeft } from '@element-plus/icons-vue'

const props = defineProps<{
  requestId: string
  availableActions?: string[]
}>()

const emit = defineEmits(['action'])

function emitAction(action: string) {
  emit('action', action)
}
</script>

<style scoped>
</style>
