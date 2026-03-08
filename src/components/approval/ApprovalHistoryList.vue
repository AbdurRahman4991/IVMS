<template>
  <div class="bg-white rounded-lg shadow p-6 mb-6">
    <h2 class="text-xl font-medium mb-4">Approval History</h2>
    <el-table 
      :data="history" 
      class="light-table" 
      :cell-style="{ backgroundColor: 'var(--table-body-bg)', color: 'var(--table-body-color)' }" 
      :header-cell-style="{ backgroundColor: 'var(--table-header-bg)', color: 'var(--table-header-color)' }"
    >
      <el-table-column prop="date" label="Date" width="180" />
      <el-table-column prop="user" label="User" width="180" />
      <el-table-column prop="action" label="Action" width="120">
        <template #default="{ row }">
          <span 
            :class="[
              'font-semibold',
              row.action === 'Approved' ? 'text-green-600' : 
              row.action === 'Rejected' ? 'text-red-600' : 
              row.action === 'Sent Back' ? 'text-indigo-600' : 'text-gray-600'
            ]"
          >
            {{ row.action }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="comments" label="Comments" />
    </el-table>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  history?: any[]
}>()
</script>

<style scoped>
</style>
