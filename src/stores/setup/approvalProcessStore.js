import { defineStore } from 'pinia'
import approvalProcessService from '@/services/approvalProcessService'
import toastr from 'toastr'

const defaultFilters = () => ({
  SearchTerm: '',
  PageNumber: 1,
  PageSize: 10,
  SortColumn: 'Id',
  SortDirection: 'DESC'
})

const unwrapData = (res) => res?.data?.data ?? res?.data ?? res
const firstValue = (source = {}, keys = [], fallback = null) => {
  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null && source[key] !== '') return source[key]
  }
  return fallback
}
const normalizeApprovalProcess = (item = {}) => {
  const status = firstValue(item, ['status', 'Status'], 'Draft')
  const isRunning = firstValue(item, ['isRunning', 'IsRunning'], String(status).toLowerCase() === 'running')
  const canEdit = firstValue(item, ['canEdit', 'CanEdit'], String(status).toLowerCase() === 'draft' && isRunning !== true)
  const canDelete = firstValue(item, ['canDelete', 'CanDelete'], canEdit === true)

  return {
    ...item,
    id: item.id ?? item.Id,
    processName: item.processName ?? item.ProcessName ?? '',
    shortName: item.shortName ?? item.ShortName ?? '',
    status,
    isRunning,
    canEdit,
    canDelete
  }
}

export const useApprovalProcessStore = defineStore('approvalProcessStore', {
  state: () => ({
    items: [],
    loading: false,
    submitting: false,
    filters: defaultFilters(),
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 10,
      total: 0,
      hasPreviousPage: false,
      hasNextPage: false
    }
  }),

  actions: {
    async fetchItems(page = 1) {
      this.loading = true
      this.filters.PageNumber = page
      try {
        const res = await approvalProcessService.getApprovalProcesses(this.filters)
        const data = unwrapData(res)
        this.items = (data.items || data.Items || []).map(normalizeApprovalProcess)
        this.pagination = {
          current_page: data.pageNumber || 1,
          last_page: data.totalPages || 1,
          per_page: data.pageSize || 10,
          total: data.totalCount || 0,
          hasPreviousPage: data.hasPreviousPage || false,
          hasNextPage: data.hasNextPage || false
        }
      } catch (err) {
        console.error('Fetch approval processes failed:', err)
        toastr.error(err.response?.data?.message || 'Failed to load approval processes')
      } finally {
        this.loading = false
      }
    },

    async createItem(payload) {
      this.submitting = true
      try {
        await approvalProcessService.createApprovalProcess(payload)
        toastr.success('Approval process created successfully')
        await this.fetchItems(1)
        return true
      } catch (err) {
        toastr.error(err.response?.data?.message || 'Failed to create approval process')
        return false
      } finally {
        this.submitting = false
      }
    },

    async updateItem(id, payload) {
      this.submitting = true
      try {
        await approvalProcessService.updateApprovalProcess(id, payload)
        toastr.success('Approval process updated successfully')
        await this.fetchItems(this.pagination.current_page)
        return true
      } catch (err) {
        toastr.error(err.response?.data?.message || 'Failed to update approval process')
        return false
      } finally {
        this.submitting = false
      }
    },

    async deleteItem(id) {
      try {
        await approvalProcessService.deleteApprovalProcess(id)
        toastr.success('Approval process deleted successfully')
        await this.fetchItems(this.pagination.current_page)
        return true
      } catch (err) {
        toastr.error(err.response?.data?.message || 'Failed to delete approval process')
        return false
      }
    },

    resetFilters() {
      this.filters = defaultFilters()
    }
  }
})
