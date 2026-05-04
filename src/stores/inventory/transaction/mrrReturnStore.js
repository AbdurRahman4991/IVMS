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
  if (data?.return || data?.header || data?.master) {
    const header = data.return || data.header || data.master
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
  const val = payload.refNo ?? payload.RefNo ?? payload.returnNo ?? payload.ReturnNo ?? payload.refno
  if (val) return val
  return findRefNo(payload.data) || findRefNo(payload.Data) || findRefNo(payload.result) || findRefNo(payload.Result)
}

export const useMRRReturnStore = defineStore('mrrReturnStore', {
  state: () => ({
    returns: [],
    currentReturn: null,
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

    async fetchReturns(page = 1) {
      this.loading = true
      try {
        const params = {
          PageNumber: page,
          PageSize: this.pagination.per_page,
          ...buildFilterParams(this.filters),
        }
        const res = await api.get('inv-material-received-returned-receipts', { params })
        const data = res.data?.data || {}
        this.returns = data.items || []
        this.pagination = {
          current_page: data.pageNumber || 1,
          last_page: data.totalPages || 1,
          per_page: data.pageSize || this.pagination.per_page || 15,
          total: data.totalCount || 0,
        }
      } catch (err) {
        console.error('Fetch Returns failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to fetch MRR Returns'))
      } finally {
        this.loading = false
      }
    },

    async fetchReturn(id) {
      this.loading = true
      try {
        const res = await api.get(`inv-material-received-returned-receipts/${id}`)
        const record = extractRecord(res)
        this.currentReturn = record
        return record
      } catch (err) {
        console.error('Fetch Return failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to load Return details'))
        throw err
      } finally {
        this.loading = false
      }
    },

    async generateReturnNo() {
        try {
            const res = await api.get('inv-material-received-returned-receipts/refno-generate')
            return findRefNo(res?.data) || findRefNo(extractData(res))
        } catch (err) {
            console.error('Failed to generate Return No:', err)
            return null
        }
    },

    async saveReturn(payload) {
      this.submitting = true
      this.clearErrors()
      try {
        let res
        if (payload.id) {
          res = await api.patch(`inv-material-received-returned-receipts/${payload.id}`, { patchDto: payload })
          toastr.success('Return updated successfully')
        } else {
          res = await api.post('inv-material-received-returned-receipts', payload)
          toastr.success('Return created successfully')
        }
        return extractData(res)
      } catch (err) {
        this.errors = normalizeValidationErrors(getApiValidationErrors(err))
        this.error = getApiErrorMessage(err, 'Failed to save Return')
        throw err
      } finally {
        this.submitting = false
      }
    },

    async deleteReturn(id) {
      try {
        await api.delete(`inv-material-received-returned-receipts/${id}`)
        toastr.success('Return deleted successfully')
        await this.fetchReturns(this.pagination.current_page)
      } catch (err) {
        toastr.error(getApiErrorMessage(err, 'Failed to delete Return'))
        throw err
      }
    },

    resetFilters() {
      this.filters = getDefaultFilters()
    }
  }
})
