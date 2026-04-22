import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'

const defaultFilters = () => ({
  Type: 'PR',
  RefNo: '',
  FromDate: '',
  ToDate: '',
  StatusId: null,
  CancelStatus: '',
  SearchTerm: '',
  DepartmentId: null,
  SupplierId: null,
  WarehouseId: null,
  MRRId: null,
  PageNumber: 1,
  PageSize: 10,
})

const cleanParams = (params = {}) => {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
  )
}

const extractData = (response) => response?.data?.data || response?.data?.Data || response?.data || {}

const extractItems = (response) => {
  const data = extractData(response)
  if (Array.isArray(data?.items)) return data.items
  if (Array.isArray(data?.Items)) return data.Items
  if (Array.isArray(data)) return data
  return []
}

const extractPagination = (response, fallbackPageSize = 10) => {
  const root = response?.data || {}
  const data = extractData(response)

  return {
    current_page: data.pageNumber || data.PageNumber || root.pageNumber || root.PageNumber || 1,
    last_page: data.totalPages || data.TotalPages || root.totalPages || root.TotalPages || 1,
    per_page: data.pageSize || data.PageSize || root.pageSize || root.PageSize || fallbackPageSize,
    total: data.totalCount || data.TotalCount || root.totalCount || root.TotalCount || extractItems(response).length || 0,
  }
}

export const useDocumentCancelStore = defineStore('documentCancelStore', {
  state: () => ({
    documents: [],
    selectedDoc: null,
    cancelHistory: [],
    loading: false,
    detailsLoading: false,
    submitting: false,
    dependencyMessage: '',
    filters: defaultFilters(),
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 10,
      total: 0,
    },
  }),

  actions: {
    async fetchDocuments(page = 1) {
      this.loading = true
      this.filters.PageNumber = page

      try {
        const res = await api.get('common-cancel/pending', { params: cleanParams(this.filters) })
        this.documents = extractItems(res)
        this.pagination = extractPagination(res, this.filters.PageSize)
      } catch (err) {
        console.error('Fetch cancellable documents failed:', err)
        toastr.error(err.response?.data?.message || 'Failed to load cancellable documents')
        this.documents = []
      } finally {
        this.loading = false
      }
    },

    async fetchDetails(id) {
      this.detailsLoading = true
      this.dependencyMessage = ''

      try {
        const type = this.filters.Type || 'PR'
        const res = await api.get(`common-cancel/details/${type}/${id}`)
        this.selectedDoc = extractData(res)
        await this.fetchHistory(id)
        return this.selectedDoc
      } catch (err) {
        console.error('Fetch cancel document details failed:', err)
        toastr.error(err.response?.data?.message || 'Failed to load document details')
        this.selectedDoc = null
        return null
      } finally {
        this.detailsLoading = false
      }
    },

    async fetchHistory(id) {
      try {
        const type = this.filters.Type || 'PR'
        const res = await api.get(`common-cancel/history/${type}/${id}`)
        this.cancelHistory = extractItems(res)
      } catch (err) {
        console.error('Fetch cancel history failed:', err)
        this.cancelHistory = []
      }
    },

    async checkDependency(payload) {
      this.dependencyMessage = ''

      try {
        const res = await api.post('common-cancel/dependency-check', payload)
        const data = extractData(res)
        if (data.canCancel === false || data.CanCancel === false) {
          this.dependencyMessage = data.message || data.Message || 'Dependent transaction exists. Cancel or rollback dependent transaction first.'
          return false
        }
        return true
      } catch (err) {
        this.dependencyMessage = err.response?.data?.message || 'Dependency check failed. Please try again.'
        return false
      }
    },

    async cancelDocument(payload) {
      this.submitting = true

      try {
        const canCancel = await this.checkDependency({
          type: payload.type,
          documentId: payload.documentId,
          actionType: 'DocumentCancel',
        })

        if (!canCancel) {
          toastr.error(this.dependencyMessage)
          return false
        }

        await api.post('common-cancel/document-cancel', payload)
        toastr.success('Document cancelled successfully')
        await this.fetchDocuments(this.pagination.current_page)
        this.selectedDoc = null
        return true
      } catch (err) {
        toastr.error(err.response?.data?.message || 'Document cancel failed')
        throw err
      } finally {
        this.submitting = false
      }
    },

    async cancelItems(payload) {
      this.submitting = true

      try {
        const canCancel = await this.checkDependency({
          type: payload.type,
          documentId: payload.documentId,
          actionType: 'ItemCancel',
          items: payload.items,
        })

        if (!canCancel) {
          toastr.error(this.dependencyMessage)
          return false
        }

        await api.post('common-cancel/item-cancel', payload)
        toastr.success('Item cancellation saved successfully')
        await this.fetchDetails(payload.documentId)
        await this.fetchDocuments(this.pagination.current_page)
        return true
      } catch (err) {
        toastr.error(err.response?.data?.message || 'Item cancel failed')
        throw err
      } finally {
        this.submitting = false
      }
    },

    resetFilters() {
      Object.assign(this.filters, defaultFilters())
    },
  },
})
