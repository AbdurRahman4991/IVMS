import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'

const getDefaultFilters = () => ({
  FromDate: '',
  ToDate: '',
  PoNo: '',
  Status: null,
  SupplierId: null,
  PaymentMode: null,
  ApprovalStatus: null,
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

export const usePOStore = defineStore('poStore', {
  state: () => ({
    pos: [],
    currentPO: null,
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
    async fetchPOs(page = 1) {
      this.loading = true
      try {
        const params = {
          PageNumber: page,
          PageSize: this.pagination.per_page,
          ...buildFilterParams(this.filters),
        }
        const res = await api.get('prc-purchase-orders', { params })
        const data = res.data?.data || {}
        this.pos = data.items || []
        this.pagination = {
          current_page: data.pageNumber || 1,
          last_page: data.totalPages || 1,
          per_page: data.pageSize || this.pagination.per_page || 10,
          total: data.totalCount || 0,
        }
      } catch (err) {
        console.error('Fetch POs failed:', err)
        toastr.error('Failed to fetch Purchase Orders')
      } finally {
        this.loading = false
      }
    },

    goToPage(page) {
      if (page >= 1 && page <= this.pagination.last_page) {
        return this.fetchPOs(page)
      }
      return Promise.resolve()
    },

    resetFilters() {
      this.filters = getDefaultFilters()
    },

    async fetchPO(id) {
      this.loading = true
      try {
        const res = await api.get(`prc-purchase-orders/${id}`)
        this.currentPO = res.data.data
        return res.data.data
      } catch (err) {
        console.error('Fetch PO failed:', err)
        toastr.error('Failed to fetch PO details')
        throw err
      } finally {
        this.loading = false
      }
    },

    async savePO(payload) {
      this.loading = true
      try {
        let res
        if (payload.id) {
          res = await api.patch(`prc-purchase-orders/${payload.id}`, payload)
          toastr.success('PO updated successfully')
        } else {
          res = await api.post('prc-purchase-orders', payload)
          toastr.success('PO created successfully')
        }
        return res.data.data
      } catch (err) {
        toastr.error(err.response?.data?.message || 'Failed to save PO')
        throw err
      } finally {
        this.loading = false
      }
    },

    async cancelPO(id) {
      try {
        await api.post(`prc-purchase-orders/${id}/cancel`)
        toastr.success('PO cancelled successfully')
        await this.fetchPOs(this.pagination.current_page)
      } catch (err) {
        toastr.error(err.response?.data?.message || 'Failed to cancel PO')
      }
    },

    async deletePO(id) {
      try {
        await api.delete(`prc-purchase-orders/${id}`)
        toastr.success('PO deleted successfully')
        await this.fetchPOs(this.pagination.current_page)
      } catch (err) {
        toastr.error(err.response?.data?.message || 'Failed to delete PO')
        throw err
      }
    },
  }
})
