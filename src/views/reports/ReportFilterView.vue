<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4 px-1">
      <h2 class="text-xl font-semibold text-gray-700">{{ reportTitle }}</h2>

      <div class="flex gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button
            class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold"
            @click="$router.back()"
          >
            Back
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <div class="bg-white px-3 py-2 border border-gray-200 rounded shadow-sm mt-4 mb-4">
      <el-form :inline="true" :model="store.filters" size="small" class="report-filter-form">
        <el-form-item
          v-for="field in fields"
          :key="field.key"
          :label="field.label"
          class="!mb-1"
        >
          <el-input
            v-if="field.type === 'input'"
            v-model="store.filters[field.key]"
            :placeholder="field.placeholder"
            clearable
            class="!w-56"
            @keyup.enter="loadReport"
          />

          <el-date-picker
            v-else-if="field.type === 'date'"
            v-model="store.filters[field.key]"
            type="date"
            value-format="YYYY-MM-DD"
            :placeholder="field.placeholder"
            class="!w-40"
          />

          <el-select
            v-else-if="field.type === 'select'"
            v-model="store.filters[field.key]"
            :placeholder="field.placeholder"
            clearable
            filterable
            class="!w-44"
          >
            <el-option
              v-for="option in field.options"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>

          <el-checkbox v-else-if="field.type === 'checkbox'" v-model="store.filters[field.key]">
            {{ field.checkboxLabel || field.label }}
          </el-checkbox>
        </el-form-item>

        <el-form-item class="!mb-1">
          <el-tooltip content="Load Report" placement="top">
            <el-button
              class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] !border-none hover:opacity-90 font-bold px-4"
              @click="loadReport"
            >
              Show
            </el-button>
          </el-tooltip>

          <el-tooltip content="Clear All Filters" placement="top">
            <el-button
              class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-4"
              @click="resetFilters"
            >
              Reset
            </el-button>
          </el-tooltip>
        </el-form-item>
      </el-form>
    </div>

    <div class="report-print-shell bg-white border border-gray-200 rounded shadow-sm">
      <div class="report-heading">
        <h2>AMAN GROUP LTD</h2>
        <p>Head Office: 2 Ishakha Avenue, Sector-6, Uttara, Dhaka-1230</p>
        <h3>{{ reportTitle }}</h3>
      </div>

      <div v-if="store.hasLoaded" v-loading="store.loading" class="report-table-shell hidden md:block">
        <table class="report-list-table min-w-full table-fixed border-collapse">
          <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
            <tr>
              <th class="th w-[70px] text-center border-gray-100">SL</th>
              <th v-for="column in columns" :key="column.key" class="th border-gray-100">
                {{ column.label }}
              </th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(row, index) in store.filteredRows" :key="index" class="report-table-row">
              <td class="td text-center font-semibold text-gray-600">{{ index + 1 }}</td>
              <td v-for="column in columns" :key="column.key" class="td">
                {{ row[column.key] || '-' }}
              </td>
            </tr>

            <tr v-if="store.filteredRows.length === 0">
              <td :colspan="columns.length + 1" class="td text-center text-gray-500 py-10 italic">
                No report data found.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="store.hasLoaded" v-loading="store.loading" class="md:hidden space-y-3">
        <div
          v-for="(row, index) in store.filteredRows"
          :key="'card-' + index"
          class="bg-white p-4 rounded-xl shadow border border-gray-100"
        >
          <div class="flex justify-between items-center mb-3">
            <span class="text-xs font-bold text-gray-400">#{{ index + 1 }}</span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700">
              {{ reportTitle }}
            </span>
          </div>
          <div class="space-y-2">
            <div v-for="column in columns" :key="column.key" class="flex justify-between gap-3 text-sm">
              <span class="font-semibold text-gray-500">{{ column.label }}</span>
              <span class="font-bold text-gray-800 text-right">{{ row[column.key] || '-' }}</span>
            </div>
          </div>
        </div>

        <div v-if="store.filteredRows.length === 0" class="text-center text-gray-500 py-10 italic">
          No report data found.
        </div>
      </div>

      <div v-if="!store.hasLoaded" class="text-center text-gray-500 py-10 italic">
        Select filters and click Show to view report.
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'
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
const fields = computed(() => store.fields)
const columns = computed(() => store.columns)

function resetFilters() {
  store.resetFilters()
}

function loadReport() {
  store.fetchReport()
}

watch(
  () => props.reportKey,
  (reportKey) => {
    store.setReport(reportKey)
  },
  { immediate: true }
)
</script>

<style scoped>
.report-filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 12px;
}

.report-filter-form :deep(.el-form-item) {
  margin-bottom: 4px;
}

.report-filter-form :deep(.el-form-item__label) {
  font-weight: 600;
  font-size: 12px;
  color: #475569;
}

.report-print-shell {
  padding: 16px;
}

.report-heading {
  text-align: center;
  margin-bottom: 14px;
  color: #1f2937;
}

.report-heading h2 {
  font-size: 18px;
  font-weight: 800;
}

.report-heading h3 {
  font-size: 15px;
  font-weight: 700;
  margin-top: 4px;
}

.report-heading p {
  font-size: 12px;
  color: #64748b;
}

.report-table-shell {
  width: 100%;
  max-height: calc(100vh - 18em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.report-list-table {
  width: 100%;
  min-width: 900px;
  font-size: 12px;
  line-height: 1.4;
}

.th {
  border: 1px solid #e2e8f0;
  padding: 8px 10px;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
  text-transform: uppercase;
  font-weight: 700;
  position: sticky;
  top: 0;
  z-index: 20;
  white-space: nowrap;
}

.td {
  border: 1px solid #f1f5f9;
  padding: 6px 10px;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
  vertical-align: middle;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  line-height: 1.45;
}

.report-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.report-table-row:hover .td {
  background-color: #eff6ff;
}
</style>
