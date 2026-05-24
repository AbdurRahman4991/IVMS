<template>
  <section class="report-filter-shell">
    <el-form size="small" label-position="top" @submit.prevent="emitRun">
      <div class="report-filter-grid">
        <el-form-item
          v-for="field in store.visibleFields"
          :key="field.key"
          :label="field.label"
          :required="field.isRequired"
          class="report-filter-item !mb-0"
        >
          <el-input
            v-if="field.inputType === 'text' || field.inputType === 'string'"
            v-model="store.filters[field.key]"
            :placeholder="field.placeholder || field.label"
            clearable
            @change="onFieldChange(field)"
          />

          <el-input-number
            v-else-if="(field.inputType === 'number' || ['int', 'long', 'decimal'].includes(field.dataType)) && field.inputType !== 'select' && field.inputType !== 'autocomplete'"
            v-model="store.filters[field.key]"
            :placeholder="field.placeholder || field.label"
            class="w-full"
            controls-position="right"
            @change="onFieldChange(field)"
          />

          <el-date-picker
            v-else-if="field.inputType === 'date'"
            v-model="store.filters[field.key]"
            type="date"
            value-format="YYYY-MM-DD"
            format="DD-MMM-YYYY"
            :placeholder="field.placeholder || field.label"
            class="w-full"
            @change="onFieldChange(field)"
          />

          <el-date-picker
            v-else-if="field.inputType === 'datetime'"
            v-model="store.filters[field.key]"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            format="DD-MMM-YYYY HH:mm"
            :placeholder="field.placeholder || field.label"
            class="w-full"
            @change="onFieldChange(field)"
          />

          <el-date-picker
            v-else-if="field.inputType === 'date-range'"
            :model-value="dateRangeValue(field)"
            type="daterange"
            value-format="YYYY-MM-DD"
            format="DD-MMM-YYYY"
            range-separator="To"
            start-placeholder="From date"
            end-placeholder="To date"
            class="w-full"
            @update:model-value="(value) => setDateRange(field, value)"
            @change="onFieldChange(field)"
          />

          <el-select
            v-else-if="field.inputType === 'select'"
            v-model="store.filters[field.key]"
            :multiple="field.isMultiple"
            :placeholder="field.placeholder || field.label"
            :loading="store.optionLoading[field.key]"
            filterable
            clearable
            collapse-tags
            collapse-tags-tooltip
            class="w-full"
            @visible-change="(visible) => visible && ensureOptions(field)"
            @change="onFieldChange(field)"
          >
            <el-option
              v-for="option in fieldOptions(field)"
              :key="`${field.key}-${option.value}`"
              :label="option.label"
              :value="option.value"
            />
          </el-select>

          <el-select
            v-else-if="field.inputType === 'autocomplete'"
            v-model="store.filters[field.key]"
            :multiple="field.isMultiple"
            :placeholder="field.placeholder || `Search ${field.label}`"
            :loading="store.optionLoading[field.key]"
            remote
            filterable
            clearable
            reserve-keyword
            collapse-tags
            collapse-tags-tooltip
            class="w-full"
            :remote-method="(query) => remoteSearch(field, query)"
            @change="onFieldChange(field)"
          >
            <el-option
              v-for="option in fieldOptions(field)"
              :key="`${field.key}-${option.value}`"
              :label="option.label"
              :value="option.value"
            />
          </el-select>

          <el-checkbox
            v-else-if="field.inputType === 'checkbox'"
            v-model="store.filters[field.key]"
            @change="onFieldChange(field)"
          >
            {{ field.label }}
          </el-checkbox>

          <el-input
            v-else
            v-model="store.filters[field.key]"
            :placeholder="field.placeholder || field.label"
            clearable
            @change="onFieldChange(field)"
          />
        </el-form-item>
      </div>

      <div class="report-actions">
        <el-button type="primary" :loading="store.loading" :icon="Search" @click="emitRun">
          Run Report
        </el-button>
        <el-button :icon="Refresh" @click="store.resetFilters">
          Reset
        </el-button>
        <el-button :loading="store.exportLoading" :icon="Download" @click="$emit('export-excel')">
          Export Excel
        </el-button>
        <el-button :loading="store.exportLoading" :icon="Document" @click="$emit('export-pdf')">
          Export PDF
        </el-button>
      </div>
    </el-form>
  </section>
</template>

<script setup>
import { Search, Refresh, Download, Document } from '@element-plus/icons-vue'
import { useReportStore } from '@/stores/reports/reportStore'

const emit = defineEmits(['run', 'export-excel', 'export-pdf'])
const store = useReportStore()
const searchTimers = new Map()

function fieldOptions(field) {
  return field.options?.length ? field.options : store.fieldOptions[field.key] || []
}

function ensureOptions(field) {
  if (!store.fieldOptions[field.key]?.length) {
    store.loadFilterOptions(field)
  }
}

function onFieldChange(field) {
  store.handleFilterChanged(field.key)
}

function remoteSearch(field, query = '') {
  window.clearTimeout(searchTimers.get(field.key))
  const cleanQuery = String(query || '').trim()

  if (cleanQuery.length < 2) {
    store.fieldOptions[field.key] = []
    return
  }

  searchTimers.set(field.key, window.setTimeout(() => {
    store.loadFilterOptions(field, cleanQuery)
  }, 350))
}

function dateRangeValue(field) {
  const value = store.filters[field.key] || {}
  return value.fromDate && value.toDate ? [value.fromDate, value.toDate] : []
}

function setDateRange(field, value = []) {
  store.filters[field.key] = {
    fromDate: value?.[0] || '',
    toDate: value?.[1] || '',
  }
}

function emitRun() {
  emit('run')
}
</script>

<style scoped>
.report-filter-shell {
  width: 100%;
  padding: 4px 0 2px;
}

.report-filter-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px 12px;
}

.report-filter-item {
  margin-bottom: 0;
  min-width: 0;
}

.report-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

:deep(.el-form-item__label) {
  font-size: 11px;
  font-weight: 600;
  color: #475569;
  line-height: 1.2;
  margin-bottom: 2px !important;
}

:deep(.el-select),
:deep(.el-date-editor.el-input),
:deep(.el-date-editor.el-input__wrapper),
:deep(.el-input-number) {
  width: 100%;
}

@media (max-width: 1024px) {
  .report-filter-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .report-filter-grid {
    grid-template-columns: 1fr;
  }

  .report-actions :deep(.el-button) {
    flex: 1 1 100%;
    margin-left: 0;
  }
}
</style>
