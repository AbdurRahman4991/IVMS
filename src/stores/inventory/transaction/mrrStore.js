import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'

const getDefaultFilters = () => ({
  FromDate: '',
  ToDate: '',
  ReceivedBy: null,
  Status: null,
  SupplierId: null,
  CostCenterId: null,
  ApprovalStatus: null,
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
  const data = root?.data

  if (Array.isArray(data?.items)) return data.items
  if (Array.isArray(root?.items)) return root.items
  if (Array.isArray(data)) return data
  if (Array.isArray(root)) return root

  return []
}

const extractPagination = (response, fallbackPerPage = 10) => {
  const root = response?.data || {}
  const data = root?.data || {}

  return {
    current_page: data.pageNumber || root.pageNumber || 1,
    last_page: data.totalPages || root.totalPages || 1,
    per_page: data.pageSize || root.pageSize || fallbackPerPage,
    total: data.totalCount || root.totalCount || extractItems(response).length || 0,
  }
}

export const useMRRStore = defineStore('mrrStore', {
  state: () => ({
    mrrs: [],
    loading: false,
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 10,
      total: 0,
    },
    filters: getDefaultFilters(),
  }),
  actions: {
    async fetchMRRs(page = 1) {
      this.loading = true
      try {
        const params = {
          PageNumber: page,
          PageSize: this.pagination.per_page,
          ...buildFilterParams(this.filters),
        }
        const res = await api.get('inv-mrrs', { params })
        this.mrrs = extractItems(res)
        this.pagination = extractPagination(res, this.pagination.per_page)
      } catch (err) {
        console.error('Fetch MRRs failed:', err)
        toastr.error('Failed to fetch MRRs')
      } finally {
        this.loading = false
      }
    },
    async fetchMRR(id) {
      this.loading = true
      try {
        const res = await api.get(`inv-mrrs/${id}`)
        return res.data.data
      } catch (err) {
        console.error('Fetch MRR failed:', err)
        toastr.error('Failed to fetch MRR details')
      } finally {
        this.loading = false
      }
    },
    async saveMRR(payload) {
      this.loading = true
      try {
        if (payload.id) {
          await api.patch(`inv-mrrs/${payload.id}`, payload)
          toastr.success('MRR updated')
        } else {
          await api.post('inv-mrrs', payload)
          toastr.success('MRR created')
        }
      } catch (err) {
         console.error('Save MRR failed:', err)
        toastr.error(err.response?.data?.message || 'Failed to save MRR')
        throw err
      } finally {
        this.loading = false
      }
    },

    resetFilters() {
      this.filters = getDefaultFilters()
    },

    async deleteMRR(id) {
      try {
        await api.delete(`inv-mrrs/${id}`)
        toastr.success('MRR deleted successfully')
        await this.fetchMRRs(this.pagination.current_page)
      } catch (err) {
        console.error('Delete MRR failed:', err)
        toastr.error(err.response?.data?.message || 'Failed to delete MRR')
        throw err
      }
    }
  }
})
