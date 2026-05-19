<template>
  <main class="dynamic-report-page">
    <div class="report-header">
      <div>
        <p class="report-kicker">Dynamic Report</p>
        <h1>{{ store.reportTitle }}</h1>
      </div>
      <el-button :icon="Refresh" :loading="store.loadingConfig" @click="reloadConfig">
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
      <ReportFilterForm
        @run="runReport"
        @export-excel="exportExcel"
        @export-pdf="exportPdf"
      />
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

const route = useRoute()
const store = useReportStore()

const reportCode = () => route.params.reportCode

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
    await store.runReport(reportCode())
  } catch (err) {
    ElMessage.error(err?.response?.data?.message || 'Report run failed')
  }
}

async function exportExcel() {
  try {
    await store.exportExcel(reportCode())
  } catch (err) {
    ElMessage.error(err?.response?.data?.message || 'Excel export failed')
  }
}

async function exportPdf() {
  try {
    await store.exportPdf(reportCode())
  } catch (err) {
    ElMessage.error(err?.response?.data?.message || 'PDF export failed')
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
  padding: 16px;
}

.report-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e2e8f0;
}

.report-kicker {
  margin: 0 0 3px;
  color: #64748b;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
}

.report-header h1 {
  margin: 0;
  color: #0f172a;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.2;
}

@media (max-width: 640px) {
  .dynamic-report-page {
    padding: 12px;
  }

  .report-header {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
