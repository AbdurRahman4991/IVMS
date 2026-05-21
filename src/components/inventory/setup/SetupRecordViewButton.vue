<template>
  <el-tooltip :content="tooltip" placement="top">
    <el-button
      size="small"
      :icon="View"
      class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
      @click="openView"
    />
  </el-tooltip>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { View } from '@element-plus/icons-vue'

const props = defineProps({
  entityName: { type: String, required: true },
  recordId: { type: [Number, String], required: true },
  title: { type: String, default: 'Record' },
})

const router = useRouter()
const tooltip = computed(() => `View ${props.title}`)

function openView() {
  router.push({
    name: 'SetupRecordView',
    params: {
      entityName: props.entityName,
      id: props.recordId,
    },
  })
}
</script>
