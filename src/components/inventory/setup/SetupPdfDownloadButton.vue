<template>
  <el-tooltip :content="tooltip" placement="top">
    <el-button
      :loading="loading"
      :icon="Download"
      size="small"
      class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] !border-none hover:opacity-90 font-bold px-3"
      @click="downloadPdf"
    >
      PDF Download
    </el-button>
  </el-tooltip>
</template>

<script setup>
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Download } from '@element-plus/icons-vue'
import api from '@/plugins/axios'
import { downloadBlob, getFileNameFromDisposition } from '@/utils/downloadBlob'
import { showApiError } from '@/utils/errorHandler'

const props = defineProps({
  entityName: { type: String, required: true },
  title: { type: String, default: 'records' },
})

const loading = ref(false)
const tooltip = computed(() => `Download all ${props.title} records as PDF`)

async function downloadPdf() {
  loading.value = true
  try {
    const res = await api.get(`setup-reports/${props.entityName}/export-all/pdf`, {
      responseType: 'blob',
    })
    const fileName = getFileNameFromDisposition(
      res.headers?.['content-disposition'],
      `${props.entityName}-setup-records.pdf`
    )
    downloadBlob(res.data, fileName)
    ElMessage.success('PDF downloaded successfully.')
  } catch (error) {
    showApiError(error, 'Failed to download PDF')
  } finally {
    loading.value = false
  }
}
</script>
