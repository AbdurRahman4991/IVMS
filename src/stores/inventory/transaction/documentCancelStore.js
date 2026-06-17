import { defineStore } from 'pinia'
import commonCancelService from '@/services/commonCancelService'
import toastr from 'toastr'
import { getApiErrorMessage } from '@/utils/errorHandler'

const defaultFilters = () => ({
  ModuleType: 'PR',
  FromDate: '',
  ToDate: '',
  Status: null,
  IsApproved: null,
  IsCancelled: false,
  SearchText: '',
  DepartmentId: null,
  SupplierId: null,
  CompanyId: null,
  IsActive: true,
  PageNumber: 1,
  PageSize: 10,
  SearchTerm: '',
  SortColumn: '',
  SortDirection: ''
})

const cleanParams = (params = {}) => {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
  )
}

const normalizeSearchParams = (filters = {}) => {
  const moduleType = filters.ModuleType || 'PR'
  const params = {
    ModuleType: moduleType,
    FromDate: filters.FromDate,
    ToDate: filters.ToDate,
    Status: filters.Status,
    IsApproved: filters.IsApproved,
    IsCancelled: filters.IsCancelled,
    IsCanceled: filters.IsCancelled,
    CancelStatus: filters.IsCancelled,
    SearchText: typeof filters.SearchText === 'string' ? filters.SearchText.trim() : filters.SearchText,
    PageNumber: filters.PageNumber,
    PageSize: filters.PageSize,
    SortColumn: filters.SortColumn,
    SortDirection: filters.SortDirection
  }

  if (['PR', 'SR', 'IS'].includes(moduleType)) {
    params.DepartmentId = filters.DepartmentId
  }

  if (['PO', 'MR', 'MRR', 'QC'].includes(moduleType)) {
    params.SupplierId = filters.SupplierId
  }

  return cleanParams(params)
}

const unwrapData = (res) => res?.data?.data ?? res?.data ?? res

const firstValue = (source = {}, keys = [], fallback = null) => {
  for (const key of keys) {
    const value = source?.[key]
    if (value !== undefined && value !== null && value !== '') return value
  }
  return fallback
}

const isTruthyFlag = (value) => {
  if (value === true || value === 1) return true
  const normalized = String(value ?? '').trim().toLowerCase()
  return ['1', 'true', 'yes', 'y', 'cancelled', 'canceled'].includes(normalized)
}

const isCancelledRecord = (row = {}) => {
  const cancelValue = firstValue(row, [
    'isCancelled',
    'IsCancelled',
    'is_cancelled',
    'isCanceled',
    'IsCanceled',
    'is_canceled',
    'isCancel',
    'IsCancel',
    'cancelled',
    'Cancelled',
    'canceled',
    'Canceled',
    'cancel',
    'Cancel'
  ], 0)
  const statusValue = firstValue(row, [
    'statusTitle',
    'StatusTitle',
    'approvalStatusTitle',
    'ApprovalStatusTitle',
    'documentStatusTitle',
    'DocumentStatusTitle',
    'status',
    'Status'
  ], '')

  return isTruthyFlag(cancelValue) || isTruthyFlag(statusValue) || statusValue === 3 || statusValue === '3'
}

const isClosedRecord = (row = {}) => {
  const closedValue = firstValue(row, ['isClosed', 'IsClosed', 'is_closed', 'closed', 'Closed'], 0)
  const statusValue = firstValue(row, ['statusTitle', 'StatusTitle', 'status', 'Status'], '')
  const normalized = String(statusValue ?? '').trim().toLowerCase()
  return isTruthyFlag(closedValue) || normalized === 'closed' || statusValue === 2 || statusValue === '2'
}

const getDisplayStatus = (row = {}) => {
  if (isCancelledRecord(row)) return 'Canceled'
  if (isClosedRecord(row)) return 'Closed'
  return firstValue(row, [
    'statusTitle',
    'StatusTitle',
    'approvalStatusTitle',
    'ApprovalStatusTitle',
    'documentStatusTitle',
    'DocumentStatusTitle',
    'statusName',
    'StatusName',
    'status',
    'Status'
  ], 'Active')
}

const normalizeDocument = (row = {}) => ({
  ...row,
  id: readId(row),
  refNo: firstValue(row, ['refNo', 'RefNo', 'referenceNo', 'ReferenceNo', 'documentNo', 'DocumentNo'], ''),
  date: firstValue(row, ['date', 'Date', 'documentDate', 'DocumentDate', 'transactionDate', 'TransactionDate'], null),
  deptOrSupplierName: firstValue(row, ['deptOrSupplierName', 'DeptOrSupplierName', 'departmentName', 'DepartmentName', 'supplierName', 'SupplierName'], ''),
  isCancelled: isCancelledRecord(row),
  isCanceled: isCancelledRecord(row),
  isClosed: isClosedRecord(row),
  isApproved: isTruthyFlag(firstValue(row, ['isApproved', 'IsApproved', 'is_approved', 'approved', 'Approved'], row.isApproved)),
  canCancelDocument: !isCancelledRecord(row) && firstValue(row, ['canCancelDocument', 'CanCancelDocument', 'canCancel', 'CanCancel'], true) !== false,
  statusTitle: getDisplayStatus(row),
  openQuantity: firstValue(row, ['openQuantity', 'OpenQuantity', 'openQty', 'OpenQty', 'remainingQty', 'RemainingQty'], 0),
  totalItemCount: firstValue(row, ['totalItemCount', 'TotalItemCount', 'itemCount', 'ItemCount'], 0),
  totalAmount: firstValue(row, ['totalAmount', 'TotalAmount', 'amount', 'Amount'], 0),
  blockedReason: firstValue(row, ['blockedReason', 'BlockedReason', 'blockReason', 'BlockReason'], '')
})

const normalizeItem = (row = {}) => ({
  ...row,
  id: firstValue(row, ['id', 'Id', 'detailId', 'DetailId'], null),
  itemCode: firstValue(row, ['itemCode', 'ItemCode', 'code', 'Code'], ''),
  itemName: firstValue(row, ['itemName', 'ItemName', 'name', 'Name'], ''),
  originalQty: firstValue(row, ['originalQty', 'OriginalQty', 'qty', 'Qty', 'quantity', 'Quantity'], 0),
  availableQty: firstValue(row, ['availableQty', 'AvailableQty', 'openQty', 'OpenQty', 'remainingQty', 'RemainingQty'], 0),
  cancelledQty: firstValue(row, ['cancelledQty', 'CancelledQty', 'canceledQty', 'CanceledQty', 'cancelQty', 'CancelQty'], 0),
  rate: firstValue(row, ['rate', 'Rate'], 0),
  amount: firstValue(row, ['amount', 'Amount'], 0),
  isCancelled: isCancelledRecord(row),
  statusTitle: getDisplayStatus(row)
})

const unwrapApiResult = (res, fallbackMessage) => {
  const root = res?.data ?? res ?? {}
  const data = root.data ?? root.Data
  const success = root.success ?? root.Success
  const message = root.message ?? root.Message ?? fallbackMessage

  return {
    success: success === undefined ? data === true || root === true : Boolean(success),
    data,
    message
  }
}

const readId = (item = {}) => item?.id ?? item?.Id ?? item?.masterId ?? item?.MasterId ?? item?.prId ?? item?.PrId

export const useDocumentCancelStore = defineStore('documentCancelStore', {
  state: () => ({
    documents: [],
    selectedDoc: null,
    selectedDocItems: [],
    selectedDocDependencies: [],
    cancelHistory: [],
    loading: false,
    detailsLoading: false,
    itemsLoading: false,
    historyLoading: false,
    submitting: false,
    filters: defaultFilters(),
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 10,
      total: 0,
      hasPreviousPage: false,
      hasNextPage: false
    },
  }),

  actions: {
    async fetchDocuments(page = 1) {
      this.loading = true
      this.filters.PageNumber = page
      this.filters.PageSize = this.pagination.per_page

      try {
        const res = await commonCancelService.searchDocuments(normalizeSearchParams(this.filters))
        const data = unwrapData(res)
        const items = data.items || data.Items || (Array.isArray(data) ? data : [])
        this.documents = items.map(normalizeDocument)
        this.pagination = {
          current_page: data.pageNumber || 1,
          last_page: data.totalPages || 1,
          per_page: data.pageSize || 10,
          total: data.totalCount || 0,
          hasPreviousPage: data.hasPreviousPage || false,
          hasNextPage: data.hasNextPage || false
        }
      } catch (err) {
        console.error('Search documents failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to search documents'))
        this.documents = []
      } finally {
        this.loading = false
      }
    },

    async fetchDetails(id) {
      this.detailsLoading = true
      try {
        const masterId = readId({ id })
        const module = this.filters.ModuleType || 'PR'
        const listDoc = this.documents.find((doc) => String(readId(doc)) === String(masterId))
        const res = await commonCancelService.getDocumentDetails(module, masterId)
        const details = unwrapData(res)
        this.selectedDoc = normalizeDocument({
          ...(listDoc || {}),
          ...(details || {}),
          deptOrSupplierName: details?.deptOrSupplierName
            || details?.DeptOrSupplierName
            || listDoc?.deptOrSupplierName
            || listDoc?.DeptOrSupplierName
            || ''
        })
        return this.selectedDoc
      } catch (err) {
        console.error('Fetch details failed:', err)
        toastr.error(getApiErrorMessage(err, 'Failed to load details'))
        this.selectedDoc = null
        return null
      } finally {
        this.detailsLoading = false
      }
    },

    async fetchItems(id) {
      this.itemsLoading = true
      try {
        const module = this.filters.ModuleType || 'PR'
        const res = await commonCancelService.getDocumentItems(module, id)
        const data = unwrapData(res)
        const items = data.items || data.Items || (Array.isArray(data) ? data : [])
        this.selectedDocItems = items.map(normalizeItem)
        return this.selectedDocItems
      } catch (err) {
        console.error('Fetch items failed:', err)
        this.selectedDocItems = []
        return []
      } finally {
        this.itemsLoading = false
      }
    },

    async fetchDependencies(id) {
      try {
        const module = this.filters.ModuleType || 'PR'
        const res = await commonCancelService.getDependencies(module, id)
        const data = unwrapData(res)
        this.selectedDocDependencies = data.items || data.Items || (Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Fetch dependencies failed:', err)
        this.selectedDocDependencies = []
      }
    },

    async fetchHistory(id) {
      this.historyLoading = true
      try {
        const module = this.filters.ModuleType || 'PR'
        const res = await commonCancelService.getCancelHistory(module, id)
        const data = unwrapData(res)
        this.cancelHistory = data.items || data.Items || (Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Fetch cancel history failed:', err)
        this.cancelHistory = []
      } finally {
        this.historyLoading = false
      }
    },

    async validateCancel(payload) {
      try {
        const res = await commonCancelService.validateCancel(payload)
        const root = res?.data ?? res ?? {}
        const data = unwrapData(res)
        const success = root.success ?? root.Success ?? data?.success ?? data?.Success
        if (success !== undefined) return Boolean(success)
        if (data === true) return true
        if (data === false) return false
        return typeof data === 'object' && data !== null && !data.errors && !data.Errors
      } catch (err) {
        toastr.error(getApiErrorMessage(err, 'Validation failed'))
        return false
      }
    },

    async cancelDocument(payload) {
      this.submitting = true
      try {
        // Step 1: Validate
        const valid = await this.validateCancel({
            moduleType: payload.moduleType,
            id: payload.id,
            cancelType: 'DOCUMENT',
            itemIds: []
        })

        if (!valid) return false

        // Step 2: Cancel
        const res = await commonCancelService.cancelDocument(payload)
        const result = unwrapApiResult(res, 'Document cancelled successfully')
        if (!result.success) {
          toastr.error(result.message || 'Document cancel failed')
          return false
        }

        toastr.success(result.message || 'Document cancelled successfully')
        await this.fetchDocuments(this.pagination.current_page)
        return true
      } catch (err) {
        toastr.error(getApiErrorMessage(err, 'Document cancel failed'))
        return false
      } finally {
        this.submitting = false
      }
    },


    resetFilters() {
      this.filters = defaultFilters()
      this.pagination.current_page = 1
    },
  },
})
