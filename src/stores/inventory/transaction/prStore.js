import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'
import { getApiErrorMessage, getApiValidationErrors } from '@/utils/errorHandler'

const getDefaultFilters = () => ({
  FromDate: '',
  ToDate: '',
  PrNo: '',
  Status: null,
  IsApproved: null,
  IsCancelled: null,
  DepartmentId: null,
  SearchTerm: '',
  SortColumn: '',
  SortDirection: '',
  closeStatus: 'all',
  IsActive: null,
})

const SORT_COLUMN_MAP = {
  RefNo: 'refNo',
  RequisitionDate: 'requisitionDate',
  DepartmentName: 'departmentName',
  Status: 'status',
  ApprovalStatus: 'approvalStatus',
  refNo: 'refNo',
  requisitionDate: 'requisitionDate',
  departmentName: 'departmentName',
  status: 'status',
  approvalStatus: 'approvalStatus',
}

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

  if (params.SortColumn) {
    params.SortColumn = SORT_COLUMN_MAP[params.SortColumn] || params.SortColumn
  }

  if (params.SortDirection) {
    params.SortDirection = String(params.SortDirection).toLowerCase()
  }

  return params
}

const normalizeValidationErrors = (backendErrors) => {
  if (!backendErrors || typeof backendErrors !== 'object') return {}

  return Object.entries(backendErrors).reduce((acc, [key, value]) => {
    const normalizedKey = String(key)
      .replace(/\[(\d+)\]/g, '.$1')
      .split('.')
      .filter((part, index) => {
        const lower = part.toLowerCase()
        return !(index === 0 && ['createdto', 'patchdto', 'dto', 'request'].includes(lower))
      })
      .map((part) => part ? part.charAt(0).toLowerCase() + part.slice(1) : part)
      .join('.')

    acc[normalizedKey] = Array.isArray(value) ? value : [value]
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
  const details = data?.details
    || data?.Details
    || data?.items
    || data?.Items
    || data?.purchaseRequisitionDetails
    || data?.PurchaseRequisitionDetails
    || data?.invPurchaseRequisitionDetails
    || data?.InvPurchaseRequisitionDetails
    || data?.purchaseRequisitionItems
    || data?.PurchaseRequisitionItems
    || []

  if (data?.purchaseRequisition || data?.PurchaseRequisition || data?.header || data?.Header || data?.master || data?.Master) {
    const header = data.purchaseRequisition || data.PurchaseRequisition || data.header || data.Header || data.master || data.Master
    return {
      ...header,
      details: header?.details
        || header?.Details
        || header?.items
        || header?.Items
        || header?.purchaseRequisitionDetails
        || header?.PurchaseRequisitionDetails
        || header?.invPurchaseRequisitionDetails
        || header?.InvPurchaseRequisitionDetails
        || details,
      items: header?.items
        || header?.Items
        || header?.details
        || header?.Details
        || header?.purchaseRequisitionDetails
        || header?.PurchaseRequisitionDetails
        || header?.invPurchaseRequisitionDetails
        || header?.InvPurchaseRequisitionDetails
        || details,
    }
  }

  return data?.item
    || data?.Item
    || data?.record
    || data?.Record
    || data
}

const findRefNo = (payload) => {
  if (!payload) return null
  if (typeof payload === 'string') return payload
  if (typeof payload !== 'object') return null

  const directValue = payload.refNo
    ?? payload.RefNo
    ?? payload.refno
    ?? payload.RefNO
    ?? payload.prNo
    ?? payload.PrNo
    ?? payload.PRNo
    ?? payload.pr_no
    ?? payload.referenceNo
    ?? payload.ReferenceNo

  if (directValue) return directValue

  return findRefNo(payload.data)
    || findRefNo(payload.Data)
    || findRefNo(payload.result)
    || findRefNo(payload.Result)
}

const extractItems = (response) => {
  const data = extractData(response)
  if (Array.isArray(data?.items)) return data.items
  if (Array.isArray(data?.Items)) return data.Items
  if (Array.isArray(data)) return data
  return []
}

export const usePRStore = defineStore('prStore', {
  state: () => ({
    prs: [],
    currentPR: null,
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
    modalPRs: [],
    modalPagination: {
      current_page: 1,
      last_page: 1,
      per_page: 10,
      total: 0,
    },
    filters: getDefaultFilters(),
    modalFilters: {
      TransactionType: null,
      RefId: null,
      RefNo: '',
      FromDate: '',
      ToDate: '',
      StatusId: null,
      ApprovalStatus: null,
      DepartmentId: null,
      SupplierId: null,
      WarehouseId: null,
      RequestedBy: null,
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

    async fetchPRs(page = 1) {
      this.loading = true
      try {
        const params = {
          PageNumber: page,
          PageSize: this.pagination.per_page,
          ...buildFilterParams(this.filters),
        }
        const res = await api.get('inv-purchase-requisitions', { params })
        const data = res.data?.data || {}
        this.prs = data.items || []
        this.pagination = {
          current_page: data.pageNumber || 1,
          last_page: data.totalPages || 1,
          per_page: data.pageSize || this.pagination.per_page || 10,
          total: data.totalCount || 0,
        }
      } catch (err) {
        console.error('Fetch PRs failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to fetch Purchase Requisitions'))
      } finally {
        this.loading = false
      }
    },

    goToPage(page) {
      if (page >= 1 && page <= this.pagination.last_page) {
        return this.fetchPRs(page)
      }
      return Promise.resolve()
    },

    resetFilters() {
      this.filters = getDefaultFilters()
    },

    async fetchPR(id) {
      this.loading = true
      try {
        const res = await api.get(`inv-purchase-requisitions/${id}`)
        const record = extractRecord(res)
        this.currentPR = record
        return record
      } catch (err) {
        console.error('Fetch PR failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to fetch PR details'))
        throw err
      } finally {
        this.loading = false
      }
    },

    async generatePRNo() {
        try {
            const res = await api.get('inv-purchase-requisitions/refno-generate')
            return findRefNo(res?.data) || findRefNo(extractData(res))
        } catch (err) {
            console.error('Failed to generate PR No:', err)
            return null
        }
    },

    async fetchItemLookup(query = '', filters = {}) {
        try {
            const res = await api.get('inv-purchase-requisitions/item-lookup', {
              params: buildFilterParams({
                SearchTerm: query,
                search: query,
                WarehouseId: filters.WarehouseId,
                RackId: filters.RackId,
              }),
            })
            return extractItems(res)
        } catch (err) {
            console.error('Item lookup failed:', err)
            return []
        }
    },

    async fetchItemStockLookup(itemId, warehouseId) {
        try {
            const res = await api.get('inv-purchase-requisitions/item-stock-lookup', { 
                params: { itemId, warehouseId } 
            })
            return res.data.data || 0
        } catch (err) {
            console.error('Stock lookup failed:', err)
            return 0
        }
    },

    async fetchItemMetadata(itemId, filters = {}) {
        try {
            const res = await api.get(`inv-purchase-requisitions/item-metadata/${itemId}`, {
              params: buildFilterParams({
                warehouseId: filters.warehouseId,
                rackId: filters.rackId,
              }),
            })
            return extractData(res)
        } catch (err) {
            console.error('Metadata fetch failed:', err)
            return null
        }
    },

    async savePR(payload) {
      this.submitting = true
      this.clearErrors()
      try {
        let res
        const recordId = payload.id || payload.Id
        if (recordId) {
          res = await api.patch(`inv-purchase-requisitions/${recordId}`, payload)
          toastr.success('PR updated successfully')
        } else {
          res = await api.post('inv-purchase-requisitions', payload)
          toastr.success('PR created successfully')
        }
        return res.data.data
      } catch (err) {
        this.errors = normalizeValidationErrors(getApiValidationErrors(err))
        this.error = getApiErrorMessage(err, 'Failed to save PR')
        throw err
      } finally {
        this.submitting = false
      }
    },

    async submitPR(id) {
        this.submitting = true
        try {
            await api.post(`inv-purchase-requisitions/submit/${id}`)
            toastr.success('PR submitted successfully')
            await this.fetchPRs(this.pagination.current_page)
        } catch (err) {
            toastr.error(getApiErrorMessage(err, 'Failed to submit PR'))
            throw err
        } finally {
            this.submitting = false
        }
    },

    async cancelPR(id) {
      try {
        await api.post(`inv-purchase-requisitions/${id}/cancel`)
        toastr.success('PR cancelled successfully')
        await this.fetchPRs(this.pagination.current_page)
      } catch (err) {
        toastr.error(getApiErrorMessage(err, 'Failed to cancel PR'))
        throw err
      }
    },

    async closePR(id, cancelReason) {
      this.submitting = true
      this.clearErrors()
      try {
        const reason = String(cancelReason || '').trim()
        if (!reason) {
          throw new Error('Close reason is required.')
        }

        await api.patch(`inv-purchase-requisitions/close/${id}`, { closeReason: reason, cancelReason: reason })
        toastr.success('Document closed successfully.')
        await this.fetchPR(id)
        await this.fetchPRs(this.pagination.current_page)
      } catch (err) {
        this.error = getApiErrorMessage(err, err?.message || 'Failed to close Purchase Requisition')
        throw err
      } finally {
        this.submitting = false
      }
    },

    async deletePR(id) {
        try {
            await api.delete(`inv-purchase-requisitions/${id}`)
            toastr.success('PR deleted successfully')
            await this.fetchPRs(this.pagination.current_page)
        } catch (err) {
            toastr.error(getApiErrorMessage(err, 'Failed to delete PR'))
            throw err
        }
    },

    async fetchApprovalPRs(page = 1) {
        this.loading = true
        try {
            const params = {
                PageNumber: page,
                PageSize: this.modalPagination.per_page,
                ...buildFilterParams(this.modalFilters),
            }
            // Remove any PageNumber/PageSize from filters to avoid conflicts if they were added dynamically
            delete params.PageNumber
            delete params.PageSize
            params.PageNumber = page
            params.PageSize = this.modalPagination.per_page

            const res = await api.get('prc-purchase-orders/approved-pr', { params })
            const data = res.data?.data || {}
            console.log('Fetched approval PRs:', data)
            this.modalPRs = data.items || []
            this.modalPagination = {
                current_page: data.pageNumber || 1,
                last_page: data.totalPages || 1,
                per_page: data.pageSize || this.modalPagination.per_page || 10,
                total: data.totalCount || 0,
            }
            return this.modalPRs
        } catch (err) {
            console.error('Fetch approval PRs failed:', err)
            toastr.error('Failed to fetch Approval Purchase Requisitions')
            return []
        } finally {
            this.loading = false
        }
    },

    async fetchApprovalPRItems(ids) {
        try {
            const prIds = Array.isArray(ids) ? ids.join(',') : ids
            const res = await api.get('prc-purchase-orders/approval-pr-items', {
                params: { PrIds: prIds }
            })
            const data = res.data?.data || res.data?.Data || res.data || {}
            return data.items || data.Items || data || []
        } catch (err) {
            console.error('Fetch approval items failed:', err)
            return []
        }
    },

    async downloadPRPdf(id) {
      try {
        const response = await api.get(`inv-purchase-requisitions/${id}/print`, {
          responseType: 'blob',
        })
        return response.data
      } catch (err) {
        console.error('Download PR PDF failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to download PR PDF'))
        throw err
      }
    },

    async downloadPRListPdf() {
      try {
        const params = buildFilterParams(this.filters)
        const res = await api.get(`inv-purchase-requisitions/export-all/pdf`, { params, responseType: 'blob' })
        return res.data
      } catch (err) {
        console.error('Download PR List PDF failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to download Purchase Requisition List PDF'))
        throw err
      }
    }
  }
})
