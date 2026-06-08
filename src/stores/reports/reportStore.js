import { defineStore } from 'pinia'
import api from '@/plugins/axios'
import { getApiErrorMessage } from '@/utils/errorHandler'
import {
  getReportFilterSource,
  loadFilterOptions,
  reportFilterSources,
  resolveDefaultValue,
  searchFilterOptions,
} from '@/services/reportFilterSourceService'

const booleanOptions = [
  { label: 'Yes', value: true },
  { label: 'No', value: false },
]

const normalizeKey = (value) => String(value || '').replace(/^@/, '')

const unwrapResponse = (payload) => payload?.data?.data ?? payload?.data?.Data ?? payload?.data ?? payload

const toCamelCaseCode = (value) => String(value || '')
  .split(/[-_\s]+/)
  .filter(Boolean)
  .map((part, index) => {
    const lower = part.toLowerCase()
    return index === 0 ? lower : lower.charAt(0).toUpperCase() + lower.slice(1)
  })
  .join('')

const buildReportCodeCandidates = (reportCode) => {
  const raw = String(reportCode || '').trim()
  const candidates = [raw]
  const camelCode = toCamelCaseCode(raw)
  const withoutReportSuffix = raw.replace(/[-_\s]*reports?$/i, '')
  const camelWithoutReportSuffix = toCamelCaseCode(withoutReportSuffix)

  if (camelCode) candidates.push(camelCode)
  if (withoutReportSuffix && withoutReportSuffix !== raw) {
    candidates.push(withoutReportSuffix, camelWithoutReportSuffix)
    if (camelWithoutReportSuffix) {
      candidates.push(`${camelWithoutReportSuffix}Report`, `${camelWithoutReportSuffix}Reports`)
    }
  }

  return [...new Set(candidates.filter(Boolean))]
}

const read = (item, ...keys) => {
  for (const key of keys) {
    if (item?.[key] !== undefined && item?.[key] !== null) return item[key]
  }
  return undefined
}

const normalizeInputType = (value) => {
  const inputType = String(value || 'text').toLowerCase()
  if (inputType === 'input') return 'text'
  if (inputType === 'boolean') return 'checkbox'
  return inputType
}

const isEmptyReportValue = (value) => {
  if (Array.isArray(value)) return value.length === 0
  if (value && typeof value === 'object') return !Object.values(value).some((item) => !isEmptyReportValue(item))
  return value === '' || value === null || value === undefined
}

const normalizeColumn = (column = {}) => {
  const columnName = read(column, 'columnName', 'ColumnName', 'key', 'field')
  return {
    ...column,
    key: columnName,
    columnName,
    label: read(column, 'displayName', 'DisplayName', 'label') || columnName,
    visible: read(column, 'isVisible', 'IsVisible', 'visible') !== false,
    orderNo: Number(read(column, 'orderNo', 'OrderNo') || 0),
    width: read(column, 'width', 'Width') || '',
    dataType: String(read(column, 'dataType', 'DataType') || '').toLowerCase(),
    summaryType: String(read(column, 'summaryType', 'SummaryType') || '').toLowerCase(),
  }
}

const normalizeParameter = (parameter = {}) => {
  const parameterName = read(parameter, 'parameterName', 'ParameterName', 'name') || ''
  const key = normalizeKey(read(parameter, 'key') || parameterName)
  const inputType = normalizeInputType(read(parameter, 'inputType', 'InputType', 'type'))
  const dataType = String(read(parameter, 'dataType', 'DataType') || '').toLowerCase()
  const rawSource = read(parameter, 'filterSource', 'FilterSource') || read(parameter, 'filterSourceCode', 'FilterSourceCode')
  const filterSource = getReportFilterSource(rawSource)

  return {
    ...parameter,
    key,
    parameterName,
    label: read(parameter, 'displayName', 'DisplayName', 'label') || key,
    inputType,
    type: inputType,
    dataType,
    filterSource,
    isRequired: Boolean(read(parameter, 'isRequired', 'IsRequired')),
    isMultiple: Boolean(read(parameter, 'isMultiple', 'IsMultiple')),
    defaultValue: read(parameter, 'defaultValue', 'DefaultValue'),
    placeholder: read(parameter, 'placeholder', 'Placeholder') || '',
    gridColumn: Number(read(parameter, 'gridColumn', 'GridColumn') || 3),
    rowNo: Number(read(parameter, 'rowNo', 'RowNo') || 1),
    sectionName: read(parameter, 'sectionName', 'SectionName') || '',
    parentParameterName: normalizeKey(read(parameter, 'parentParameterName', 'ParentParameterName') || ''),
    parentValueField: read(parameter, 'parentValueField', 'ParentValueField') || '',
    options: dataType === 'bool' && !filterSource ? booleanOptions : read(parameter, 'options') || [],
    remote: inputType === 'autocomplete',
  }
}

const resolveInitialValue = (field) => {
  if (field.defaultValue && typeof field.defaultValue === 'object' && field.inputType === 'date-range') {
    return {
      fromDate: resolveDefaultValue(field.defaultValue.fromDate),
      toDate: resolveDefaultValue(field.defaultValue.toDate),
    }
  }

  if (field.defaultValue !== undefined && field.defaultValue !== null && field.defaultValue !== '') {
    return resolveDefaultValue(field.defaultValue)
  }

  if (field.inputType === 'checkbox') return false
  if (field.inputType === 'date-range') return { fromDate: '', toDate: '' }
  if (field.isMultiple) return []
  return ''
}

const normalizePagination = (data = {}, fallback = {}) => ({
  pageNumber: Number(read(data, 'pageNumber', 'PageNumber') || fallback.pageNumber || 1),
  pageSize: Number(read(data, 'pageSize', 'PageSize') || fallback.pageSize || 20),
  totalCount: Number(read(data, 'totalCount', 'TotalCount') || 0),
  totalPages: Number(read(data, 'totalPages', 'TotalPages') || 1),
})

const buildDownloadName = (headers = {}, fallback) => {
  const disposition = headers['content-disposition'] || headers['Content-Disposition'] || ''
  const match = disposition.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i)
  return match ? decodeURIComponent(match[1]) : fallback
}

const downloadBlob = (blob, fileName) => {
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}

const sourceCodeOf = (source = {}) => String(read(source, 'sourceCode', 'SourceCode') || '').toLowerCase()

const mergeFilterSources = (apiSources = []) => {
  const merged = new Map()
  reportFilterSources.forEach((source) => merged.set(sourceCodeOf(source), { ...source }))
  apiSources.forEach((source) => {
    const key = sourceCodeOf(source)
    if (key) merged.set(key, { ...merged.get(key), ...source })
  })
  return Array.from(merged.values())
}

export const useReportStore = defineStore('reportStore', {
  state: () => ({
    menus: [],
    reportConfigurations: [],
    configurationLookups: {
      menus: [],
      subMenus: [],
      filterSources: reportFilterSources,
    },
    config: null,
    reportCode: '',
    fields: [],
    columns: [],
    filters: {},
    rows: [],
    fieldOptions: {},
    optionLoading: {},
    pagination: {
      pageNumber: 1,
      pageSize: 20,
      totalCount: 0,
      totalPages: 1,
    },
    loadingMenus: false,
    loadingSetup: false,
    savingSetup: false,
    loadingConfig: false,
    loading: false,
    exportLoading: false,
    hasLoaded: false,
    error: null,
  }),

  getters: {
    visibleFields: (state) => state.fields.filter((field) => field.inputType !== 'hidden'),
    visibleColumns: (state) => state.columns.filter((column) => column.visible !== false),
    filteredRows: (state) => state.rows || [],
    reportTitle: (state) => read(state.config, 'reportTitle', 'ReportTitle', 'reportName', 'ReportName') || state.reportCode,
  },

  actions: {
    async fetchReportMenus() {
      this.loadingMenus = true
      try {
        const res = await api.get('reports/menus')
        this.menus = unwrapResponse(res) || []
        return this.menus
      } finally {
        this.loadingMenus = false
      }
    },

    async fetchReportConfigurationLookups() {
      this.loadingSetup = true
      try {
        const res = await api.get('reports/configuration-lookups')
        const data = unwrapResponse(res) || {}
        this.configurationLookups = {
          menus: read(data, 'menus', 'Menus') || [],
          subMenus: read(data, 'subMenus', 'SubMenus') || [],
          filterSources: mergeFilterSources(read(data, 'filterSources', 'FilterSources') || []),
        }
        return this.configurationLookups
      } finally {
        this.loadingSetup = false
      }
    },

    async fetchReportConfigurations() {
      this.loadingSetup = true
      try {
        const res = await api.get('reports/configurations')
        this.reportConfigurations = unwrapResponse(res) || []
        return this.reportConfigurations
      } finally {
        this.loadingSetup = false
      }
    },

    async fetchReportConfigurationById(id) {
      this.loadingSetup = true
      try {
        const res = await api.get(`reports/configurations/${id}`)
        return unwrapResponse(res)
      } finally {
        this.loadingSetup = false
      }
    },

    async saveReportConfiguration(payload) {
      this.savingSetup = true
      try {
        const id = payload?.id || payload?.Id
        const res = id
          ? await api.put(`reports/configurations/${id}`, payload)
          : await api.post('reports/configurations', payload)
        const data = unwrapResponse(res)
        await this.fetchReportConfigurations()
        await this.fetchReportMenus()
        return data
      } finally {
        this.savingSetup = false
      }
    },

    async createReportMenu(payload) {
      const res = await api.post('reports/menus', payload)
      const data = unwrapResponse(res)
      await this.fetchReportConfigurationLookups()
      await this.fetchReportMenus()
      return data
    },

    async createReportSubMenu(payload) {
      const res = await api.post('reports/submenus', payload)
      const data = unwrapResponse(res)
      await this.fetchReportConfigurationLookups()
      return data
    },

    async fetchReportConfig(reportCode) {
      this.loadingConfig = true
      this.error = null
      this.reportCode = reportCode
      this.hasLoaded = false
      this.rows = []

      try {
        let res = null
        let resolvedReportCode = reportCode
        let lastError = null

        for (const candidate of buildReportCodeCandidates(reportCode)) {
          try {
            res = await api.get(`reports/config/${candidate}`)
            resolvedReportCode = candidate
            break
          } catch (err) {
            lastError = err
            if (err?.response?.status !== 404) throw err
          }
        }

        if (!res) throw lastError
        const data = unwrapResponse(res) || {}
        this.reportCode = read(data, 'reportCode', 'ReportCode') || resolvedReportCode
        this.config = data
        this.fields = (read(data, 'parameters', 'Parameters') || [])
          .map(normalizeParameter)
          .sort((a, b) => a.rowNo - b.rowNo)
        this.columns = (read(data, 'columns', 'Columns') || [])
          .map(normalizeColumn)
          .sort((a, b) => a.orderNo - b.orderNo)
        this.filters = this.buildDefaultFilters()
        this.fieldOptions = {}
        this.optionLoading = {}
        this.pagination = { pageNumber: 1, pageSize: 20, totalCount: 0, totalPages: 1 }
        await this.loadInitialFilterOptions()
        return data
      } catch (err) {
        this.error = err?.response?.data?.message || err?.message || 'Failed to load report configuration'
        throw err
      } finally {
        this.loadingConfig = false
      }
    },

    buildDefaultFilters() {
      return this.fields.reduce((filters, field) => {
        filters[field.key] = resolveInitialValue(field)
        return filters
      }, {})
    },

    async loadInitialFilterOptions() {
      const fields = this.fields.filter((field) =>
        field.inputType === 'select' && field.filterSource && !field.parentParameterName)
      await Promise.all(fields.map((field) => this.loadFilterOptions(field)))
    },

    async loadFilterOptions(parameterOrParameters, query = '') {
      if (Array.isArray(parameterOrParameters)) {
        return Promise.all(parameterOrParameters.map((field) => this.loadFilterOptions(field, query)))
      }

      const field = typeof parameterOrParameters === 'string'
        ? this.fields.find((item) => item.key === parameterOrParameters)
        : parameterOrParameters

      if (!field?.filterSource) return []
      if (field.inputType === 'autocomplete' && query && query.length < 2) {
        this.fieldOptions[field.key] = []
        return []
      }

      this.optionLoading[field.key] = true
      try {
        const parentValue = field.parentParameterName ? this.filters[field.parentParameterName] : null
        const context = {
          parentField: field.parentParameterName,
          parentValue,
          parentValueField: field.parentValueField,
        }
        const options = field.inputType === 'autocomplete'
          ? await searchFilterOptions(field.filterSource, query, context)
          : await loadFilterOptions(field.filterSource, context)
        this.fieldOptions[field.key] = options
        return options
      } catch (err) {
        this.fieldOptions[field.key] = []
        this.error = err?.message || `Failed to load ${field.label || field.key} options`
        return []
      } finally {
        this.optionLoading[field.key] = false
      }
    },

    async handleFilterChanged(fieldKey) {
      const key = normalizeKey(fieldKey)
      const children = this.fields.filter((field) => field.parentParameterName === key)

      await Promise.all(children.map(async (child) => {
        this.filters[child.key] = child.isMultiple ? [] : ''
        this.fieldOptions[child.key] = []
        const parentValue = this.filters[key]
        if (parentValue !== '' && parentValue !== null && parentValue !== undefined && child.inputType === 'select') {
          await this.loadFilterOptions(child)
        }
        await this.handleFilterChanged(child.key)
      }))
    },

    setColumnVisible(columnKey, visible) {
      const column = this.columns.find((item) => item.key === columnKey)
      if (column) column.visible = visible !== false
    },

    setAllColumnsVisible(visible = true) {
      this.columns = this.columns.map((column) => ({
        ...column,
        visible: visible !== false,
      }))
    },

    resetFilters() {
      this.filters = this.buildDefaultFilters()
      this.rows = []
      this.pagination = { ...this.pagination, pageNumber: 1, totalCount: 0, totalPages: 1 }
      this.hasLoaded = false
      this.error = null
      this.loadInitialFilterOptions()
    },

    getMissingRequiredFields() {
      return this.visibleFields.filter((field) => field.isRequired && isEmptyReportValue(this.filters[field.key]))
    },

    async setReport(reportCode) {
      if (!reportCode) return null
      return this.fetchReportConfig(reportCode)
    },

    async fetchReport() {
      return this.runReport(this.reportCode)
    },

    buildRunPayload(overrides = {}) {
      const parameters = {}
      const filterLabels = {}

      this.fields.forEach((field) => {
        const value = this.filters[field.key]
        if (value === '' || value === null || value === undefined) return

        const paramKey = field.parameterName || field.key
        parameters[paramKey] = value

        // Resolve human-readable label
        if (field.inputType === 'select' || field.inputType === 'autocomplete') {
          const options = field.options?.length ? field.options : (this.fieldOptions[field.key] || [])
          if (Array.isArray(value)) {
            const labels = value.map(val => {
              const opt = options.find(o => String(o.value) === String(val))
              return opt ? opt.label : val
            })
            filterLabels[paramKey] = labels.join(', ')
          } else {
            const opt = options.find(o => String(o.value) === String(value))
            if (opt) {
              filterLabels[paramKey] = opt.label
            }
          }
        } else if (field.inputType === 'checkbox') {
          filterLabels[paramKey] = value ? 'Yes' : 'No'
        } else if (field.inputType === 'date-range') {
          if (value.fromDate && value.toDate) {
            filterLabels[paramKey] = `${value.fromDate} To ${value.toDate}`
          }
        }
      })

      return {
        reportCode: this.reportCode,
        ReportCode: this.reportCode,
        parameters,
        filterLabels,
        pageNumber: overrides.pageNumber || this.pagination.pageNumber,
        pageSize: overrides.pageSize || this.pagination.pageSize,
      }
    },

    async runReport(reportCode = this.reportCode, payload = null) {
      this.loading = true
      this.error = null

      try {
        const request = payload || this.buildRunPayload()
        request.reportCode = request.reportCode || reportCode
        request.ReportCode = request.ReportCode || reportCode
        const res = await api.post(`reports/run/${reportCode}`, request, { suppressAuthRedirect: true })
        const data = unwrapResponse(res) || {}
        this.rows = read(data, 'items', 'Items') || []
        if (!this.columns.length && this.rows[0]) {
          this.columns = Object.keys(this.rows[0]).map((key, index) => normalizeColumn({
            columnName: key,
            displayName: key,
            isVisible: true,
            orderNo: index + 1,
          }))
        }
        this.pagination = normalizePagination(data, request)
        this.hasLoaded = true
        return data
      } catch (err) {
        this.error = getApiErrorMessage(err, 'Failed to run report')
        throw err
      } finally {
        this.loading = false
      }
    },

    async exportExcel(reportCode = this.reportCode, payload = null) {
      this.exportLoading = true
      try {
        const request = payload || this.buildRunPayload({ pageNumber: 1, pageSize: 100000 })
        const res = await api.post(`reports/export-excel/${reportCode}`, request, { responseType: 'blob', suppressAuthRedirect: true })
        downloadBlob(res.data, buildDownloadName(res.headers, `${reportCode}.xlsx`))
      } finally {
        this.exportLoading = false
      }
    },

    async exportPdf(reportCode = this.reportCode, payload = null) {
      this.exportLoading = true
      try {
        const request = payload || this.buildRunPayload({ pageNumber: 1, pageSize: 100000 })
        const res = await api.post(`reports/export-pdf/${reportCode}`, request, { responseType: 'blob', suppressAuthRedirect: true })
        downloadBlob(res.data, buildDownloadName(res.headers, `${reportCode}.pdf`))
      } finally {
        this.exportLoading = false
      }
    },
  },
})
