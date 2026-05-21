<template>
  <div class="mob !pt-2">
    <div class="bg-white px-3 py-2 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">{{ pageTitle }}</h2>
        <p class="text-xs text-gray-500 font-semibold">Setup Record Details</p>
      </div>

      <div class="inventory-setup-header-actions flex flex-wrap items-center gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold px-3" size="small" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip content="Download this record as PDF" placement="top">
          <el-button
            :loading="pdfLoading"
            :icon="Download"
            size="small"
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] !border-none hover:opacity-90 font-bold px-3"
            @click="downloadCurrentPdf"
          >
            PDF Download
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <div v-loading="loading" class="bg-white border border-gray-200 rounded shadow-sm overflow-hidden">
      <div class="px-4 py-3 border-b border-gray-100 bg-slate-50 flex items-center justify-between gap-3">
        <div>
          <p class="text-[10px] font-black uppercase tracking-widest text-blue-600">Record ID</p>
          <p class="text-sm font-bold text-slate-800">#{{ route.params.id }}</p>
        </div>
        <span class="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
          {{ record?.title || pageTitle }}
        </span>
      </div>

      <div v-if="!loading && fields.length" class="p-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div v-for="field in fields" :key="field.label" class="detail-field">
            <p class="detail-label">{{ field.label }}</p>
            <p class="detail-value">{{ field.value }}</p>
          </div>
        </div>

        <div class="mt-5 border-t border-gray-100 pt-4">
          <h3 class="text-sm font-bold text-slate-700 mb-3">Audit Information</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div class="detail-field">
              <p class="detail-label">Created By</p>
              <p class="detail-value">{{ record?.createdBy || 'N/A' }}</p>
            </div>
            <div class="detail-field">
              <p class="detail-label">Created Date</p>
              <p class="detail-value">{{ formatDate(record?.createdDate) }}</p>
            </div>
            <div class="detail-field">
              <p class="detail-label">Updated By</p>
              <p class="detail-value">{{ record?.updatedBy || 'N/A' }}</p>
            </div>
            <div class="detail-field">
              <p class="detail-label">Updated Date</p>
              <p class="detail-value">{{ formatDate(record?.updatedDate) }}</p>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="!loading" class="text-center text-gray-500 py-10">
        No record details found.
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Download } from '@element-plus/icons-vue'
import api from '@/plugins/axios'
import { downloadBlob, getFileNameFromDisposition } from '@/utils/downloadBlob'
import { showApiError } from '@/utils/errorHandler'

const route = useRoute()
const loading = ref(false)
const pdfLoading = ref(false)
const record = ref(null)

const pageTitle = computed(() => record.value?.title || humanize(route.params.entityName))
const fields = computed(() => {
  const data = record.value?.fields || {}
  return Object.entries(data).map(([label, value]) => ({
    label,
    value: value ?? 'N/A',
  }))
})

function humanize(value) {
  return String(value || '')
    .replace(/[-_]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

function formatDate(value) {
  if (!value) return 'N/A'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString()
}

async function loadRecord() {
  loading.value = true
  try {
    const res = await api.get(`setup-reports/${route.params.entityName}/${route.params.id}`)
    record.value = res.data
  } catch (error) {
    showApiError(error, 'Failed to load record details')
  } finally {
    loading.value = false
  }
}

async function downloadCurrentPdf() {
  pdfLoading.value = true
  try {
    const res = await api.get(`setup-reports/${route.params.entityName}/${route.params.id}/pdf`, {
      responseType: 'blob',
    })
    const fileName = getFileNameFromDisposition(
      res.headers?.['content-disposition'],
      `${route.params.entityName}-${route.params.id}.pdf`
    )
    downloadBlob(res.data, fileName)
    ElMessage.success('PDF downloaded successfully.')
  } catch (error) {
    showApiError(error, 'Failed to download PDF')
  } finally {
    pdfLoading.value = false
  }
}

onMounted(loadRecord)
watch(() => [route.params.entityName, route.params.id], loadRecord)
</script>

<style scoped>
.detail-field {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #ffffff;
  padding: 10px 12px;
  min-height: 64px;
}

.detail-label {
  font-size: 11px;
  line-height: 1.2;
  font-weight: 800;
  text-transform: uppercase;
  color: #64748b;
  margin-bottom: 6px;
}

.detail-value {
  font-size: 13px;
  line-height: 1.45;
  font-weight: 600;
  color: #0f172a;
  word-break: break-word;
}
</style>
