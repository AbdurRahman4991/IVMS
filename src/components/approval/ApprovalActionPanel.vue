<template>
  <div class="bg-white rounded-lg shadow p-6 mb-6 flex gap-4" v-if="availableActions && availableActions.length">
    <el-button 
      v-if="availableActions.includes('approve')" 
      type="success" 
      @click="emitAction('approve')"
    >
      <i class="ri-check-line mr-1"></i> Approve
    </el-button>

    <el-button 
      v-if="availableActions.includes('reject')" 
      type="danger" 
      @click="emitAction('reject')"
    >
      <i class="ri-close-line mr-1"></i> Reject
    </el-button>

    <el-button 
      v-if="availableActions.includes('send_back')" 
      type="warning" 
      @click="emitAction('send_back')"
    >
      <i class="ri-arrow-go-back-line mr-1"></i> Send Back
    </el-button>
  </div>
</template>

<script setup lang="ts">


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
