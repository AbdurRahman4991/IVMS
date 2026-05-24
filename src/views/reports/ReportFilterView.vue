<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4 px-1">
      <h2 class="text-xl font-semibold text-gray-700">{{ reportTitle }}</h2>

      <el-button
        class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold"
        @click="$router.back()"
      >
        Back
      </el-button>
    </div>

    <section class="bg-white px-3 py-2 border border-gray-200 rounded-lg shadow-sm mt-2 mb-3">
      <el-form :model="store.filters" size="small" label-position="top" class="report-filter-grid">
        <el-form-item
          v-for="field in fields"
          :key="field.key"
          :label="field.label"
          class="!mb-0"
          :style="fieldGridStyle(field)"
        >
          <el-input
            v-if="field.inputType === 'input'"
            v-model="store.filters[field.key]"
            :placeholder="field.placeholder"
            clearable
            @keyup.enter="loadReport"
            @change="onFieldChanged(field)"
          />

          <el-date-picker
            v-else-if="field.inputType === 'date'"
            v-model="store.filters[field.key]"
            type="date"
            value-format="YYYY-MM-DD"
            :placeholder="field.placeholder"
            class="!w-full"
            @change="onFieldChanged(field)"
          />

          <el-date-picker
            v-else-if="field.inputType === 'date-range'"
            :model-value="getDateRangeValue(field)"
            type="daterange"
            value-format="YYYY-MM-DD"
            range-separator="To"
            start-placeholder="From Date"
            end-placeholder="To Date"
            class="!w-full"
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
            class="!w-full"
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
            class="!w-full"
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

        <div class="report-actions mt-2">
          <el-button
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] !border-none hover:opacity-90 font-bold"
            :loading="store.loading"
            @click="loadReport"
          >
            <el-icon><Search /></el-icon>
            Run Report
          </el-button>

          <el-button
            class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold"
            @click="resetFilters"
          >
            <el-icon><Refresh /></el-icon>
            Reset
          </el-button>

          <el-button :loading="store.exportLoading" :disabled="!store.hasLoaded" @click="exportExcel">
            <el-icon><Download /></el-icon>
            Export Excel
          </el-button>

          <el-button :loading="store.exportLoading" :disabled="!store.hasLoaded" @click="exportPdf">
            <el-icon><Document /></el-icon>
            Export PDF
          </el-button>

          <el-popover placement="bottom-end" width="220" trigger="click">
            <template #reference>
              <el-button>
                <el-icon><View /></el-icon>
                Columns
              </el-button>
            </template>
            <div class="space-y-2">
              <el-checkbox
                v-for="column in store.columns"
                :key="column.key"
                :model-value="column.visible !== false"
                @change="(value) => store.setColumnVisible(column.key, value)"
              >
                {{ column.label }}
              </el-checkbox>
            </div>
          </el-popover>
        </div>
      </el-form>
    </section>

    <section class="report-print-shell bg-white border border-gray-200 rounded-lg shadow-sm">
      <div class="report-heading">
        <h2>AMAN GROUP LTD</h2>
        <p>Head Office: 2 Ishakha Avenue, Sector-6, Uttara, Dhaka-1230</p>
        <h3>{{ reportTitle }}</h3>
      </div>

      <div v-if="store.hasLoaded" v-loading="store.loading" class="report-table-shell">
        <div class="table-toolbar">
          <span class="text-xs font-semibold text-gray-600">Rows: {{ store.filteredRows.length }}</span>
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            layout="sizes, prev, pager, next"
            :total="store.filteredRows.length"
            small
          />
        </div>

        <el-table
          :data="pagedRows"
          border
          stripe
          size="small"
          show-summary
          :summary-method="summaryMethod"
          :max-height="tableHeight"
          class="dynamic-report-table"
          empty-text="No report data found."
        >
          <el-table-column type="index" label="SL" width="70" fixed :index="tableIndex" />
          <el-table-column
            v-for="column in columns"
            :key="column.key"
            :prop="column.key"
            :label="column.label"
            min-width="150"
            sortable
            resizable
            show-overflow-tooltip
          />
        </el-table>
      </div>

      <div v-if="!store.hasLoaded" class="text-center text-gray-500 py-10 italic">
        Select filters and click Run Report to view report.
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { Document, Download, Refresh, Search, View } from '@element-plus/icons-vue'
import * as XLSX from 'xlsx'
import { useReportStore } from '@/stores/reports/reportStore'

const props = defineProps({
  reportKey: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  }
})

const reportTitle = computed(() => props.title)
const store = useReportStore()
const fields = computed(() => store.visibleFields)
const columns = computed(() => store.visibleColumns)
const currentPage = ref(1)
const pageSize = ref(20)
const searchTimers = {}
const tableHeight = computed(() => Math.max(window.innerHeight - 360, 360))

const pagedRows = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return store.filteredRows.slice(start, start + pageSize.value)
})

function fieldGridStyle(field) {
  const span = Math.min(Math.max(Number(field.gridColumn || 4), 3), 12)
  return { gridColumn: `span ${span}` }
}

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
  store.resetFilters()
}

async function loadReport() {
  currentPage.value = 1
  await store.fetchReport()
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

function summaryMethod({ columns: tableColumns }) {
  return tableColumns.map((column, index) => {
    if (index === 0) return 'Total'
    const reportColumn = columns.value.find((item) => item.key === column.property)
    if (reportColumn?.summary !== 'sum') return ''
    const total = store.filteredRows.reduce((sum, row) => sum + Number(row[column.property] || 0), 0)
    return Number.isFinite(total) ? total : ''
  })
}

watch(
  () => props.reportKey,
  async (reportKey) => {
    currentPage.value = 1
    await store.setReport(reportKey)
  },
  { immediate: true }
)
</script>

<style scoped>
.report-filter-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 8px 12px;
  align-items: end;
}

.report-filter-grid :deep(.el-form-item__label) {
  font-weight: 600;
  font-size: 11px;
  color: #475569;
  line-height: 1.2;
  margin-bottom: 2px !important;
}

.report-actions {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding-top: 4px;
}

.report-actions :deep(.el-button) {
  margin-left: 0;
  padding: 6px 12px;
  font-size: 12px;
}

.report-print-shell {
  padding: 12px;
}

.report-heading {
  text-align: center;
  margin-bottom: 12px;
  color: #1f2937;
}

.report-heading h2 {
  font-size: 16px;
  font-weight: 800;
  margin: 0;
}

.report-heading h3 {
  font-size: 14px;
  font-weight: 700;
  margin-top: 2px;
}

.report-heading p {
  font-size: 11px;
  color: #64748b;
  margin: 0;
}

.report-table-shell {
  width: 100%;
  overflow: hidden;
}

.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 6px;
}

.dynamic-report-table {
  width: 100%;
  font-size: 12px;
  border-radius: 6px;
  overflow: hidden;
}

.dynamic-report-table :deep(.el-table__header th) {
  background-color: #f1f5f9;
  color: #334155;
  text-transform: uppercase;
  font-weight: 700;
  padding: 6px 4px;
  border-bottom: 1px solid #e2e8f0;
}

.dynamic-report-table :deep(.el-table__row td) {
  padding: 5px 4px;
  border-bottom: 1px solid #f1f5f9;
}

.dynamic-report-table :deep(.el-table__row:hover > td) {
  background-color: #f8fafc !important;
  transition: all 0.2s ease;
}

@media (max-width: 768px) {
  .report-filter-grid {
    grid-template-columns: repeat(1, minmax(0, 1fr));
  }

  .report-filter-grid :deep(.el-form-item) {
    grid-column: 1 / -1 !important;
  }

  .table-toolbar {
    align-items: flex-start;
    flex-direction: column;
  }
}

@media print {
  .report-actions,
  .table-toolbar {
    display: none;
  }
  .report-print-shell {
    border: none !important;
    box-shadow: none !important;
    padding: 0 !important;
  }
}
</style>
