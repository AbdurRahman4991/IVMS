import { defineStore } from 'pinia'
import axios from '@/plugins/axios'
import toastr from 'toastr'

const getDefaultFilters = () => ({
  FromDate: '',
  ToDate: '',
  Status: null,
  Approval: null,
  DepartmentId: null,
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

const extractItems = (response) => {
  const root = response?.data || {}
  const data = root?.data || root?.Data

  if (Array.isArray(data?.items)) return data.items
  if (Array.isArray(data?.Items)) return data.Items
  if (Array.isArray(root?.items)) return root.items
  if (Array.isArray(root?.Items)) return root.Items
  if (Array.isArray(data)) return data
  if (Array.isArray(root)) return root

  return []
}

const extractPagination = (response, fallbackPerPage = 15) => {
  const root = response?.data || {}
  const data = root?.data || root?.Data || {}

  return {
    current_page: data.pageNumber || data.PageNumber || root.pageNumber || root.PageNumber || 1,
    last_page: data.totalPages || data.TotalPages || root.totalPages || root.TotalPages || 1,
    per_page: data.pageSize || data.PageSize || root.pageSize || root.PageSize || fallbackPerPage,
    total: data.totalCount || data.TotalCount || root.totalCount || root.TotalCount || extractItems(response).length || 0,
  }
}

export const useIRStore = defineStore('irStore', {
  state: () => ({
    irs: [],
    ir: {
      id: null,
      refNo: '',
      date: new Date().toISOString().substr(0, 10),
      invStoreRequisitionId: null,
      productionOrderMasterId: null,
      remarks: '',
      status: 0,
      isApproved: null,
      details: [],
    },
    filters: getDefaultFilters(),
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 15,
      total: 0,
    },
    loading: false,
  }),

  actions: {
    async fetchIR(id) {
      if (!id) return null
      this.loading = true
      try {
        const response = await axios.get(`inv-issues/${id}`)
        return response.data?.data || response.data?.Data || response.data
      } catch (error) {
        console.error('Error fetching issue:', error)
        toastr.error('Failed to fetch Issue details')
        return null
      } finally {
        this.loading = false
      }
    },
    async fetchIRs(page = 1) {
      this.loading = true
      try {
        const params = {
          PageNumber: page,
          PageSize: this.pagination.per_page,
          ...buildFilterParams(this.filters),
        }
        const response = await axios.get('inv-issues', { params })
        this.irs = extractItems(response)
        this.pagination = extractPagination(response, this.pagination.per_page)
      } catch (error) {
        console.error('Error fetching issues:', error)
        toastr.error('Failed to fetch Issues')
      } finally {
        this.loading = false
      }
    },

    async saveIR(data) {
      this.loading = true
      try {
        if (data.id) {
          await axios.patch(`inv-issues/${data.id}`, data)
          toastr.success('Issue updated successfully')
        } else {
          await axios.post('inv-issues', data)
          toastr.success('Issue created successfully')
        }
        return true
      } catch (error) {
        console.error('Save issue failed:', error)
        toastr.error(error.response?.data?.message || 'Error saving Issue')
        return false
      } finally {
        this.loading = false
      }
    },

    async deleteIR(id) {
      try {
        await axios.delete(`inv-issues/${id}`)
        toastr.success('Issue deleted successfully')
        await this.fetchIRs(this.pagination.current_page)
      } catch (error) {
        console.error('Delete issue failed:', error)
        toastr.error(error.response?.data?.message || 'Failed to delete Issue')
        throw error
      }
    },

    resetFilters() {
      this.filters = getDefaultFilters()
    },
  },
})
