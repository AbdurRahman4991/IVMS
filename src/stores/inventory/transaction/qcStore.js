import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'
import { getApiErrorMessage, getApiValidationErrors } from '@/utils/errorHandler'

const getDefaultFilters = () => ({
  FromDate: '',
  ToDate: '',
  QcNo: '',
  MrrNo: '',
  Status: null,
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
  if (data?.qualityControl || data?.header || data?.master) {
    const header = data.qualityControl || data.header || data.master
    return {
      ...header,
      items: header?.details || header?.Details || header?.items || header?.Items || header?.invQualityControlDetails || header?.InvQualityControlDetails || data?.details || data?.Details || data?.items || data?.Items || []
    }
  }
  const record = data?.item || data?.Item || data?.record || data?.Record || data
  return {
    ...record,
    items: record?.items || record?.Items || record?.details || record?.Details || record?.invQualityControlDetails || record?.InvQualityControlDetails || []
  }
}

const findRefNo = (payload) => {
  if (!payload) return null
  if (typeof payload === 'string') return payload
  const val = payload.refNo ?? payload.RefNo ?? payload.qcNo ?? payload.QcNo ?? payload.refno
  if (val) return val
  return findRefNo(payload.data) || findRefNo(payload.Data) || findRefNo(payload.result) || findRefNo(payload.Result)
}

export const useQCStore = defineStore('qcStore', {
  state: () => ({
    qcs: [],
    currentQC: null,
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
    filters: getDefaultFilters(),
  }),

  actions: {
    clearErrors() {
      this.errors = {}
      this.error = null
    },

    async fetchQCs(page = 1) {
      this.loading = true
      try {
        const params = {
          PageNumber: page,
          PageSize: this.pagination.per_page,
          ...buildFilterParams(this.filters),
        }
        const res = await api.get('inv-quality-controls', { params })
        const data = res.data?.data || {}
        this.qcs = data.items || []
        this.pagination = {
          current_page: data.pageNumber || 1,
          last_page: data.totalPages || 1,
          per_page: data.pageSize || this.pagination.per_page || 10,
          total: data.totalCount || 0,
        }
      } catch (err) {
        console.error('Fetch QCs failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to fetch Quality Controls'))
      } finally {
        this.loading = false
      }
    },

    async fetchQC(id) {
      this.loading = true
      try {
        const res = await api.get(`inv-quality-controls/${id}`)
        const record = extractRecord(res)
        this.currentQC = record
        return record
      } catch (err) {
        console.error('Fetch QC failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to load QC details'))
        throw err
      } finally {
        this.loading = false
      }
    },

    async generateQcNo() {
        try {
            const res = await api.get('inv-quality-controls/refno-generate')
            return findRefNo(res?.data) || findRefNo(extractData(res))
        } catch (err) {
            console.error('Failed to generate QC No:', err)
            return null
        }
    },

    async saveQC(payload, id = null) {
      this.submitting = true
      this.clearErrors()
      try {
        let res
        const recordId = id || payload.id
        if (recordId) {
          res = await api.patch(`inv-quality-controls/${recordId}`, payload)
          toastr.success('Quality Control updated successfully')
        } else {
          res = await api.post('inv-quality-controls', payload)
          toastr.success('Quality Control created successfully')
        }
        return extractData(res)
      } catch (err) {
        this.errors = normalizeValidationErrors(getApiValidationErrors(err))
        this.error = getApiErrorMessage(err, 'Failed to save QC')
        throw err
      } finally {
        this.submitting = false
      }
    },

    async closeQC(id, closeReason) {
      this.submitting = true
      this.clearErrors()
      try {
        const reason = String(closeReason || '').trim()
        if (!reason) {
          throw new Error('Close reason is required.')
        }

        await api.patch(`inv-quality-controls/close/${id}`, { closeReason: reason, cancelReason: reason })
        toastr.success('Document closed successfully.')
        await this.fetchQC(id)
        await this.fetchQCs(this.pagination.current_page)
      } catch (err) {
        this.error = getApiErrorMessage(err, err?.message || 'Failed to close Quality Control')
        throw err
      } finally {
        this.submitting = false
      }
    },

    async fetchApprovedMRRs(filters = {}) {
        this.loading = true
        try {
            const params = {
                PageNumber: 1,
                PageSize: 100,
                ...buildFilterParams(filters)
            }
            const res = await api.get('inv-quality-controls/approved-mrr', { params })
            const data = extractData(res)
            return {
              items: data.items || data.Items || [],
              totalCount: data.totalCount || data.TotalCount || 0,
              pageNumber: data.pageNumber || data.PageNumber || params.PageNumber,
              pageSize: data.pageSize || data.PageSize || params.PageSize,
            }
        } catch (err) {
            console.error('Fetch approved MRRs failed:', err)
            toastr.error(getApiErrorMessage(err, 'Failed to fetch approved MRRs'))
            return { items: [], totalCount: 0, pageNumber: 1, pageSize: params.PageSize }
        } finally {
            this.loading = false
        }
    },

    async fetchApprovedMRRItems(mrrId) {
        this.loading = true
        try {
            const params = {
                MrrIds: Array.isArray(mrrId) ? mrrId.join(',') : mrrId
            }
            const res = await api.get('inv-quality-controls/approved-mrr-items', { params })
            return extractData(res) || []
        } catch (err) {
            console.error('Fetch approved MRR items failed:', err)
            toastr.error(getApiErrorMessage(err, 'Failed to fetch approved MRR items'))
            return []
        } finally {
            this.loading = false
        }
    },

    resetFilters() {
      this.filters = getDefaultFilters()
    },

    async downloadQCPdf(id) {
      try {
        const res = await api.get(`inv-quality-controls/${id}/print`, { responseType: 'blob' })
        return res.data
      } catch (err) {
        console.error('Download QC PDF failed:', err)
        toastr.error('Failed to download QC PDF')
        throw err
      }
    },

    async downloadQCListPdf() {
      try {
        const params = buildFilterParams(this.filters)
        const res = await api.get(`inv-quality-controls/export-all/pdf`, { params, responseType: 'blob' })
        return res.data
      } catch (err) {
        console.error('Download QC List PDF failed:', err)
        toastr.error('Failed to download QC List PDF')
        throw err
      }
    }
  }
})
