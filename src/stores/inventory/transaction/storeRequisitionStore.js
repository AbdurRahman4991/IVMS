import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'
import { getApiErrorMessage, getApiValidationErrors } from '@/utils/errorHandler'

const getDefaultFilters = () => ({
  FromDate: '',
  ToDate: '',
  SrNo: '',
  Status: null,
  ApprovalStatus: null,
  DepartmentId: null,
  CostCenterId: null,
  RequisitorId: null,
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
  const data = extractData(response)
  if (Array.isArray(data?.items)) return data.items
  if (Array.isArray(data?.Items)) return data.Items
  if (Array.isArray(data?.departments)) return data.departments
  if (Array.isArray(data?.Departments)) return data.Departments
  if (Array.isArray(data?.costCenters)) return data.costCenters
  if (Array.isArray(data?.CostCenters)) return data.CostCenters
  if (Array.isArray(data?.requisitors)) return data.requisitors
  if (Array.isArray(data?.Requisitors)) return data.Requisitors
  if (Array.isArray(data)) return data
  return []
}

const extractRecord = (response) => {
  const data = extractData(response)
  const details = data?.details
    || data?.Details
    || data?.items
    || data?.Items
    || data?.storeRequisitionDetails
    || data?.StoreRequisitionDetails
    || data?.invStoreRequisitionDetails
    || data?.InvStoreRequisitionDetails
    || []

  if (data?.storeRequisition || data?.StoreRequisition || data?.header || data?.Header || data?.master || data?.Master) {
    const header = data.storeRequisition || data.StoreRequisition || data.header || data.Header || data.master || data.Master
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
  const val = payload.refNo ?? payload.RefNo ?? payload.srNo ?? payload.SrNo ?? payload.refno
  if (val) return val
  return findRefNo(payload.data) || findRefNo(payload.Data) || findRefNo(payload.result) || findRefNo(payload.Result)
}

const withStoreRequisitionDefaults = (payload = {}) => ({
  ...payload,
  isApproved: payload.isApproved ?? payload.IsApproved ?? 0,
  isRejected: payload.isRejected ?? payload.IsRejected ?? false,
  details: Array.isArray(payload.details)
    ? payload.details.map(detail => ({
        ...detail,
        isApproved: detail.isApproved ?? detail.IsApproved ?? false,
        isRejected: detail.isRejected ?? detail.IsRejected ?? false,
      }))
    : payload.details,
})

export const useStoreRequisitionStore = defineStore('storeRequisitionStore', {
  state: () => ({
    storeRequisitions: [],
    filterDepartments: [],
    filterCostCenters: [],
    filterRequisitors: [],
    currentSR: null,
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

    async fetchStoreRequisitions(page = 1) {
      this.loading = true
      try {
        const params = {
          PageNumber: page,
          PageSize: this.pagination.per_page,
          ...buildFilterParams(this.filters),
        }
        const res = await api.get('inv-store-requisitions', { params })
        const data = res.data?.data || {}
        this.storeRequisitions = data.items || []
        this.pagination = {
          current_page: data.pageNumber || 1,
          last_page: data.totalPages || 1,
          per_page: data.pageSize || this.pagination.per_page || 10,
          total: data.totalCount || 0,
        }
      } catch (err) {
        console.error('Fetch SRs failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to fetch Store Requisitions'))
      } finally {
        this.loading = false
      }
    },

    async fetchSRFilterDepartments(searchTerm = '') {
      const params = searchTerm ? { SearchTerm: searchTerm, search: searchTerm } : {}
      const res = await api.get('inv-store-requisitions/filter-departments', { params })
      this.filterDepartments = extractItems(res)
      return this.filterDepartments
    },

    async fetchSRFilterCostCenters() {
      const res = await api.get('inv-store-requisitions/filter-cost-centers')
      this.filterCostCenters = extractItems(res)
      return this.filterCostCenters
    },

    async fetchSRFilterRequisitors(searchTerm = '') {
      const params = searchTerm ? { SearchTerm: searchTerm, search: searchTerm } : {}
      const res = await api.get('inv-store-requisitions/filter-requisitors', { params })
      this.filterRequisitors = extractItems(res)
      return this.filterRequisitors
    },

    async fetchSRFilterLookups() {
      try {
        const [departments, costCenters, requisitors] = await Promise.all([
          api.get('inv-store-requisitions/filter-departments'),
          api.get('inv-store-requisitions/filter-cost-centers'),
          api.get('inv-store-requisitions/filter-requisitors'),
        ])

        this.filterDepartments = extractItems(departments)
        this.filterCostCenters = extractItems(costCenters)
        this.filterRequisitors = extractItems(requisitors)
      } catch (err) {
        console.error('Fetch SR filter lookups failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to fetch Store Requisition filter lists'))
      }
    },

    async fetchStoreRequisition(id) {
      this.loading = true
      try {
        const res = await api.get(`inv-store-requisitions/${id}`)
        const record = extractRecord(res)
        this.currentSR = record
        return record
      } catch (err) {
        console.error('Fetch SR failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to load Store Requisition details'))
        throw err
      } finally {
        this.loading = false
      }
    },

    async generateSrNo() {
        try {
            const res = await api.get('inv-store-requisitions/refno-generate')
            return findRefNo(res?.data) || findRefNo(extractData(res))
        } catch (err) {
            console.error('Failed to generate SR No:', err)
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

    async fetchItemMetadata(itemId, filters = {}) {
      try {
        const res = await api.get(`inv-purchase-requisitions/item-metadata/${itemId}`, {
          params: buildFilterParams({
            warehouseId: filters.warehouseId,
            companyId: filters.companyId,
            rackId: filters.rackId,
          }),
        })
        return extractData(res)
      } catch (err) {
        console.error('Metadata fetch failed:', err)
        return null
      }
    },

    async saveStoreRequisition(payload) {
      this.submitting = true
      this.clearErrors()
      try {
        const requestPayload = withStoreRequisitionDefaults(payload)
        let res
        if (requestPayload.id) {
          res = await api.patch(`inv-store-requisitions/${requestPayload.id}`, requestPayload)
          toastr.success('Store Requisition updated successfully')
        } else {
          res = await api.post('inv-store-requisitions', requestPayload)
          toastr.success('Store Requisition created successfully')
        }
        return extractData(res)
      } catch (err) {
        this.errors = normalizeValidationErrors(getApiValidationErrors(err))
        this.error = getApiErrorMessage(err, 'Failed to save Store Requisition')
        throw err
      } finally {
        this.submitting = false
      }
    },

    async deleteStoreRequisition(id) {
      try {
        await api.delete(`inv-store-requisitions/${id}`)
        toastr.success('Store Requisition deleted successfully')
        await this.fetchStoreRequisitions(this.pagination.current_page)
      } catch (err) {
        toastr.error(getApiErrorMessage(err, 'Failed to delete Store Requisition'))
        throw err
      }
    },

    async closeStoreRequisition(id, closeReason) {
      this.submitting = true
      this.clearErrors()
      try {
        const reason = String(closeReason || '').trim()
        if (!reason) {
          throw new Error('Close reason is required.')
        }

        await api.patch(`inv-store-requisitions/close/${id}`, { closeReason: reason, cancelReason: reason })
        toastr.success('Document closed successfully.')
        await this.fetchStoreRequisition(id)
        await this.fetchStoreRequisitions(this.pagination.current_page)
      } catch (err) {
        this.error = getApiErrorMessage(err, err?.message || 'Failed to close Store Requisition')
        throw err
      } finally {
        this.submitting = false
      }
    },

    resetFilters() {
      this.filters = getDefaultFilters()
    },

    async downloadSRPdf(id) {
      try {
        const res = await api.get(`inv-store-requisitions/${id}/print`, { responseType: 'blob' })
        return res.data
      } catch (err) {
        console.error('Download SR PDF failed:', err)
        toastr.error('Failed to download Store Requisition PDF')
        throw err
      }
    },

    async downloadSRListPdf() {
      try {
        const params = buildFilterParams(this.filters)
        const res = await api.get(`inv-store-requisitions/export-all/pdf`, { params, responseType: 'blob' })
        return res.data
      } catch (err) {
        console.error('Download SR List PDF failed:', err)
        toastr.error('Failed to download Store Requisitions List PDF')
        throw err
      }
    }
  }
})
