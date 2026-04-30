import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'

const ENDPOINT = 'inv-mrrs'

const getDefaultFilters = () => ({
  FromDate: '',
  ToDate: '',
  ReceivedBy: null,
  Status: null,
  SupplierId: null,
  CostCenterId: null,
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

// Data extraction helpers (Gold Standard)
const extractData = (res) => {
  const root = res?.data || {}
  return root?.data || root?.Data || root
}

const extractRecord = (res) => {
  const data = extractData(res)
  if (Array.isArray(data)) return data[0] || {}
  if (data?.item) return data.item
  if (data?.record) return data.record
  return data || {}
}

const normalizeValidationErrors = (errors) => {
  if (!errors) return {}
  if (typeof errors !== 'object') return { general: [String(errors)] }
  
  const normalized = {}
  Object.keys(errors).forEach(key => {
    const camelKey = key.charAt(0).toLowerCase() + key.slice(1)
    normalized[camelKey] = Array.isArray(errors[key]) ? errors[key] : [errors[key]]
  })
  return normalized
}

const findRefNo = (data) => {
  if (!data) return null
  return data.refNo || data.mrrNo || data.mrr_no || data.ref_no || data.nextNo || data.next_no || null
}

export const useMRRStore = defineStore('mrrStore', {
  state: () => ({
    mrrs: [],
    currentMRR: null,
    loading: false,
    submitting: false,
    errors: {},
    error: null,
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 10,
      total: 0,
    },
    modalMRRs: [],
    modalPagination: {
      current_page: 1,
      last_page: 1,
      per_page: 10,
      total: 0,
    },
    filters: getDefaultFilters(),
    modalFilters: {
      MrrNo: '',
      FromDate: '',
      ToDate: '',
      SupplierId: null,
      Status: null,
      ApprovalStatus: null,
      SearchTerm: '',
      SortColumn: '',
      SortDirection: '',
    },
  }),

  actions: {
    clearErrors() {
      this.errors = {}
      this.error = null
    },

    async fetchMRRs(page = 1) {
      this.loading = true
      try {
        const params = {
          PageNumber: page,
          PageSize: this.pagination.per_page,
          ...buildFilterParams(this.filters),
        }
        const res = await api.get(ENDPOINT, { params })
        const data = extractData(res)
        this.mrrs = data.items || data.Items || []
        this.pagination = {
          current_page: data.pageNumber || 1,
          last_page: data.totalPages || 1,
          per_page: data.pageSize || this.pagination.per_page || 10,
          total: data.totalCount || 0,
        }
      } catch (err) {
        console.error('Fetch MRRs failed:', err)
        toastr.error('Failed to fetch MRRs')
      } finally {
        this.loading = false
      }
    },

    async generateMrrNo() {
      try {
        const res = await api.get(`${ENDPOINT}/refno-generate`)
        return findRefNo(res?.data) || findRefNo(extractData(res))
      } catch (err) {
        console.error('Failed to generate MRR No:', err)
        return null
      }
    },

    async fetchMRR(id) {
      this.loading = true
      this.clearErrors()
      try {
        const res = await api.get(`${ENDPOINT}/${id}`)
        const record = extractRecord(res)
        this.currentMRR = record
        return record
      } catch (err) {
        console.error('Fetch MRR failed:', err)
        toastr.error('Failed to fetch MRR details')
        throw err
      } finally {
        this.loading = false
      }
    },

    async saveMRR(payload, id = null) {
      this.submitting = true
      this.clearErrors()
      try {
        let res
        const recordId = id || payload.id
        if (recordId) {
          res = await api.patch(`${ENDPOINT}/${recordId}`, payload)
          toastr.success('MRR updated successfully')
        } else {
          res = await api.post(ENDPOINT, payload)
          toastr.success('MRR created successfully')
        }
        return extractData(res)
      } catch (err) {
        this.errors = normalizeValidationErrors(
          err.response?.data?.validationErrors || err.response?.data?.errors || err.response?.data?.Errors
        )
        this.error = err.response?.data?.message || 'Failed to save MRR'
        toastr.error(this.error)
        throw err
      } finally {
        this.submitting = false
      }
    },

    async deleteMRR(id) {
      try {
        await api.delete(`${ENDPOINT}/${id}`)
        toastr.success('MRR deleted successfully')
        await this.fetchMRRs(this.pagination.current_page)
      } catch (err) {
        console.error('Delete MRR failed:', err)
        toastr.error(err.response?.data?.message || 'Failed to delete MRR')
        throw err
      }
    },

    resetFilters() {
      this.filters = getDefaultFilters()
    },

    async fetchApprovalMRRs(page = 1) {
      this.loading = true
      try {
        const params = {
          PageNumber: page,
          PageSize: this.modalPagination.per_page,
          ...buildFilterParams(this.modalFilters),
        }
        
        // Remove any PageNumber/PageSize from filters to avoid conflicts
        delete params.PageNumber
        delete params.PageSize
        params.PageNumber = page
        params.PageSize = this.modalPagination.per_page

        const res = await api.get(`${ENDPOINT}/approval-mrr`, { params })
        const data = extractData(res)
        this.modalMRRs = data.items || []
        this.modalPagination = {
          current_page: data.pageNumber || 1,
          last_page: data.totalPages || 1,
          per_page: data.pageSize || this.modalPagination.per_page || 10,
          total: data.totalCount || 0,
        }
        return this.modalMRRs
      } catch (err) {
        console.error('Fetch approval MRRs failed:', err)
        toastr.error('Failed to fetch Approval MRRs')
        return []
      } finally {
        this.loading = false
      }
    },

    async fetchApprovalMRRItems(id) {
      try {
        const res = await api.get(`${ENDPOINT}/approval-mrr-items/${id}`)
        return extractData(res)?.items || extractData(res) || []
      } catch (err) {
        console.error('Fetch approval MRR items failed:', err)
        return []
      }
    }
  }
})
