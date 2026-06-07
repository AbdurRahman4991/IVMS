<template>
  <section class="report-table-shell">
    <div class="report-table-toolbar">
      <div class="report-count">
        <strong>{{ store.pagination.totalCount || rows.length }}</strong>
        <span>rows</span>
      </div>

      <el-dropdown v-if="columns.length" trigger="click" :hide-on-click="false">
        <el-button :icon="Setting" size="small">Columns</el-button>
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

    <el-table
      v-loading="store.loading"
      :data="sortedRows"
      border
      stripe
      size="small"
      show-summary
      :summary-method="summaryMethod"
      max-height="600"
      class="report-table"
      empty-text="No report data"
      @sort-change="onSortChange"
    >
      <el-table-column
        v-for="column in columns"
        :key="column.key"
        :prop="column.key"
        :label="column.label"
        :width="column.width || undefined"
        min-width="140"
        sortable="custom"
        show-overflow-tooltip
        resizable
      />
    </el-table>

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
import { Setting } from '@element-plus/icons-vue'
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

function onSortChange(sort) {
  sortState.value = {
    prop: sort.prop || '',
    order: sort.order || '',
  }
}

function reloadPage(pageNumber) {
  store.pagination.pageNumber = pageNumber || 1
  store.runReport().catch((err) => {
    ElMessage.error(getApiErrorMessage(err, 'Report run failed'))
  })
}

function summaryMethod({ columns: tableColumns, data }) {
  return tableColumns.map((column, index) => {
    if (index === 0) return 'Total'
    const values = data.map((row) => Number(row[column.property])).filter((value) => Number.isFinite(value))
    if (!values.length) return ''
    return values.reduce((sum, value) => sum + value, 0)
  })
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
  margin-bottom: 6px;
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
  margin-top: 10px;
  overflow-x: auto;
}

.report-table :deep(.el-table__header th) {
  background-color: #f1f5f9;
  color: #334155;
  text-transform: uppercase;
  font-weight: 700;
  padding: 6px 4px;
  border-bottom: 1px solid #e2e8f0;
}

.report-table :deep(.el-table__row td) {
  padding: 5px 4px;
  border-bottom: 1px solid #f1f5f9;
}

.report-table :deep(.el-table__row:hover > td) {
  background-color: #f8fafc !important;
  transition: all 0.2s ease;
}

@media (max-width: 640px) {
  .report-table-toolbar,
  .report-pagination {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
