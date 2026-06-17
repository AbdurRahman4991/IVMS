<template>
  <section class="report-table-shell">
    <div class="report-table-toolbar bg-white border border-gray-200 rounded shadow-sm px-2 py-1 mb-1">
      <div class="report-count">
        <strong>{{ store.pagination.totalCount || rows.length }}</strong>
        <span>rows</span>
      </div>

      <el-dropdown v-if="columns.length" trigger="click" :hide-on-click="false">
        <el-button
          :icon="Setting"
          size="small"
          class="!bg-[var(--info-btn-bg)] !text-[var(--info-btn-color)] !border-none hover:opacity-90 font-bold !h-7 !px-2 text-xs"
        >
          Columns
        </el-button>
        <template #dropdown>
          <el-dropdown-menu class="column-menu">
            <el-checkbox
              v-for="column in store.columns"
              :key="column.key"
              :model-value="column.visible"
              @change="(visible) => store.setColumnVisible(column.key, visible)"
            >
              {{ column.label }}
            </el-checkbox>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>

    <div v-loading="store.loading" class="report-table-wrap">
      <table class="report-table">
        <thead>
          <tr>
            <th class="th sl-column text-center">SL</th>
            <th v-for="column in columns" :key="column.key" class="th">
              <button class="sort-button" type="button" @click="toggleSort(column.key)">
                <span>{{ column.label }}</span>
                <el-icon v-if="sortState.prop === column.key" class="sort-icon">
                  <CaretTop v-if="sortState.order === 'ascending'" />
                  <CaretBottom v-else />
                </el-icon>
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in sortedRows" :key="rowKey(row, index)">
            <td class="td text-center font-semibold text-gray-600">{{ rowIndex(index) }}</td>
            <td v-for="column in columns" :key="column.key" class="td">
              {{ formatCell(row[column.key]) }}
            </td>
          </tr>
          <tr v-if="!store.loading && sortedRows.length === 0">
            <td :colspan="columns.length + 1" class="td text-center text-gray-400 py-10 bg-gray-50">
              No report data found.
            </td>
          </tr>
        </tbody>
        <tfoot v-if="hasSummaryRow">
          <tr>
            <td class="td text-center font-bold text-gray-700">Total</td>
            <td v-for="cell in summaryRow" :key="cell.key" class="td font-bold text-gray-700">
              {{ cell.value }}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>

    <div class="report-pagination">
      <el-pagination
        v-model:current-page="store.pagination.pageNumber"
        v-model:page-size="store.pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="store.pagination.totalCount"
        layout="total, sizes, prev, pager, next, jumper"
        background
        size="small"
        @size-change="reloadPage(1)"
        @current-change="reloadPage"
      />
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { CaretBottom, CaretTop, Setting } from '@element-plus/icons-vue'
import { useReportStore } from '@/stores/reports/reportStore'
import { getApiErrorMessage } from '@/utils/errorHandler'

const store = useReportStore()
const sortState = ref({ prop: '', order: '' })

const rows = computed(() => store.rows || [])

const columns = computed(() => {
  if (store.visibleColumns.length) return store.visibleColumns
  const firstRow = rows.value[0] || {}
  return Object.keys(firstRow).map((key) => ({ key, columnName: key, label: key, visible: true }))
})

const sortedRows = computed(() => {
  const { prop, order } = sortState.value
  if (!prop || !order) return rows.value

  return [...rows.value].sort((a, b) => {
    const left = a?.[prop]
    const right = b?.[prop]
    const modifier = order === 'ascending' ? 1 : -1

    if (left === right) return 0
    if (left === null || left === undefined) return -1 * modifier
    if (right === null || right === undefined) return 1 * modifier
    if (typeof left === 'number' && typeof right === 'number') return (left - right) * modifier
    return String(left).localeCompare(String(right)) * modifier
  })
})

function toggleSort(prop) {
  if (sortState.value.prop !== prop) {
    sortState.value = { prop, order: 'ascending' }
    return
  }

  if (sortState.value.order === 'ascending') {
    sortState.value = { prop, order: 'descending' }
    return
  }

  sortState.value = { prop: '', order: '' }
}

function reloadPage(pageNumber) {
  store.pagination.pageNumber = pageNumber || 1
  store.runReport().catch((err) => {
    ElMessage.error(getApiErrorMessage(err, 'Report run failed'))
  })
}

const summaryRow = computed(() => {
  return columns.value.map((column) => {
    const shouldSum = column.summary === 'sum' || column.summaryType === 'sum'
    if (!shouldSum) return { key: column.key, value: '' }
    const total = rows.value.reduce((sum, row) => sum + Number(row[column.key] || 0), 0)
    return { key: column.key, value: Number.isFinite(total) ? total : '' }
  })
})

const hasSummaryRow = computed(() => summaryRow.value.some((cell) => cell.value !== ''))

function rowIndex(index) {
  return (store.pagination.pageNumber - 1) * store.pagination.pageSize + index + 1
}

function rowKey(row, index) {
  return row?.id || row?.Id || row?.code || row?.Code || `${store.pagination.pageNumber}-${index}`
}

function formatCell(value) {
  if (value === null || value === undefined || value === '') return '-'
  if (Array.isArray(value)) return value.join(', ')
  if (typeof value === 'object') return JSON.stringify(value)
  return value
}
</script>

<style scoped>
.report-table-shell {
  width: 100%;
}

.report-table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.report-count {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  color: #334155;
  font-size: 11px;
}

.report-count strong {
  color: #0f172a;
  font-size: 14px;
}

.report-table {
  width: 100%;
  font-size: 12px;
  border-radius: 6px;
  overflow: hidden;
}

.column-menu {
  display: grid;
  gap: 6px;
  max-height: 320px;
  overflow: auto;
  padding: 8px 12px;
}

.report-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
  overflow-x: auto;
}

.report-table-wrap {
  position: relative;
  width: 100%;
  max-height: calc(100vh - 15em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.report-table-wrap :deep(.el-loading-mask) {
  z-index: 30;
}

.report-table-wrap :deep(.el-loading-spinner) {
  z-index: 31;
}

.report-table {
  width: 100%;
  table-layout: fixed;
  min-width: 900px;
  border-collapse: collapse;
  font-size: 12px;
  line-height: 1.4;
}

.th {
  position: sticky;
  top: 0;
  z-index: 20;
  border: 1px solid #e2e8f0;
  padding: 5px 8px;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
  text-transform: uppercase;
  text-align: left;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.35;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
}

.sl-column {
  width: 58px;
}

.td {
  border: 1px solid #f1f5f9;
  padding: 4px 8px;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
  vertical-align: middle;
  font-size: 12px;
  line-height: 1.45;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
}

tbody tr:nth-child(even) .td {
  background-color: #f8fafc;
}

tbody tr:hover .td {
  background-color: #eff6ff;
}

tfoot .td {
  background: #f8fafc;
}

.sort-button {
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  gap: 4px;
  width: 100%;
  min-height: 18px;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font: inherit;
  text-align: left;
  text-transform: inherit;
}

.sort-button span {
  min-width: 0;
  overflow-wrap: anywhere;
}

.sort-icon {
  flex: 0 0 auto;
  font-size: 12px;
}

@media (max-width: 640px) {
  .report-table-toolbar,
  .report-pagination {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
