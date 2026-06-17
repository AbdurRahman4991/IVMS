import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'
import { getApiErrorMessage, getApiValidationErrors } from '@/utils/errorHandler'

const ENDPOINT = 'inv-mrrs'

const getDefaultFilters = () => ({
  MrrNo: '',
  FromDate: '',
  ToDate: '',
  ReceivedBy: null,
  Status: null,
  SupplierId: null,
  CostCenterId: null,
  ApprovalStatus: null,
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
  return root?.data || root?.Data || root?.result || root?.Result || root
}

const isRecordList = (value) => {
  if (!Array.isArray(value)) return false
  if (value.length === 0) return true
  return value.some((item) => item && typeof item === 'object' && !Array.isArray(item))
}

const findRecordList = (source, depth = 0) => {
  if (!source || depth > 4) return null
  if (isRecordList(source)) return source
  if (typeof source !== 'object') return null

  for (const value of Object.values(source)) {
    if (isRecordList(value)) return value
  }

  for (const value of Object.values(source)) {
    const nested = findRecordList(value, depth + 1)
    if (nested) return nested
  }

  return null
}

const extractListItems = (res) => {
  const directItems = res?.data?.data?.items
  if (Array.isArray(directItems)) return directItems

  const root = res?.data || {}
  const data = extractData(res)
  const nested = data?.data?.data || data?.Data?.Data || data?.result?.result || data?.Result?.Result || data
  const sources = [nested, data, root]
  const listKeys = [
    'items',
  ]

  for (const source of sources) {
    if (Array.isArray(source)) return source
    const key = listKeys.find((itemKey) => Array.isArray(source?.[itemKey]))
    if (key) return source[key]
  }

  const recursiveList = findRecordList(root)
  if (recursiveList) return recursiveList
  if (Array.isArray(data)) return data
  return []
}

const extractPagination = (res, fallback = {}) => {
  const root = res?.data || {}
  const data = extractData(res)
  const nested = res?.data?.data || data?.data || data?.Data || data?.result || data?.Result || data
  const pagination = nested?.pagination || nested?.Pagination || data?.pagination || data?.Pagination || nested || data || root
  const currentPage = pagination?.pageNumber
    ?? pagination?.PageNumber
    ?? pagination?.currentPage
    ?? pagination?.CurrentPage
    ?? pagination?.current_page
    ?? data?.pageNumber
    ?? data?.PageNumber
    ?? root?.pageNumber
    ?? root?.PageNumber
    ?? fallback.current_page
    ?? 1
  const pageSize = pagination?.pageSize
    ?? pagination?.PageSize
    ?? pagination?.perPage
    ?? pagination?.PerPage
    ?? pagination?.per_page
    ?? data?.pageSize
    ?? data?.PageSize
    ?? root?.pageSize
    ?? root?.PageSize
    ?? fallback.per_page
    ?? 10
  const total = pagination?.totalCount
    ?? pagination?.TotalCount
    ?? pagination?.total
    ?? pagination?.Total
    ?? pagination?.recordsTotal
    ?? pagination?.RecordsTotal
    ?? data?.totalCount
    ?? data?.TotalCount
    ?? root?.totalCount
    ?? root?.TotalCount
    ?? fallback.total
    ?? 0
  const totalPages = pagination?.totalPages
    ?? pagination?.TotalPages
    ?? pagination?.lastPage
    ?? pagination?.LastPage
    ?? pagination?.last_page
    ?? data?.totalPages
    ?? data?.TotalPages
    ?? root?.totalPages
    ?? root?.TotalPages
    ?? Math.max(1, Math.ceil(Number(total || 0) / Number(pageSize || 10)))

  return {
    current_page: Number(currentPage) || 1,
    last_page: Number(totalPages) || 1,
    per_page: Number(pageSize) || 10,
    total: Number(total) || 0,
  }
}

const normalizeListResponse = (res, fallback = {}) => {
  const data = res?.data?.data || {}
  const items = Array.isArray(data.items) ? data.items : extractListItems(res)
  const pageSize = data.pageSize ?? data.PageSize ?? fallback.per_page ?? 10
  const total = data.totalCount ?? data.TotalCount ?? items.length
  const totalPages = data.totalPages
    ?? data.TotalPages
    ?? Math.max(1, Math.ceil(Number(total || 0) / Number(pageSize || 10)))

  return {
    items,
    pagination: {
      current_page: Number(data.pageNumber ?? data.PageNumber ?? fallback.current_page ?? 1) || 1,
      last_page: Number(totalPages) || 1,
      per_page: Number(pageSize) || 100,
      total: Number(total) || 0,
    },
  }
}

const extractRecord = (res) => {
  const data = extractData(res)
  if (Array.isArray(data)) return data[0] || {}
  const details = data?.details
    || data?.Details
    || data?.items
    || data?.Items
    || data?.mrrDetails
    || data?.MrrDetails
    || data?.invMrrDetails
    || data?.InvMrrDetails
    || []

  if (data?.mrr || data?.Mrr || data?.materialReceived || data?.MaterialReceived || data?.header || data?.Header || data?.master || data?.Master) {
    const header = data.mrr || data.Mrr || data.materialReceived || data.MaterialReceived || data.header || data.Header || data.master || data.Master
    return {
      ...header,
      details: header?.details || header?.Details || header?.items || header?.Items || details,
      items: header?.items || header?.Items || header?.details || header?.Details || details,
    }
  }

  if (data?.item || data?.Item) return data.item || data.Item
  if (data?.record || data?.Record) return data.record || data.Record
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
  return data.mrr_no || data.mrrNo || data.MrrNo || data.MRRNo || data.refNo || data.RefNo || data.ref_no || data.nextNo || data.NextNo || data.next_no || null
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
      this.clearErrors()
      try {
        const filterParams = buildFilterParams(this.filters)
        const params = {
          PageNumber: page,
          PageSize: this.pagination.per_page,
          ...filterParams,
        }
        const res = await api.get(ENDPOINT, { params })
        const normalized = normalizeListResponse(res, {
          ...this.pagination,
          current_page: page,
        })
        this.mrrs = normalized.items
        this.pagination = normalized.pagination
      } catch (err) {
        console.error('Fetch MRRs failed:', err)
        this.error = getApiErrorMessage(err, 'Failed to fetch MRRs')
        toastr.error(this.error)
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
        toastr.error(getApiErrorMessage(err, 'Failed to fetch MRR details'))
        throw err
      } finally {
        this.loading = false
      }
    },

    async saveMRR(payload, id = null) {
      console.log('saveMRR', payload, id)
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
        this.errors = normalizeValidationErrors(getApiValidationErrors(err))
        this.error = getApiErrorMessage(err, 'Failed to save MRR')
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
        toastr.error(getApiErrorMessage(err, 'Failed to delete MRR'))
        throw err
      }
    },

    async closeMRR(id, closeReason) {
      this.submitting = true
      this.clearErrors()
      try {
        const reason = String(closeReason || '').trim()
        if (!reason) {
          throw new Error('Close reason is required.')
        }

        await api.patch(`${ENDPOINT}/close/${id}`, { closeReason: reason, cancelReason: reason })
        toastr.success('Document closed successfully.')
        await this.fetchMRR(id)
        await this.fetchMRRs(this.pagination.current_page)
      } catch (err) {
        this.error = getApiErrorMessage(err, err?.message || 'Failed to close MRR')
        throw err
      } finally {
        this.submitting = false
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
        this.modalMRRs = extractListItems(res)
        this.modalPagination = extractPagination(res, {
          ...this.modalPagination,
          current_page: page,
        })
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
    },

    async downloadMRRPdf(id) {
      try {
        const res = await api.get(`${ENDPOINT}/${id}/print`, { responseType: 'blob' })
        return res.data
      } catch (err) {
        console.error('Download MRR PDF failed:', err)
        toastr.error('Failed to download MRR PDF')
        throw err
      }
    },

    async downloadMRRListPdf() {
      try {
        const filterParams = buildFilterParams(this.filters)
        const res = await api.get(`${ENDPOINT}/export-all/pdf`, { params: filterParams, responseType: 'blob' })
        return res.data
      } catch (err) {
        console.error('Download MRR List PDF failed:', err)
        toastr.error('Failed to download MRR List PDF')
        throw err
      }
    }
  }
})
