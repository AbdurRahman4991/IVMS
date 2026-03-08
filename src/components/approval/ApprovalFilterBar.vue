<template>
  <div class="flex items-center gap-3">
    <el-select v-model="filter.type" placeholder="Doc Type" clearable style="width: 120px" @change="emitFilter">
      <el-option label="PR" value="PR" />
      <el-option label="PO" value="PO" />
      <el-option label="MRR" value="MRR" />
      <el-option label="QC" value="QC" />
      <el-option label="SR" value="SR" />
      <el-option label="IS" value="IS" />
    </el-select>

    <el-select v-model="filter.status" placeholder="Status" clearable style="width: 140px" @change="emitFilter">
      <el-option label="Pending" value="Pending" />
      <el-option label="In Progress" value="In Progress" />
      <el-option label="Approved" value="Approved" />
      <el-option label="Rejected" value="Rejected" />
      <el-option label="Sent Back" value="Sent Back" />
    </el-select>

    <el-date-picker
      v-model="filter.dateRange"
      type="daterange"
      range-separator="To"
      start-placeholder="Start date"
      end-placeholder="End date"
      style="width: 240px"
      value-format="YYYY-MM-DD"
      @change="emitFilter"
    />
    
    <el-tooltip content="Apply Filters" placement="top">
      <el-button type="primary" @click="emitFilter" plain>
        <el-icon class="mr-1"><Search /></el-icon> Filter
      </el-button>
    </el-tooltip>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Search } from '@element-plus/icons-vue'

const emit = defineEmits(['filter'])

const filter = ref({
  type: '',
  status: '',
  dateRange: null
})

function emitFilter() {
  emit('filter', { ...filter.value })
}
</script>

<style scoped>
/* Tailwind handles styling */
</style>
