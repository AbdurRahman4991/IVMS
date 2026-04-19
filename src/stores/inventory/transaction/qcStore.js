import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'

const getDefaultFilters = () => ({
  FromDate: '',
  ToDate: '',
  InvMrrId: null,
  QcStatus: null,
  Approval: null,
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

const extractPagination = (response, fallbackPerPage = 10) => {
  const root = response?.data || {}
  const data = root?.data || root?.Data || {}

  return {
    current_page: data.pageNumber || data.PageNumber || root.pageNumber || root.PageNumber || 1,
    last_page: data.totalPages || data.TotalPages || root.totalPages || root.TotalPages || 1,
    per_page: data.pageSize || data.PageSize || root.pageSize || root.PageSize || fallbackPerPage,
    total: data.totalCount || data.TotalCount || root.totalCount || root.TotalCount || extractItems(response).length || 0,
  }
}

export const useQCStore = defineStore('qcStore', {
  state: () => ({
    qcs: [],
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
    async fetchQCs(page = 1) {
      this.loading = true
      try {
        const params = {
          PageNumber: page,
          PageSize: this.pagination.per_page,
          ...buildFilterParams(this.filters),
        }
        const res = await api.get('inv-quality-controls', { params })
        this.qcs = extractItems(res)
        this.pagination = extractPagination(res, this.pagination.per_page)
      } catch (err) {
        console.error('Fetch QCs failed:', err)
        toastr.error('Failed to fetch Quality Controls')
      } finally {
        this.loading = false
      }
    },
    async fetchQC(id) {
      this.loading = true
      try {
        const res = await api.get(`inv-quality-controls/${id}`)
        return res.data?.data || res.data?.Data || res.data
      } catch (err) {
        console.error('Fetch QC failed:', err)
        toastr.error('Failed to fetch QC details')
      } finally {
        this.loading = false
      }
    },
    async saveQC(payload) {
      this.loading = true
      try {
        if (payload.id) {
          await api.patch(`inv-quality-controls/${payload.id}`, payload)
          toastr.success('QC updated')
        } else {
          await api.post('inv-quality-controls', payload)
          toastr.success('QC created')
        }
      } catch (err) {
        console.error('Save QC failed:', err)
        toastr.error(err.response?.data?.message || 'Failed to save QC')
        throw err
      } finally {
        this.loading = false
      }
    },
    async deleteQC(id) {
      try {
        await api.delete(`inv-quality-controls/${id}`)
        toastr.success('QC deleted successfully')
        await this.fetchQCs(this.pagination.current_page)
      } catch (err) {
        console.error('Delete QC failed:', err)
        toastr.error(err.response?.data?.message || 'Failed to delete QC')
        throw err
      }
    },
    resetFilters() {
      this.filters = getDefaultFilters()
    }
  }
})
