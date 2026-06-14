<template>
  <div :class="['mob', config.pageClass || 'transaction-view', '!p-1']">
    <el-affix :offset="60" :z-index="10">
      <div class="flex justify-between items-center mb-1 bg-white px-2 py-1 rounded shadow-sm border border-gray-200 action-header-sticky">
        <div class="flex items-center gap-3">
          <el-tooltip :content="`Back to ${config.shortTitle || config.title} List`" placement="top">
            <el-button circle @click="router.push(config.listPath)" size="small" class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none !w-6 !h-6 !min-w-0">
              <el-icon><ArrowLeft /></el-icon>
            </el-button>
          </el-tooltip>
          <div>
            <h1 class="text-base font-bold text-gray-800 tracking-tight leading-none">{{ config.title }}</h1>
            <p class="text-[9px] font-bold text-blue-500 uppercase tracking-widest mt-0.5">{{ config.subtitle || 'Aman Group Inventory System' }}</p>
          </div>
        </div>
        <div class="flex gap-2">
          <el-tooltip content="Download PDF" placement="top">
            <el-button
              v-can:print="config.permission"
              size="small"
              class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold min-w-[60px] !h-7 !px-2 text-xs shadow-sm"
              :loading="isPdfLoading"
              :disabled="isPdfLoading"
              @click="handlePrint"
            >
              <el-icon v-if="!isPdfLoading" class="mr-1"><Document /></el-icon>
              {{ isPdfLoading ? 'Opening PDF...' : 'Download PDF' }}
            </el-button>
          </el-tooltip>
          <el-tooltip content="Edit" placement="top" v-if="canEdit">
            <el-button
              v-can:edit="config.permission"
              size="small"
              class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] border-none hover:opacity-90 font-bold min-w-[60px] !h-7 !px-2 text-xs shadow-sm"
              @click="router.push(`${config.editPath}/${recordId}`)"
            >
              <el-icon class="mr-1"><Edit /></el-icon>
              Edit
            </el-button>
          </el-tooltip>
          <el-tooltip content="Close Document" placement="top" v-if="canCloseDocument">
            <el-button
              size="small"
              class="!bg-red-600 !text-white border-none hover:opacity-90 font-bold min-w-[96px] !h-7 !px-2 text-xs shadow-sm"
              :loading="isCloseSubmitting"
              :disabled="isCloseSubmitting"
              @click="openCloseModal"
            >
              <el-icon v-if="!isCloseSubmitting" class="mr-1"><CircleClose /></el-icon>
              {{ isCloseSubmitting ? 'Closing...' : 'Close Document' }}
            </el-button>
          </el-tooltip>
          <el-tooltip :content="config.backButtonTooltip || 'Close and Go Back'" placement="top">
            <el-button size="small" class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold min-w-[60px] !h-7 !px-2 text-xs shadow-sm" @click="router.push(config.listPath)">{{ config.backButtonText || 'Close' }}</el-button>
          </el-tooltip>
        </div>
      </div>
    </el-affix>

    <div v-loading="loading" class="bg-[var(--form-header-bg)] px-2 py-1 rounded border border-gray-400 shadow-inner mb-1">
      <el-empty v-if="error" :description="error" :image-size="80" />
      <el-row v-else :gutter="15">
        <el-col v-for="(column, columnIndex) in masterColumns" :key="columnIndex" :span="8">
          <div v-for="field in column" :key="field.label" class="view-field">
            <span class="view-label">{{ field.label }}:</span>
            <span class="view-value" :class="[field.class, field.badgeClass ? 'view-value--badge' : '']">
              <span v-if="field.badgeClass" :class="fieldBadgeClass(field)">
                {{ formatField(field) }}
              </span>
              <template v-else>{{ formatField(field) }}</template>
            </span>
          </div>
        </el-col>
      </el-row>
    </div>

    <ApprovalTimeline
      v-if="config.approvalType && !error && Object.keys(record || {}).length"
      :document-type="config.approvalType"
      :document-id="recordId"
      :record="record"
      :config="config"
    />

    <fieldset class="border border-blue-400 p-1.5 rounded mb-1 bg-white/50">
      <legend class="px-1">
        <span class="item-list-header">
          <span class="item-list-title-box text-xs font-bold text-blue-800 uppercase bg-white border border-blue-400 rounded">Item List</span>
          <span class="reference-type-box bg-white border border-blue-400 rounded">
            <span class="legend-reference-label">Ref Type</span>
            <span class="reference-type-value">{{ referenceTypeText }}</span>
          </span>
        </span>
      </legend>

      <div class="bg-white p-1 border border-gray-300 rounded shadow-sm">
        <div class="max-h-[420px] overflow-auto">
          <table class="min-w-full border-collapse text-[11px]">
            <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] font-bold select-none sticky top-0 z-10">
              <tr>
                <th class="th w-[40px] text-center">SL</th>
                <th class="th w-[75px] text-center">Status</th>
                <th v-for="column in config.detailColumns" :key="column.label" class="th" :class="column.class">{{ column.label }}</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(item, index) in items"
                :key="getRowKey(item, index)"
                class="hover:bg-blue-50 transition-colors"
                :class="rowClass(item)"
              >
                <td class="td text-center font-bold">{{ index + 1 }}</td>
                <td class="td text-center">
                    <span v-if="isRejectedDetail(item)" class="px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Rejected</span>
                    <span v-else-if="isApprovedDetail(item)" class="px-1.5 py-0.5 rounded bg-green-600 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Approved</span>
                    <span v-else class="px-1.5 py-0.5 rounded bg-yellow-500 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Pending</span>
                </td>
                <td v-for="column in config.detailColumns" :key="column.label" class="td" :class="column.cellClass">
                  <span v-if="column.html" v-html="formatCell(item, column)"></span>
                  <template v-else>
                    <el-tooltip
                      v-if="column.truncate && formatCell(item, column) && formatCell(item, column) !== 'N/A'"
                      :content="String(formatCell(item, column))"
                      placement="top"
                      :show-after="300"
                    >
                      <div class="line-clamp-2 leading-tight" :style="{ maxWidth: column.maxWidth || '150px' }">
                        {{ formatCell(item, column) }}
                      </div>
                    </el-tooltip>
                    <template v-else>{{ formatCell(item, column) }}</template>
                  </template>
                </td>
              </tr>
              <tr v-if="!loading && !items.length">
                <td :colspan="(config.detailColumns?.length || 0) + 1" class="td text-center text-gray-400 py-12 bg-gray-50 italic font-bold">No records found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </fieldset>

    <fieldset
      v-if="visibleExtraSections.length"
      class="border border-blue-400 p-1.5 rounded mb-1 bg-white/50"
    >
      <legend class="px-1">
        <span class="item-list-title-box text-xs font-bold text-blue-800 uppercase bg-white border border-blue-400 rounded">Terms & Conditions</span>
      </legend>

      <div class="bg-white p-2 border border-gray-300 rounded shadow-sm space-y-2">
        <div v-for="section in visibleExtraSections" :key="section.label">
          <div class="text-[11px] font-black text-slate-700 uppercase tracking-wide mb-1">{{ section.label }}</div>
          <div class="view-extra-content">{{ section.value }}</div>
        </div>
      </div>
    </fieldset>

    <div class="bg-[var(--form-header-bg)] px-2 py-1 rounded border border-gray-400 shadow-inner">
      <div class="grid grid-cols-12 gap-4">
        <div class="col-span-8 flex items-start">
          <span class="text-[11px] font-bold text-slate-700 w-32 pt-1">Remarks:</span>
          <span class="view-value flex-1 min-h-[48px]">{{ getValue(record, config.remarksKeys || ['remarks', 'Remarks']) || 'N/A' }}</span>
        </div>
        <div class="col-span-4 text-right text-[11px] font-bold text-slate-800 uppercase tracking-tighter">
          Total Record: {{ items.length }}
        </div>
      </div>
    </div>

    <el-dialog
      v-model="closeDialogVisible"
      title="Close Document"
      width="420px"
      destroy-on-close
      :close-on-click-modal="!isCloseSubmitting"
      :close-on-press-escape="!isCloseSubmitting"
    >
      <el-form label-position="top" size="small" @submit.prevent>
        <el-form-item label="Close Reason" required :error="closeReasonError">
          <el-input
            v-model="closeReason"
            type="textarea"
            :rows="4"
            maxlength="500"
            show-word-limit
            placeholder="Enter close reason"
            :disabled="isCloseSubmitting"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" :disabled="isCloseSubmitting" @click="closeDialogVisible = false">Cancel</el-button>
        <el-button
          size="small"
          type="danger"
          :loading="isCloseSubmitting"
          @click="handleCloseDocument"
        >
          Confirm
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Edit, CircleClose, Document } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import { showApiError } from '@/utils/errorHandler'
import ApprovalTimeline from '@/components/approval/ApprovalTimeline.vue'

dayjs.extend(customParseFormat)

const props = defineProps({
  config: {
    type: Object,
    required: true,
  },
})

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const error = ref('')
const record = ref({})
const closeDialogVisible = ref(false)
const closeReason = ref('')
const closeReasonError = ref('')
const isCloseSubmitting = ref(false)

const recordId = computed(() => route.params.id)
const config = computed(() => props.config).value

const getValue = (row = {}, keys = [], fallback = '') => {
  for (const key of keys) {
    const value = row?.[key]
    if (value !== null && value !== undefined && value !== '') return value
  }
  return fallback
}

const getFirstArray = (row = {}, keys = []) => {
  for (const key of keys) {
    const value = row?.[key]
    if (Array.isArray(value)) return value
  }
  return []
}

const getDetails = (data = {}) => {
  const direct = getFirstArray(data, config.detailKeys || [])
  if (direct.length) return direct
  const header = getValue(data, ['header', 'Header', 'master', 'Master', 'record', 'Record'], null)
  if (header && typeof header === 'object') {
    return getFirstArray(header, config.detailKeys || [])
  }
  return getFirstArray(data, ['details', 'Details', 'items', 'Items'])
}

const isTruthyValue = (value) => [true, 'true', 'True', 1, '1', 'Yes', 'yes'].includes(value)
const cancelledKeys = ['isCancelled', 'IsCancelled', 'isCanceled', 'IsCanceled', 'isCancel', 'IsCancel', 'is_canceled', 'is_cancelled', 'cancelled', 'Cancelled']
const isCancelledRecord = (row = {}) => isTruthyValue(getValue(row, config.cancelledKeys || cancelledKeys, 0))

const items = computed(() => getDetails(record.value))
const masterColumns = computed(() => {
  const fields = (config.masterFields || []).filter((field) => shouldShowMasterField(field))
  return [fields.slice(0, 4), fields.slice(4, 8), fields.slice(8, 12)]
})

const canEdit = computed(() => {
  if (!config.editPath) return false
  if (isCancelledRecord(record.value)) return false
  const status = getValue(record.value, ['status', 'Status', 'doc_status', 'docStatus'], 1)
  const approved = getValue(record.value, ['isApproved', 'IsApproved', 'approvalStatus', 'ApprovalStatus', 'approval_status'], 0)
  return ![true, 'true', 'Approved', 'approved', 1, '1'].includes(approved)
    && ![2, '2', 3, '3', 'Closed', 'closed', 'Cancelled', 'Canceled', 'cancelled', 'canceled'].includes(status)
})

const isCloseValue = (value) => isTruthyValue(value)
const isManualCloseStatus = (value) => [1, '1'].includes(value)
const isApprovedCloseValue = (value) => [true, 'true', 'True', 1, '1', 'Approved', 'approved', 'Verified', 'verified'].includes(value)
const openQtyKeys = ['openQty', 'OpenQty', 'open_qty', 'openQuantity', 'OpenQuantity', 'remainingQty', 'RemainingQty', 'pending_qty', 'pendingQty', 'PendingQty']
const approvedCloseKeys = ['isApproved', 'IsApproved', 'approvalStatus', 'ApprovalStatus', 'approval_status']

const getRawValue = (row = {}, keys = []) => {
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(row || {}, key)) return row[key]
  }
  return undefined
}

const hasOpenQty = computed(() => {
  const keys = config.openQtyKeys || openQtyKeys
  return items.value.some((item) => Number(getValue(item, keys, 0)) > 0)
})

const isApprovedForClose = computed(() => {
  if (config.requiresApprovalForClose === false) return true
  const approved = getRawValue(record.value, config.closeApprovalKeys || approvedCloseKeys)
  if (approved === undefined || approved === null || approved === '') return true
  return isApprovedCloseValue(approved)
})

const canCloseDocument = computed(() => {
  if (typeof config.closeDocument !== 'function') return false
  const status = getValue(record.value, config.closeStatusKeys || ['status', 'Status'], null)
  const isClose = getValue(record.value, config.isCloseKeys || ['isClose', 'IsClose', 'is_close', 'isClosed', 'IsClosed', 'is_closed'], 0)
  const customRulePasses = typeof config.canCloseDocumentRule === 'function'
    ? config.canCloseDocumentRule(record.value, items.value)
    : true
  return isManualCloseStatus(status)
    && !isCancelledRecord(record.value)
    && !isCloseValue(isClose)
    && hasOpenQty.value
    && isApprovedForClose.value
    && customRulePasses
})

const referenceTypeText = computed(() => {
  const fromRecord = getValue(record.value, config.referenceTypeKeys || [], '')
  const fromItem = getValue(items.value[0] || {}, ['referenceType', 'ReferenceType', 'reference_type'], '')
  return fromRecord || fromItem || config.referenceTypeText || 'N/A'
})

const formatDate = (value) => {
  if (!value) return 'N/A'
  const parsed = typeof value === 'string'
    ? dayjs(value, ['YYYY-MM-DD', 'YYYY-MM-DDTHH:mm:ss', 'YYYY-MM-DDTHH:mm:ssZ', 'DD/MM/YYYY', 'DD-MM-YYYY', 'MM/DD/YYYY', 'D/M/YYYY', 'D-M-YYYY'], false)
    : dayjs(value)

  return parsed.isValid() ? parsed.format('DD-MMM-YYYY') : 'N/A'
}
const formatNumber = (value, digits = 2) => Number(value || 0).toFixed(digits)

const fieldRawValue = (field = {}) => field.value ? field.value(record.value) : getValue(record.value, field.keys || [])
const hasFieldValue = (field = {}) => {
  const value = fieldRawValue(field)
  return value !== null && value !== undefined && String(value).trim() !== ''
}

const shouldShowMasterField = (field = {}) => {
  if (typeof field.visible === 'function' && !field.visible(record.value)) return false
  if (field.hideWhenEmpty && !hasFieldValue(field)) return false
  return true
}

const formatField = (field = {}) => {
  const value = fieldRawValue(field)
  if (field.type === 'date') return formatDate(value)
  if (field.type === 'number') return formatNumber(value, field.digits ?? 2)
  if (field.map) return field.map(value, record.value)
  return value || 'N/A'
}

const fieldBadgeClass = (field = {}) => {
  const value = fieldRawValue(field)
  return typeof field.badgeClass === 'function' ? field.badgeClass(value, record.value) : field.badgeClass
}

const formatCell = (item = {}, column = {}) => {
  const value = column.value ? column.value(item) : getValue(item, column.keys || [])
  if (column.type === 'date') return formatDate(value)
  if (column.type === 'number') return formatNumber(value, column.digits ?? 2)
  if (column.map) return column.map(value, item)
  return value || 'N/A'
}

const visibleExtraSections = computed(() => {
  return (config.extraSections || [])
    .map((section) => ({
      ...section,
      value: section.value ? section.value(record.value) : getValue(record.value, section.keys || [])
    }))
    .filter((section) => String(section.value || '').trim())
})

const getRowKey = (item = {}, index) => getValue(item, ['id', 'Id', 'detailId', 'DetailId', 'referenceDetailId', 'ReferenceDetailId'], index)
const isRejectedDetail = (item = {}) => [true, 'true', 'True', 1, '1', 'Rejected', 'rejected'].includes(getValue(item, ['isRejected', 'IsRejected', 'rejected', 'Rejected'], false))
const isApprovedDetail = (item = {}) => [true, 'true', 'True', 1, '1', 'Approved', 'approved'].includes(getValue(item, ['isApproved', 'IsApproved', 'approved', 'Approved'], false))

const rowClass = (item) => {
    if (isRejectedDetail(item)) return 'bg-red-100/80 border-l-4 border-red-500'
    if (isApprovedDetail(item)) return 'bg-green-50/80 border-l-4 border-green-500'
    return ''
}

onMounted(async () => {
  if (!recordId.value || typeof config.fetchRecord !== 'function') {
    error.value = 'Record id not found.'
    return
  }

  loading.value = true
  error.value = ''
  try {
    const data = await config.fetchRecord(recordId.value)
    if (!data || (typeof data === 'object' && !Object.keys(data).length)) {
      error.value = 'Record not found.'
      return
    }
    record.value = data
  } catch (err) {
    error.value = 'Failed to load record.'
    showApiError(err, error.value)
  } finally {
    loading.value = false
  }
})

const isPdfLoading = ref(false)

const handlePrint = async () => {
  if (typeof config.onPrint === 'function') {
    try {
      isPdfLoading.value = true
      await config.onPrint(recordId.value)
      ElMessage.success('PDF opened successfully!')
    } catch (err) {
      showApiError(err, 'Failed to print PDF')
    } finally {
      isPdfLoading.value = false
    }
  } else {
    window.print()
  }
}

const openCloseModal = () => {
  closeReason.value = ''
  closeReasonError.value = ''
  closeDialogVisible.value = true
}

const reloadRecord = async () => {
  const data = await config.fetchRecord(recordId.value)
  record.value = data || {}
}

const handleCloseDocument = async () => {
  closeReasonError.value = ''
  const reason = closeReason.value.trim()
  if (!reason) {
    closeReasonError.value = 'Close reason is required.'
    return
  }

  try {
    isCloseSubmitting.value = true
    await config.closeDocument(recordId.value, reason)
    closeDialogVisible.value = false
    await reloadRecord()
  } catch (err) {
    showApiError(err, 'Failed to close document')
  } finally {
    isCloseSubmitting.value = false
  }
}
</script>

<style scoped>
.transaction-view,
.pr-view,
.po-view,
.mrr-view,
.qc-view,
.store-requisition-view,
.issue-requisition-view {
  background-color: #f8fafc;
  padding: 0.5rem;
  min-height: 100vh;
}

.action-header-sticky {
  position: -webkit-sticky;
  position: sticky;
  top: 4px;
  z-index: 10;
}

.view-field {
  display: grid;
  grid-template-columns: 115px minmax(0, 1fr);
  gap: 0.25rem;
  align-items: start;
  min-height: 1.25rem;
  margin-bottom: 0.125rem;
}

.view-label {
  font-size: 11px;
  padding-top: 0.2rem;
  font-weight: 700;
  color: #334155;
}

.view-value {
  min-height: 1.5rem;
  padding: 0.2rem 0.5rem;
  border: 1px solid #d1d5db;
  background: #fff;
  color: #000 !important;
  font-weight: 700 !important;
  font-size: 0.75rem;
  line-height: 1.1rem;
  overflow-wrap: anywhere;
}

.view-value--badge {
  display: flex;
  align-items: center;
}

.view-extra-content {
  min-height: 2rem;
  padding: 0.45rem 0.6rem;
  border: 1px solid #d1d5db;
  background: #fff;
  color: #0f172a;
  font-size: 0.75rem;
  line-height: 1.25rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.item-list-header {
  display: inline-flex;
  align-items: stretch;
}

.item-list-title-box {
  display: inline-flex;
  align-items: center;
  min-height: 1.85rem;
  padding: 0 0.7rem;
  border-right: 0 !important;
  border-top-right-radius: 0 !important;
  border-bottom-right-radius: 0 !important;
  white-space: nowrap;
}

.reference-type-box {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 1.85rem;
  padding: 0.18rem 0.5rem 0.18rem 0.42rem;
  border-left-color: #93c5fd !important;
  border-top-left-radius: 0 !important;
  border-bottom-left-radius: 0;
}

.legend-reference-label {
  color: #1d4ed8;
  font-size: 10px;
  font-weight: 900;
  line-height: 1;
  padding: 0.25rem 0.45rem;
  border-radius: 4px;
  background: #dbeafe;
  white-space: nowrap;
}

.reference-type-value {
  display: inline-flex;
  align-items: center;
  min-width: 10rem;
  min-height: 1.35rem;
  padding: 0 0.55rem;
  color: #1d4ed8;
  font-size: 0.75rem;
  font-weight: 700;
  border: 1px solid #2563eb;
  background: #f8fbff;
}

.th {
  border: 1px solid #ccc;
  padding: 4px;
  text-align: left;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
  white-space: normal;
}

.td {
  border: 1px solid #eee;
  padding: 4px;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  vertical-align: top;
}

.rejected-detail-row > .td {
  background-color: #fef2f2 !important;
}

.rejected-detail-row:hover > .td {
  background-color: #fee2e2 !important;
}

@media print {
  .mob {
    background: #fff !important;
  }
  .el-button {
    display: none !important;
  }
}
</style>
