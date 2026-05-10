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

const unwrapData = (res) => res?.data?.data ?? res?.data ?? res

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
        const res = await commonCancelService.searchDocuments(cleanParams(this.filters))
        const data = unwrapData(res)
        this.documents = data.items || []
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
        const module = this.filters.ModuleType || 'PR'
        const res = await commonCancelService.getDocumentDetails(module, id)
        this.selectedDoc = unwrapData(res)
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
        this.selectedDocItems = unwrapData(res)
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
        this.selectedDocDependencies = unwrapData(res)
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
        this.cancelHistory = unwrapData(res)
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
        const data = unwrapData(res)
        // If data is boolean true or object with success property
        return data === true || data?.success === true || (typeof data === 'object' && data !== null && !data.errors)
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

    async cancelItems(payload) {
      this.submitting = true
      try {
        // Step 1: Validate
        const valid = await this.validateCancel({
            moduleType: payload.moduleType,
            id: payload.masterId,
            cancelType: 'ITEM',
            itemIds: payload.items.map(x => x.detailId)
        })

        if (!valid) return false

        // Step 2: Cancel
        const res = await commonCancelService.cancelItems(payload)
        const result = unwrapApiResult(res, 'Item cancellation saved successfully')
        if (!result.success) {
          toastr.error(result.message || 'Item cancel failed')
          return false
        }

        toastr.success(result.message || 'Item cancellation saved successfully')
        await this.fetchDocuments(this.pagination.current_page)
        return true
      } catch (err) {
        toastr.error(getApiErrorMessage(err, 'Item cancel failed'))
        return false
      } finally {
        this.submitting = false
      }
    },

    resetFilters() {
      this.filters = defaultFilters()
    },
  },
})
