<template>
  <main class="dynamic-report-page">
    <div class="report-header bg-white px-3 py-2 border border-gray-200 rounded-lg shadow-sm mb-3 flex items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <h1 class="text-lg font-bold text-gray-800 m-0">{{ store.reportTitle }}</h1>
        <span class="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-bold rounded border border-blue-100 uppercase tracking-wider">Dynamic Report</span>
      </div>
      <el-button :icon="Refresh" size="small" class="!bg-gray-100 !text-gray-600 !border-gray-200 hover:!bg-gray-200" :loading="store.loadingConfig" @click="reloadConfig">
        Refresh Config
      </el-button>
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
      <div class="bg-white px-3 py-2 border border-gray-200 rounded-lg shadow-sm mb-3">
        <ReportFilterForm
          @run="runReport"
          @export-excel="exportExcel"
          @export-pdf="exportPdf"
        />
      </div>
      <div class="bg-white px-3 py-3 border border-gray-200 rounded-lg shadow-sm">
        <ReportTable />
      </div>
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
  width: min(100%, 1480px);
  margin: 0 auto;
  padding: 8px 12px;
}

.report-header h1 {
  line-height: 1.2;
}

@media (max-width: 640px) {
  .dynamic-report-page {
    padding: 8px;
  }

  .report-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
