<template>
  <main class="mob dynamic-report-page !p-1">
    <div class="flex justify-between items-center mb-1 gap-3">
      <h1 class="text-lg font-bold text-gray-700 leading-none m-0 truncate">{{ store.reportTitle }}</h1>
      <el-tooltip content="Refresh Report Configuration" placement="top">
        <el-button
          :icon="Refresh"
          size="small"
          class="!bg-[var(--info-btn-bg)] !text-[var(--info-btn-color)] !border-none hover:opacity-90 font-bold shadow-sm !h-7 !px-2 text-xs"
          :loading="store.loadingConfig"
          @click="reloadConfig"
        >
          Refresh
        </el-button>
      </el-tooltip>
    </div>

    <el-alert
      v-if="store.error"
      :title="store.error"
      type="error"
      show-icon
      class="mb-3"
      @close="store.error = null"
    />

    <el-skeleton v-if="store.loadingConfig" :rows="6" animated />

    <template v-else>
      <div class="bg-white px-2 py-0.5 border border-gray-200 rounded shadow-sm mb-1">
        <ReportFilterForm
          @run="runReport"
          @export-excel="exportExcel"
          @export-pdf="exportPdf"
        />
      </div>
      <ReportTable />
    </template>
  </main>
</template>

<script setup>
import { onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import ReportFilterForm from '@/components/reports/ReportFilterForm.vue'
import ReportTable from '@/components/reports/ReportTable.vue'
import { useReportStore } from '@/stores/reports/reportStore'
import { getApiErrorMessage } from '@/utils/errorHandler'

const route = useRoute()
const store = useReportStore()

const reportCode = () => route.params.reportCode
const activeReportCode = () => store.reportCode || reportCode()

async function reloadConfig() {
  if (!reportCode()) return
  try {
    await store.fetchReportConfig(reportCode())
  } catch (err) {
    ElMessage.error(err?.response?.data?.message || 'Report config load failed')
  }
}

async function runReport() {
  try {
    store.pagination.pageNumber = 1
    await store.runReport(activeReportCode())
  } catch (err) {
    ElMessage.error(getApiErrorMessage(err, 'Report run failed'))
  }
}

async function exportExcel() {
  try {
    await store.exportExcel(activeReportCode())
  } catch (err) {
    ElMessage.error(getApiErrorMessage(err, 'Excel export failed'))
  }
}

async function exportPdf() {
  try {
    await store.exportPdf(activeReportCode())
  } catch (err) {
    ElMessage.error(getApiErrorMessage(err, 'PDF export failed'))
  }
}

onMounted(reloadConfig)

watch(() => route.params.reportCode, () => {
  reloadConfig()
})
</script>

<style scoped>
.dynamic-report-page {
  width: 100%;
  min-height: 100vh;
  background-color: #f9fafb;
  color: #1f2937;
}

@media (max-width: 640px) {
  .dynamic-report-page {
    padding: 4px;
  }
}
</style>
