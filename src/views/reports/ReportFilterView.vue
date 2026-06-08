<template>
  <div class="mob !pt-2 report-page">
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2 min-w-0">
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">{{ reportTitle }}</h2>

        <el-form :inline="true" :model="store.filters" size="small" class="report-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item
            v-for="field in fields"
            :key="field.key"
            :label="field.label"
            class="!mb-0"
            :class="{ 'is-required-field': field.isRequired }"
          >
            <el-input
              v-if="field.inputType === 'input' || field.inputType === 'text'"
              v-model="store.filters[field.key]"
              :placeholder="field.placeholder || `Enter ${field.label}`"
              clearable
              class="!w-44"
              @keyup.enter="loadReport"
              @change="onFieldChanged(field)"
            />

            <el-date-picker
              v-else-if="field.inputType === 'date'"
              v-model="store.filters[field.key]"
              type="date"
              value-format="YYYY-MM-DD"
              :placeholder="field.placeholder || field.label"
              class="!w-40"
              @change="onFieldChanged(field)"
            />

            <el-date-picker
              v-else-if="field.inputType === 'date-range'"
              :model-value="getDateRangeValue(field)"
              type="daterange"
              value-format="YYYY-MM-DD"
              range-separator="To"
              start-placeholder="From"
              end-placeholder="To"
              class="!w-64"
              @change="(value) => setDateRangeValue(field, value)"
            />

            <el-select
              v-else-if="field.inputType === 'select'"
              v-model="store.filters[field.key]"
              :placeholder="field.placeholder || `Select ${field.label}`"
              :multiple="field.isMultiple"
              :loading="store.optionLoading[field.key]"
              clearable
              filterable
              collapse-tags
              collapse-tags-tooltip
              class="!w-44"
              @visible-change="(open) => open && ensureOptions(field)"
              @change="onFieldChanged(field)"
            >
              <el-option
                v-for="option in getFieldOptions(field)"
                :key="`${field.key}-${option.value}`"
                :label="option.label"
                :value="option.value"
              />
            </el-select>

            <el-select
              v-else-if="field.inputType === 'autocomplete'"
              v-model="store.filters[field.key]"
              :placeholder="field.placeholder || `Search ${field.label}`"
              :multiple="field.isMultiple"
              :loading="store.optionLoading[field.key]"
              remote
              filterable
              clearable
              reserve-keyword
              collapse-tags
              collapse-tags-tooltip
              class="!w-44"
              :remote-method="(query) => remoteSearch(field, query)"
              @visible-change="(open) => open && ensureOptions(field)"
              @change="onFieldChanged(field)"
            >
              <el-option
                v-for="option in getFieldOptions(field)"
                :key="`${field.key}-${option.value}`"
                :label="option.label"
                :value="option.value"
              />
            </el-select>

            <el-checkbox v-else-if="field.inputType === 'checkbox'" v-model="store.filters[field.key]" @change="onFieldChanged(field)">
              {{ field.checkboxLabel || field.label }}
            </el-checkbox>
          </el-form-item>

          <el-form-item label="Rows" class="!mb-0">
            <el-select v-model="pageSize" class="!w-28" @change="currentPage = 1">
              <el-option v-for="size in [10, 20, 50, 100]" :key="size" :label="String(size)" :value="size" />
            </el-select>
          </el-form-item>

          <el-form-item class="!mb-0">
            <el-button
              class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-3"
              @click="resetFilters"
            >
              Reset
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="inventory-setup-header-actions flex flex-wrap items-center gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--info-btn-bg)] !text-[var(--info-btn-color)] !border-none hover:opacity-90 font-bold" :icon="ArrowLeft" @click="$router.back()">
            Back
          </el-button>
        </el-tooltip>
        <el-button class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] !border-none hover:opacity-90 font-bold" :icon="Search" :loading="store.loading" @click="loadReport">
          Run Report
        </el-button>
        <el-button class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] !border-none hover:opacity-90 font-bold" :icon="Download" :loading="store.exportLoading" :disabled="!store.hasLoaded" @click="exportExcel">
          Excel
        </el-button>
        <el-button class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 font-bold" :icon="Document" :loading="store.exportLoading" :disabled="!store.hasLoaded" @click="exportPdf">
          PDF
        </el-button>
        <div class="column-manager" @click.stop>
          <el-button
            class="!bg-[var(--info-btn-bg)] !text-[var(--info-btn-color)] !border-none hover:opacity-90 font-bold"
            :icon="View"
            :disabled="!availableColumns.length"
            :aria-expanded="columnPanelOpen"
            aria-haspopup="true"
            @click="toggleColumnPanel"
          >
            Columns
          </el-button>

          <div v-if="columnPanelOpen" class="column-panel" role="menu" aria-label="Report columns">
            <div class="column-panel-head">
              <div>
                <strong>Manage Columns</strong>
                <span>{{ columns.length }} of {{ availableColumns.length }} visible</span>
              </div>
              <el-button size="small" class="!bg-gray-100 !text-gray-600 !border-gray-200 hover:!bg-gray-200 font-bold" @click="closeColumnPanel">
                Close
              </el-button>
            </div>

            <div class="column-panel-actions">
              <el-button size="small" class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] !border-none hover:opacity-90 font-bold" @click="showAllColumns">
                Show All
              </el-button>
              <el-button size="small" class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold" @click="hideOptionalColumns">
                Hide Optional
              </el-button>
            </div>

            <div v-if="availableColumns.length" class="column-list">
              <div
                v-for="column in availableColumns"
                :key="column.key"
                class="column-option"
                :class="{ disabled: isLastVisibleColumn(column) }"
                role="menuitemcheckbox"
                :aria-checked="column.visible !== false"
              >
                <el-checkbox
                  :model-value="column.visible !== false"
                  :disabled="isLastVisibleColumn(column)"
                  @change="(value) => updateColumnVisibility(column, value)"
                />
                <span>{{ column.label }}</span>
              </div>
            </div>
            <div v-else class="column-empty">No columns available.</div>
          </div>
        </div>
      </div>
    </div>

    <div class="report-meta-bar bg-white px-3 py-2 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-3">
      <div class="print-heading">
        <strong>AMAN GROUP LTD</strong>
        <span>Head Office: 2 Ishakha Avenue, Sector-6, Uttara, Dhaka-1230</span>
      </div>
      <div class="flex flex-wrap items-center gap-2 text-xs font-semibold text-gray-600">
        <span class="report-chip">Rows: {{ store.filteredRows.length }}</span>
        <span class="report-chip">Columns: {{ columns.length }}</span>
        <span class="report-chip">{{ activeFilterSummary }}</span>
        <span class="report-chip">{{ tableRangeText }}</span>
      </div>
    </div>

    <div v-if="store.hasLoaded" v-loading="store.loading" class="hidden md:block max-h-[calc(100vh-15em)] overflow-y-auto overflow-x-auto border rounded shadow mt-2 bg-white">
      <table class="report-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10 uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center border-gray-100">SL</th>
            <th v-for="column in columns" :key="column.key" class="th border-gray-100">
              {{ column.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in pagedRows" :key="rowKey(row, index)" class="report-table-row hover:bg-blue-50/20 transition-colors">
            <td class="td text-center font-semibold text-gray-600">{{ tableIndex(index) }}</td>
            <td v-for="column in columns" :key="column.key" class="td whitespace-normal break-words leading-snug">
              {{ formatCell(row[column.key]) }}
            </td>
          </tr>
          <tr v-if="!store.loading && pagedRows.length === 0">
            <td :colspan="columns.length + 1" class="td text-center text-gray-500 py-10 italic">No report data found.</td>
          </tr>
        </tbody>
        <tfoot v-if="summaryValues.length">
          <tr>
            <td class="td text-center font-bold text-gray-700">Total</td>
            <td v-for="column in columns" :key="column.key" class="td font-bold text-gray-700">
              {{ summaryValuesByKey[column.key] ?? '' }}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>

    <div v-if="store.hasLoaded" v-loading="store.loading" class="md:hidden mt-4 space-y-4 pb-20">
      <div v-for="(row, index) in pagedRows" :key="rowKey(row, index)" class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ tableIndex(index) }}</span>
          <span class="text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-100 rounded-full px-2 py-0.5">{{ reportTitle }}</span>
        </div>
        <div class="text-sm text-gray-600 space-y-2">
          <p v-for="column in columns" :key="column.key" class="text-xs flex flex-col gap-0.5">
            <strong class="text-gray-500">{{ column.label }}</strong>
            <span class="font-medium text-gray-800 break-words">{{ formatCell(row[column.key]) }}</span>
          </p>
        </div>
      </div>

      <div v-if="!store.loading && pagedRows.length === 0" class="text-center text-gray-500 py-10 italic">
        No report data found.
      </div>
    </div>

    <div v-if="!store.hasLoaded" class="empty-report bg-white border border-gray-200 rounded shadow-sm">
      <div class="empty-icon">
        <el-icon><Document /></el-icon>
      </div>
      <strong>Report data will appear here</strong>
      <span>Select filters, then run the report.</span>
    </div>

    <div v-if="store.hasLoaded && store.filteredRows.length > 0" class="mt-4 flex justify-end pb-4">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="store.filteredRows.length"
      />
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Document, Download, Search, View } from '@element-plus/icons-vue'
import * as XLSX from 'xlsx'
import { useReportStore } from '@/stores/reports/reportStore'

const props = defineProps({
  reportKey: {
    type: String,
    default: 'supplierList',
  },
  title: {
    type: String,
    default: 'Reports',
  },
})

const store = useReportStore()
const reportTitle = computed(() => store.reportTitle || props.title)
const fields = computed(() => store.visibleFields)
const columns = computed(() => store.visibleColumns)
const availableColumns = computed(() => store.columns || [])
const currentPage = ref(1)
const pageSize = ref(20)
const columnPanelOpen = ref(false)
const searchTimers = {}

const activeFilterCount = computed(() => {
  return Object.values(store.filters || {}).filter((value) => {
    if (Array.isArray(value)) return value.length > 0
    if (value && typeof value === 'object') return Object.values(value).some(Boolean)
    return value !== '' && value !== null && value !== undefined && value !== false
  }).length
})

const activeFilterSummary = computed(() => {
  if (store.loadingConfig) return 'Loading report setup'
  return activeFilterCount.value ? `${activeFilterCount.value} filter selected` : 'Ready to generate report output'
})

const pagedRows = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return store.filteredRows.slice(start, start + pageSize.value)
})

const tableRangeText = computed(() => {
  const total = store.filteredRows.length
  if (!total) return 'No rows'
  const start = (currentPage.value - 1) * pageSize.value + 1
  const end = Math.min(start + pageSize.value - 1, total)
  return `Showing ${start}-${end} of ${total}`
})

function getFieldOptions(field) {
  return field.options?.length ? field.options : store.fieldOptions[field.key] || []
}

function ensureOptions(field) {
  if (!field.filterSource || getFieldOptions(field).length) return
  store.loadFieldOptions(field.key)
}

function remoteSearch(field, query) {
  clearTimeout(searchTimers[field.key])
  searchTimers[field.key] = setTimeout(() => {
    store.loadFieldOptions(field.key, query)
  }, 350)
}

function getDateRangeValue(field) {
  const value = store.filters[field.key] || {}
  return value.fromDate && value.toDate ? [value.fromDate, value.toDate] : []
}

function setDateRangeValue(field, value = []) {
  store.filters[field.key] = {
    fromDate: value?.[0] || '',
    toDate: value?.[1] || '',
  }
  onFieldChanged(field)
}

function onFieldChanged(field) {
  store.handleFilterChanged(field.key)
}

function resetFilters() {
  currentPage.value = 1
  closeColumnPanel()
  store.resetFilters()
}

async function loadReport() {
  currentPage.value = 1
  const missingFields = store.getMissingRequiredFields()
  if (missingFields.length) {
    ElMessage.warning(`Please provide required filter(s): ${missingFields.map((field) => field.label).join(', ')}`)
    return
  }

  try {
    await store.fetchReport()
  } catch (err) {
    ElMessage.error(store.error || err?.response?.data?.message || 'Failed to run report')
  }
}

function exportExcel() {
  store.exportLoading = true
  try {
    const rows = store.filteredRows.map((row) => {
      return columns.value.reduce((item, column) => {
        item[column.label] = row[column.key] ?? ''
        return item
      }, {})
    })
    const worksheet = XLSX.utils.json_to_sheet(rows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Report')
    XLSX.writeFile(workbook, `${reportTitle.value.replace(/\s+/g, '_')}.xlsx`)
  } finally {
    store.exportLoading = false
  }
}

function exportPdf() {
  store.exportLoading = true
  setTimeout(() => {
    window.print()
    store.exportLoading = false
  }, 100)
}

function tableIndex(index) {
  return (currentPage.value - 1) * pageSize.value + index + 1
}

function formatCell(value) {
  if (value === null || value === undefined || value === '') return '-'
  if (Array.isArray(value)) return value.join(', ')
  if (typeof value === 'object') return JSON.stringify(value)
  return value
}

function rowKey(row, index) {
  return row.id || row.Id || row.code || row.Code || `${currentPage.value}-${index}`
}

function toggleColumnPanel() {
  if (!availableColumns.value.length) return
  columnPanelOpen.value = !columnPanelOpen.value
}

function closeColumnPanel() {
  columnPanelOpen.value = false
}

function isLastVisibleColumn(column) {
  return column.visible !== false && columns.value.length <= 1
}

function updateColumnVisibility(column, visible) {
  if (!column?.key) return
  if (visible === false && isLastVisibleColumn(column)) {
    ElMessage.warning('At least one column must remain visible.')
    return
  }
  store.setColumnVisible(column.key, visible)
}

function showAllColumns() {
  store.setAllColumnsVisible(true)
}

function hideOptionalColumns() {
  const firstColumn = availableColumns.value[0]
  availableColumns.value.forEach((column) => {
    store.setColumnVisible(column.key, column.key === firstColumn?.key)
  })
}

const summaryValuesByKey = computed(() => {
  return columns.value.reduce((totals, column) => {
    if (column?.summary !== 'sum' && column?.summaryType !== 'sum') return totals
    const total = store.filteredRows.reduce((sum, row) => sum + Number(row[column.key] || 0), 0)
    if (Number.isFinite(total)) totals[column.key] = total
    return totals
  }, {})
})

const summaryValues = computed(() => Object.values(summaryValuesByKey.value).filter((value) => value !== ''))

watch(pageSize, () => {
  currentPage.value = 1
})

watch(
  () => store.filteredRows.length,
  () => {
    const lastPage = Math.max(Math.ceil(store.filteredRows.length / pageSize.value), 1)
    if (currentPage.value > lastPage) currentPage.value = lastPage
  }
)

watch(
  () => props.reportKey,
  async (reportKey) => {
    currentPage.value = 1
    closeColumnPanel()
    await store.setReport(reportKey)
  },
  { immediate: true }
)

function handleDocumentClick() {
  closeColumnPanel()
}

function handleDocumentKeydown(event) {
  if (event.key === 'Escape') closeColumnPanel()
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
  document.addEventListener('keydown', handleDocumentKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick)
  document.removeEventListener('keydown', handleDocumentKeydown)
})
</script>

<style scoped>
.report-page {
  color: #1f2937;
}

.report-filter-form {
  max-width: 100%;
}

.is-required-field :deep(.el-form-item__label)::after {
  content: "*";
  margin-left: 3px;
  color: #dc2626;
}

.report-meta-bar {
  font-size: 12px;
}

.print-heading {
  display: flex;
  flex-direction: column;
  min-width: 220px;
  color: #1f2937;
}

.print-heading strong {
  font-size: 13px;
  line-height: 1.2;
  font-weight: 900;
}

.print-heading span {
  margin-top: 1px;
  font-size: 11px;
  color: #64748b;
}

.report-chip {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 2px 8px;
  border: 1px solid #dbe3ef;
  border-radius: 999px;
  background: #f8fafc;
  color: #475569;
}

.report-list-table {
  min-width: 980px;
  font-size: 12px;
  line-height: 1.4;
}

.report-list-table tfoot .td {
  background: #f8fafc;
}

.column-manager {
  position: relative;
  display: inline-flex;
}

.column-panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 50;
  width: min(320px, calc(100vw - 24px));
  overflow: hidden;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.16);
}

.column-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-bottom: 1px solid #e5edf6;
  background: #f8fafc;
}

.column-panel-head strong,
.column-panel-head span {
  display: block;
}

.column-panel-head strong {
  font-size: 13px;
  line-height: 1.2;
  color: #172033;
}

.column-panel-head span {
  margin-top: 2px;
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
}

.column-panel-actions {
  display: flex;
  gap: 8px;
  padding: 10px 12px;
  border-bottom: 1px solid #edf2f7;
}

.column-panel-actions :deep(.el-button) {
  flex: 1 1 0;
  margin-left: 0 !important;
}

.column-list {
  display: grid;
  gap: 2px;
  max-height: 300px;
  overflow: auto;
  padding: 8px;
}

.column-option {
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr);
  align-items: center;
  gap: 6px;
  min-height: 32px;
  padding: 4px 8px;
  border-radius: 6px;
  color: #334155;
  font-size: 12px;
  font-weight: 700;
}

.column-option:hover {
  background: #eff6ff;
}

.column-option.disabled {
  cursor: not-allowed;
  color: #94a3b8;
}

.column-option span {
  min-width: 0;
  overflow-wrap: anywhere;
}

.column-option :deep(.el-checkbox) {
  height: auto;
}

.column-option :deep(.el-checkbox__label) {
  display: none;
}

.column-empty {
  padding: 18px 12px;
  text-align: center;
  color: #64748b;
  font-size: 12px;
  font-weight: 700;
}

.empty-report {
  min-height: 340px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #64748b;
  text-align: center;
}

.empty-icon {
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: #e8f1ff;
  color: #2563eb;
  font-size: 22px;
}

.empty-report strong {
  font-size: 14px;
  color: #334155;
}

.empty-report span {
  font-size: 12px;
}

@media (max-width: 767px) {
  .report-meta-bar {
    align-items: flex-start;
    flex-direction: column;
  }

  .inventory-setup-header-actions {
    width: 100%;
  }

  .inventory-setup-header-actions .el-button {
    flex: 1 1 calc(50% - 0.25rem);
  }

  .column-manager {
    flex: 1 1 calc(50% - 0.25rem);
  }

  .column-manager > .el-button {
    width: 100%;
  }

  .column-panel {
    left: 0;
    right: auto;
    width: min(340px, calc(100vw - 24px));
  }
}

@media print {
  .report-page > .bg-white:first-child,
  .report-meta-bar .report-chip,
  .el-pagination {
    display: none !important;
  }

  .report-page {
    padding: 0 !important;
  }
}
</style>
