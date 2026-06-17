import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'
import { getApiErrorMessage, getApiValidationErrors } from '@/utils/errorHandler'

const getDefaultFilters = () => ({
  FromDate: '',
  ToDate: '',
  IssueNo: '',
  SrNo: '',
  Status: null,
  ApprovalStatus: null,
  DepartmentId: null,
  IsCancelled: null,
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
      if (key === 'ApprovalStatus') {
        params['Approval'] = value
      } else if (key === 'IsCancelled') {
        params['IsCancel'] = value
      } else {
        params[key] = value
      }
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

const extractItems = (response) => {
  const root = response?.data || {}
  const data = extractData(response)

  if (Array.isArray(data?.items)) return data.items
  if (Array.isArray(data?.Items)) return data.Items
  if (Array.isArray(data?.details)) return data.details
  if (Array.isArray(data?.Details)) return data.Details
  if (Array.isArray(root?.items)) return root.items
  if (Array.isArray(root?.Items)) return root.Items
  if (Array.isArray(data)) return data
  if (Array.isArray(root)) return root

  return []
}

const extractPagination = (response, fallbackPerPage = 10, fallbackPage = 1) => {
  const data = extractData(response)
  const rows = extractItems(response)
  const total = data.totalCount ?? data.TotalCount ?? data.total ?? data.Total ?? rows.length
  const pageNumber = data.pageNumber ?? data.PageNumber ?? data.current_page ?? data.currentPage ?? fallbackPage
  const pageSize = data.pageSize ?? data.PageSize ?? data.per_page ?? data.perPage ?? fallbackPerPage
  const totalPages = data.totalPages ?? data.TotalPages ?? data.last_page ?? data.lastPage ?? Math.max(Math.ceil(Number(total || 0) / Number(pageSize || fallbackPerPage || 1)), 1)

  return {
    current_page: Number(pageNumber || fallbackPage || 1),
    last_page: Number(totalPages || 1),
    per_page: Number(pageSize || fallbackPerPage || 10),
    total: Number(total || 0),
  }
}

const extractRecord = (response) => {
  const data = extractData(response)
  const details = data?.details
    || data?.Details
    || data?.items
    || data?.Items
    || data?.issueDetails
    || data?.IssueDetails
    || data?.invIssueDetails
    || data?.InvIssueDetails
    || []

  if (data?.issue || data?.Issue || data?.header || data?.Header || data?.master || data?.Master) {
    const header = data.issue || data.Issue || data.header || data.Header || data.master || data.Master
    return {
      ...header,
      details: header?.details || header?.Details || header?.items || header?.Items || details,
      items: header?.items || header?.Items || header?.details || header?.Details || details,
    }
  }
  return data?.item || data?.Item || data?.record || data?.Record || data
}

const findRefNo = (payload) => {
  if (!payload) return null
  if (typeof payload === 'string') return payload
  const val = payload.refNo ?? payload.RefNo ?? payload.issueNo ?? payload.IssueNo ?? payload.refno
  if (val) return val
  return findRefNo(payload.data) || findRefNo(payload.Data) || findRefNo(payload.result) || findRefNo(payload.Result)
}

export const useIRStore = defineStore('irStore', {
  state: () => ({
    irs: [],
    filterDepartments: [],
    currentIR: null,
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
    // Modal State for SR Selection
    modalSRs: [],
    modalFilters: {
      FromDate: '',
      ToDate: '',
      DepartmentId: null,
      SearchTerm: '',
      ApprovalStatus: 'Approved'
    },
    modalPagination: {
      current_page: 1,
      last_page: 1,
      per_page: 10,
      total: 0,
    },
  }),

  actions: {
    clearErrors() {
      this.errors = {}
      this.error = null
    },

    async fetchIRs(page = 1) {
      this.loading = true
      try {
        const params = {
          PageNumber: page,
          PageSize: this.pagination.per_page,
          ...buildFilterParams(this.filters),
        }
        const res = await api.get('inv-issues', { params })
        const data = res.data?.data || {}
        this.irs = data.items || []
        this.pagination = {
          current_page: data.pageNumber || 1,
          last_page: data.totalPages || 1,
          per_page: data.pageSize || this.pagination.per_page || 15,
          total: data.totalCount || 0,
        }
      } catch (err) {
        console.error('Fetch IRs failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to fetch Issues'))
      } finally {
        this.loading = false
      }
    },

    async fetchIRFilterDepartments() {
      try {
        const res = await api.get('inv-issues/filter-departments')
        this.filterDepartments = extractItems(res)
        return this.filterDepartments
      } catch (err) {
        console.error('Fetch Issue filter departments failed:', err)
        this.filterDepartments = []
        return []
      }
    },

    async fetchIR(id) {
      this.loading = true
      try {
        const res = await api.get(`inv-issues/${id}`)
        const record = extractRecord(res)
        this.currentIR = record
        return record
      } catch (err) {
        console.error('Fetch IR failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to load Issue details'))
        throw err
      } finally {
        this.loading = false
      }
    },

    async generateIssueNo() {
        try {
            const res = await api.get('inv-issues/refno-generate')
            return findRefNo(res?.data) || findRefNo(extractData(res))
        } catch (err) {
            console.error('Failed to generate Issue No:', err)
            return null
        }
    },

    async fetchPendingSRs(filters = {}) {
        this.loading = true
        try {
            const params = {
                PageNumber: 1,
                PageSize: 100,
                IncludeSR: true,
                ...buildFilterParams(filters)
            }
            const res = await api.get('inv-issues', { params })
            const data = extractData(res)
            return data.items || data.Items || []
        } catch (err) {
            console.error('Fetch pending SRs failed:', err)
            return []
        } finally {
            this.loading = false
        }
    },

    async fetchPendingSRItems(srId) {
        this.loading = true
        try {
            const params = {
                IncludeSR: true,
                IncludeItems: true,
                SrIds: Array.isArray(srId) ? srId : [srId]
            }
            const res = await api.get('inv-issues', { params })
            return extractData(res) || []
        } catch (err) {
            console.error('Fetch pending SR items failed:', err)
            return []
        } finally {
            this.loading = false
        }
    },

    async fetchApprovalSRs(page = 1) {
      this.loading = true
      try {
        const params = {
          PageNumber: page,
          PageSize: this.modalPagination.per_page,
          ...buildFilterParams(this.modalFilters),
        }
        const res = await api.get('inv-issues/approved-sr', { params })
        this.modalSRs = extractItems(res)
        this.modalPagination = extractPagination(res, this.modalPagination.per_page, page)
      } catch (err) {
        console.error('Fetch approved SRs failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to fetch approved SRs'))
      } finally {
        this.loading = false
      }
    },

    async fetchApprovalSRItems(srIds = []) {
      try {
        const ids = Array.isArray(srIds) ? srIds : [srIds]
        const params = {
          SrIds: ids.filter(Boolean).join(','),
        }
        const res = await api.get('inv-issues/approved-sr-items', { params })
        return extractItems(res)
      } catch (err) {
        console.error('Fetch approved SR items failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to fetch approved SR items'))
        return []
      }
    },

    async saveIR(payload) {
      this.submitting = true
      this.clearErrors()
      try {
        let res
        if (payload.id) {
          res = await api.patch(`inv-issues/${payload.id}`, payload)
          toastr.success('Issue updated successfully')
        } else {
          res = await api.post('inv-issues', payload)
          toastr.success('Issue created successfully')
        }
        return extractData(res)
      } catch (err) {
        this.errors = normalizeValidationErrors(getApiValidationErrors(err))
        this.error = getApiErrorMessage(err, 'Failed to save Issue')
        throw err
      } finally {
        this.submitting = false
      }
    },

    async deleteIR(id) {
      try {
        await api.delete(`inv-issues/${id}`)
        toastr.success('Issue deleted successfully')
        await this.fetchIRs(this.pagination.current_page)
      } catch (err) {
        toastr.error(getApiErrorMessage(err, 'Failed to delete Issue'))
        throw err
      }
    },

    async closeIR(id, closeReason) {
      this.submitting = true
      this.clearErrors()
      try {
        const reason = String(closeReason || '').trim()
        if (!reason) {
          throw new Error('Close reason is required.')
        }

        await api.patch(`inv-issues/close/${id}`, { closeReason: reason, cancelReason: reason })
        toastr.success('Document closed successfully.')
        await this.fetchIR(id)
        await this.fetchIRs(this.pagination.current_page)
      } catch (err) {
        this.error = getApiErrorMessage(err, err?.message || 'Failed to close Issue')
        throw err
      } finally {
        this.submitting = false
      }
    },

    resetFilters() {
      this.filters = getDefaultFilters()
    },

    async downloadIRPdf(id) {
      try {
        const res = await api.get(`inv-issues/${id}/print`, { responseType: 'blob' })
        return res.data
      } catch (err) {
        console.error('Download IR PDF failed:', err)
        toastr.error('Failed to download Issue Requisition PDF')
        throw err
      }
    },

    async downloadIRListPdf() {
      try {
        const params = buildFilterParams(this.filters)
        const res = await api.get(`inv-issues/export-all/pdf`, { params, responseType: 'blob' })
        return res.data
      } catch (err) {
        console.error('Download IR List PDF failed:', err)
        toastr.error('Failed to download Issue Requisition List PDF')
        throw err
      }
    }
  }
})
