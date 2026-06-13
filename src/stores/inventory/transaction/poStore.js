import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'
import { getApiErrorMessage, getApiValidationErrors } from '@/utils/errorHandler'

const getDefaultFilters = () => ({
  FromDate: '',
  ToDate: '',
  PoNo: '',
  Status: null,
  SupplierId: null,
  PaymentMode: null,
  ApprovalStatus: null,
  IsCancelled: null,
  SearchTerm: '',
  SortColumn: '',
  SortDirection: '',
})

const buildFilterParams = (filters = {}) => {
  const params = {}

  Object.entries(filters).forEach(([key, value]) => {
    const isEmptyString = typeof value === 'string' && value.trim() === ''
    const isNullish = value === null || value === undefined

    if (!isEmptyString && !isNullish) {
      params[key] = value
    }
  })

  if (params.SortDirection) {
    params.SortDirection = String(params.SortDirection).toLowerCase()
  }

  return params
}

const isCancelledValue = (value) => {
  const normalized = String(value ?? '').trim().toLowerCase()
  return value === true || value === 1 || ['1', 'true', 'yes', 'y', 'cancelled', 'canceled'].includes(normalized)
}

const isCancelledRecord = (row = {}) => {
  const cancelValue = row.isCancelled ?? row.IsCancelled ?? row.is_cancelled ?? row.isCancel ?? row.IsCancel ?? row.cancelled ?? row.Cancelled ?? row.cancel ?? row.Cancel
  const statusValue = row.statusTitle ?? row.StatusTitle ?? row.poStatusTitle ?? row.PoStatusTitle ?? row.status ?? row.Status ?? row.poStatus ?? row.PoStatus
  return isCancelledValue(cancelValue) || isCancelledValue(statusValue) || statusValue === 3 || statusValue === '3'
}

const normalizeValidationErrors = (backendErrors) => {
  if (!backendErrors || typeof backendErrors !== 'object') return {}

  return Object.entries(backendErrors).reduce((acc, [key, value]) => {
    const camelKey = String(key)
      .replace(/\[(\d+)\]/g, '.$1')
      .split('.')
      .filter((part, index) => !(index === 0 && part.toLowerCase() === 'createdto'))
      .map((part) => part ? part.charAt(0).toLowerCase() + part.slice(1) : part)
      .join('.')

    acc[camelKey] = Array.isArray(value) ? value : [value]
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
    || data?.purchaseOrderDetails
    || data?.PurchaseOrderDetails
    || data?.prcPurchaseOrderDetails
    || data?.PrcPurchaseOrderDetails
    || []

  if (data?.purchaseOrder || data?.PurchaseOrder || data?.header || data?.Header || data?.master || data?.Master) {
    const header = data.purchaseOrder || data.PurchaseOrder || data.header || data.Header || data.master || data.Master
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
  if (typeof payload !== 'object') return null

  return payload.refNo
    ?? payload.RefNo
    ?? payload.refno
    ?? payload.RefNO
    ?? payload.poNo
    ?? payload.PoNo
    ?? payload.PONo
    ?? payload.po_no
    ?? payload.referenceNo
    ?? payload.ReferenceNo
}

export const usePOStore = defineStore('poStore', {
  state: () => ({
    pos: [],
    currentPO: null,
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
    modalPOs: [],
    modalPagination: {
      current_page: 1,
      last_page: 1,
      per_page: 10,
      total: 0,
    },
    filters: getDefaultFilters(),
    modalFilters: {
      TransNo: '',
      FromDate: '',
      ToDate: '',
      TransType: null,
      DepartmentId: null,
      OriginatorId: null,
    },
  }),

  actions: {
    clearErrors() {
      this.errors = {}
      this.error = null
    },

    async fetchPOs(page = 1) {
      this.loading = true
      try {
        const params = {
          PageNumber: page,
          PageSize: this.pagination.per_page,
          ...buildFilterParams(this.filters),
        }
        const res = await api.get('prc-purchase-orders', { params })
        const data = extractData(res)
        const items = data.items || []
        this.pos = this.filters.IsCancelled === null || this.filters.IsCancelled === undefined
          ? items
          : items.filter((item) => isCancelledRecord(item) === this.filters.IsCancelled)
        this.pagination = {
          current_page: data.pageNumber || 1,
          last_page: data.totalPages || 1,
          per_page: data.pageSize || this.pagination.per_page || 10,
          total: data.totalCount || 0,
        }
      } catch (err) {
        console.error('Fetch POs failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to fetch Purchase Orders'))
      } finally {
        this.loading = false
      }
    },

    async generatePoNo() {
      try {
        const res = await api.get('prc-purchase-orders/refno-generate')
        return findRefNo(res?.data) || findRefNo(extractData(res))
      } catch (err) {
        console.error('Failed to generate PO No:', err)
        return null
      }
    },

    async fetchPO(id) {
      this.loading = true
      try {
        const res = await api.get(`prc-purchase-orders/${id}`)
        const record = extractRecord(res)
        this.currentPO = record
        return record
      } catch (err) {
        console.error('Fetch PO failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to fetch PO details'))
        throw err
      } finally {
        this.loading = false
      }
    },

    async savePO(payload, id = null) {
      this.submitting = true
      this.clearErrors()
      try {
      
        let res
        if (id) {
          res = await api.patch(`prc-purchase-orders/${id}`, payload)
          toastr.success('PO updated successfully')
        } else {
          payload.TransNo = await this.generatePoNo()
          console.log('Generated PO Noedfefefeffrfer:', payload)
          res = await api.post('prc-purchase-orders', payload)
          toastr.success('PO created successfully')
        }
        return extractData(res)
      } catch (err) {
        this.errors = normalizeValidationErrors(getApiValidationErrors(err))
        this.error = getApiErrorMessage(err, 'Failed to save PO')
        throw err
      } finally {
        this.submitting = false
      }
    },

    async deletePO(id) {
      try {
        await api.delete(`prc-purchase-orders/${id}`)
        toastr.success('PO deleted successfully')
        await this.fetchPOs(this.pagination.current_page)
      } catch (err) {
        toastr.error(getApiErrorMessage(err, 'Failed to delete PO'))
        throw err
      }
    },

    async closePO(id, closeReason) {
      this.submitting = true
      this.clearErrors()
      try {
        const reason = String(closeReason || '').trim()
        if (!reason) {
          throw new Error('Close reason is required.')
        }

        await api.patch(`prc-purchase-orders/close/${id}`, { closeReason: reason, cancelReason: reason })
        toastr.success('Document closed successfully.')
        await this.fetchPO(id)
        await this.fetchPOs(this.pagination.current_page)
      } catch (err) {
        this.error = getApiErrorMessage(err, err?.message || 'Failed to close Purchase Order')
        throw err
      } finally {
        this.submitting = false
      }
    },

    resetFilters() {
      this.filters = getDefaultFilters()
    },

    async fetchApprovalPOs(page = 1) {
      this.loading = true
      try {
        const allowedFilters = ['FromDate', 'ToDate', 'TransNo', 'SearchTerm', 'TransType', 'DepartmentId', 'OriginatorId', 'SupplierId']
        const filters = Object.fromEntries(
          allowedFilters.map(key => [key, this.modalFilters?.[key]])
        )
        const params = {
          ...buildFilterParams(filters),
          PageNumber: page,
          PageSize: this.modalPagination.per_page,
        }

        const res = await api.get('inv-mrrs/approved-po', { params })
        const data = extractData(res)
        this.modalPOs = data.items || data.Items || []
        this.modalPagination = {
          current_page: data.pageNumber || page,
          last_page: data.totalPages || Math.ceil((data.totalCount || 0) / (data.pageSize || this.modalPagination.per_page || 10)) || 1,
          per_page: data.pageSize || this.modalPagination.per_page || 10,
          total: data.totalCount || 0,
        }
        return this.modalPOs
      } catch (err) {
        console.error('Fetch approval POs failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to fetch approved purchase orders'))
        this.modalPOs = []
        this.modalPagination = {
          ...this.modalPagination,
          current_page: page,
          total: 0,
        }
        return []
      } finally {
        this.loading = false
      }
    },

    async fetchApprovalPOItems(ids) {
      try {
        const poIds = Array.isArray(ids) ? ids.filter(Boolean).join(',') : ids
        const res = await api.get('inv-mrrs/approved-po-items', {
          params: { PoIds: poIds }
        })
        const data = extractData(res)
        return data?.details
          || data?.Details
          || data?.items
          || data?.Items
          || (Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Fetch approval PO items failed:', err)
        return []
      }
    },

    async downloadPOPdf(id) {
      try {
        const response = await api.get(`prc-purchase-orders/${id}/print`, {
          responseType: 'blob',
        })
        return response.data
      } catch (err) {
        console.error('Download PO PDF failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to download Purchase Order PDF'))
        throw err
      }
    },

    async downloadPOListPdf() {
      try {
        const params = buildFilterParams(this.filters)
        const response = await api.get('prc-purchase-orders/export-all/pdf', {
          params,
          responseType: 'blob',
        })
        return response.data
      } catch (err) {
        console.error('Download PO List PDF failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to download Purchase Orders PDF'))
        throw err
      }
    }
  }
})
