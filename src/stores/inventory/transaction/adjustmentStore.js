import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'
import { getApiErrorMessage, getApiValidationErrors } from '../../../utils/errorHandler'

const getDefaultFilters = () => ({
  FromDate: '',
  ToDate: '',
  Status: null,
  ApprovalStatus: null,
  SearchTerm: '',
  SortColumn: '',
  SortDirection: '',
})

const buildFilterParams = (filters = {}) => {
  const params = {}
  Object.entries(filters).forEach(([key, value]) => {
    const isEmptyArray = Array.isArray(value) && value.length === 0
    const isEmptyString = typeof value === 'string' && value.trim() === ''
    const isNullish = value === null || value === undefined
    if (!isEmptyArray && !isEmptyString && !isNullish) {
      params[key] = value
    }
  })
  if (params.SortDirection) {
    params.SortDirection = String(params.SortDirection).toLowerCase()
  }
  return params
}

const normalizeValidationErrors = (backendErrors) => {
  if (!backendErrors || typeof backendErrors !== 'object') return {}
  return Object.entries(backendErrors).reduce((acc, [key, value]) => {
    acc[key] = Array.isArray(value) ? value : [value]
    return acc
  }, {})
}

const extractData = (response) => response?.data?.data
  || response?.data?.Data
  || response?.data?.result
  || response?.data?.Result
  || response?.data
  || {}

const extractRecord = (response) => {
  const data = extractData(response)
  if (data?.adjustment || data?.header || data?.master) {
    const header = data.adjustment || data.header || data.master
    return {
      ...header,
      items: header?.details || header?.items || data?.details || data?.items || []
    }
  }
  return data?.item || data?.record || data
}

const findRefNo = (payload) => {
  if (!payload) return null
  if (typeof payload === 'string') return payload
  const val = payload.refNo ?? payload.RefNo ?? payload.adjustmentNo ?? payload.AdjustmentNo ?? payload.refno
  if (val) return val
  return findRefNo(payload.data) || findRefNo(payload.Data) || findRefNo(payload.result) || findRefNo(payload.Result)
}

export const useAdjustmentStore = defineStore('adjustmentStore', {
  state: () => ({
    adjustments: [],
    currentAdjustment: null,
    loading: false,
    submitting: false,
    errors: {},
    error: null,
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 15,
      total: 0,
    },
    filters: getDefaultFilters(),
  }),

  actions: {
    clearErrors() {
      this.errors = {}
      this.error = null
    },

    async fetchAdjustments(page = 1) {
      this.loading = true
      try {
        const params = {
          PageNumber: page,
          PageSize: this.pagination.per_page,
          ...buildFilterParams(this.filters),
        }
        const res = await api.get('inv-stock-adjustments', { params })
        const data = res.data?.data || {}
        this.adjustments = data.items || []
        this.pagination = {
          current_page: data.pageNumber || 1,
          last_page: data.totalPages || 1,
          per_page: data.pageSize || this.pagination.per_page || 15,
          total: data.totalCount || 0,
        }
      } catch (err) {
        console.error('Fetch Adjustments failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to fetch Stock Adjustments'))
      } finally {
        this.loading = false
      }
    },

    async fetchAdjustment(id) {
      this.loading = true
      try {
        const res = await api.get(`inv-stock-adjustments/${id}`)
        const record = extractRecord(res)
        this.currentAdjustment = record
        return record
      } catch (err) {
        console.error('Fetch Adjustment failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to load Adjustment details'))
        throw err
      } finally {
        this.loading = false
      }
    },

    async generateAdjustmentNo() {
        try {
            const res = await api.get('inv-stock-adjustments/refno-generate')
            return findRefNo(res?.data) || findRefNo(extractData(res))
        } catch (err) {
            console.error('Failed to generate Adjustment No:', err)
            return null
        }
    },

    async saveAdjustment(payload) {
      this.submitting = true
      this.clearErrors()
      try {
        let res
        if (payload.id) {
          res = await api.patch(`inv-stock-adjustments/${payload.id}`, { patchDto: payload })
          toastr.success('Adjustment updated successfully')
        } else {
          res = await api.post('inv-stock-adjustments', payload)
          toastr.success('Adjustment created successfully')
        }
        return extractData(res)
      } catch (err) {
        this.errors = normalizeValidationErrors(getApiValidationErrors(err))
        this.error = getApiErrorMessage(err, 'Failed to save Adjustment')
        throw err
      } finally {
        this.submitting = false
      }
    },

    async deleteAdjustment(id) {
      try {
        await api.delete(`inv-stock-adjustments/${id}`)
        toastr.success('Adjustment deleted successfully')
        await this.fetchAdjustments(this.pagination.current_page)
      } catch (err) {
        toastr.error(getApiErrorMessage(err, 'Failed to delete Adjustment'))
        throw err
      }
    },

    resetFilters() {
      this.filters = getDefaultFilters()
    }
  }
})
