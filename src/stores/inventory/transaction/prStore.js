import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'

const getDefaultFilters = () => ({
  FromDate: '',
  ToDate: '',
  PrNo: '',
  Status: null,
  IsApproved: null,
  DepartmentId: null,
  SearchTerm: '',
  SortColumn: '',
  SortDirection: '',
})

const SORT_COLUMN_MAP = {
  RefNo: 'refNo',
  RequisitionDate: 'requisitionDate',
  DepartmentName: 'departmentName',
  Status: 'status',
  ApprovalStatus: 'approvalStatus',
  refNo: 'refNo',
  requisitionDate: 'requisitionDate',
  departmentName: 'departmentName',
  status: 'status',
  approvalStatus: 'approvalStatus',
}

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

  if (params.SortColumn) {
    params.SortColumn = SORT_COLUMN_MAP[params.SortColumn] || params.SortColumn
  }

  if (params.SortDirection) {
    params.SortDirection = String(params.SortDirection).toLowerCase()
  }

  return params
}

export const usePRStore = defineStore('prStore', {
  state: () => ({
    prs: [],
    currentPR: null,
    loading: false,
    submitting: false,
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 10,
      total: 0,
    },
    filters: getDefaultFilters(),
  }),

  actions: {
    async fetchPRs(page = 1) {
      this.loading = true
      try {
        const params = {
          PageNumber: page,
          PageSize: this.pagination.per_page,
          ...buildFilterParams(this.filters),
        }
        const res = await api.get('inv-purchase-requisitions', { params })
        const data = res.data?.data || {}
        this.prs = data.items || []
        this.pagination = {
          current_page: data.pageNumber || 1,
          last_page: data.totalPages || 1,
          per_page: data.pageSize || this.pagination.per_page || 10,
          total: data.totalCount || 0,
        }
      } catch (err) {
        console.error('Fetch PRs failed:', err)
        toastr.error('Failed to fetch Purchase Requisitions')
      } finally {
        this.loading = false
      }
    },

    goToPage(page) {
      if (page >= 1 && page <= this.pagination.last_page) {
        return this.fetchPRs(page)
      }
      return Promise.resolve()
    },

    resetFilters() {
      this.filters = getDefaultFilters()
    },

    async fetchPR(id) {
      this.loading = true
      try {
        const res = await api.get(`inv-purchase-requisitions/${id}`)
        this.currentPR = res.data.data
        return res.data.data
      } catch (err) {
        console.error('Fetch PR failed:', err)
        toastr.error('Failed to fetch PR details')
        throw err
      } finally {
        this.loading = false
      }
    },

    async generatePRNo() {
        try {
            const res = await api.get('inv-purchase-requisitions/refno-generate')
            return res.data // Expected to be the string or object with refno
        } catch (err) {
            console.error('Failed to generate PR No:', err)
            return null
        }
    },

    async fetchItemLookup(query) {
        try {
            const res = await api.get('inv-purchase-requisitions/item-lookup', { params: { search: query } })
            return res.data.data.items || []
        } catch (err) {
            console.error('Item lookup failed:', err)
            return []
        }
    },

    async fetchItemStockLookup(itemId, warehouseId) {
        try {
            const res = await api.get('inv-purchase-requisitions/item-stock-lookup', { 
                params: { itemId, warehouseId } 
            })
            return res.data.data || 0
        } catch (err) {
            console.error('Stock lookup failed:', err)
            return 0
        }
    },

    async fetchItemMetadata(itemId) {
        try {
            const res = await api.get(`inv-purchase-requisitions/item-metadata/${itemId}`)
            return res.data.data
        } catch (err) {
            console.error('Metadata fetch failed:', err)
            return null
        }
    },

    async savePR(payload) {
      this.submitting = true
      try {
        let res
        if (payload.id) {
          res = await api.patch(`inv-purchase-requisitions/${payload.id}`, payload)
          toastr.success('PR updated successfully')
        } else {
          res = await api.post('inv-purchase-requisitions', payload)
          toastr.success('PR created successfully')
        }
        return res.data.data
      } catch (err) {
        toastr.error(err.response?.data?.message || 'Failed to save PR')
        throw err
      } finally {
        this.submitting = false
      }
    },

    async submitPR(id) {
        this.submitting = true
        try {
            await api.post(`inv-purchase-requisitions/submit/${id}`)
            toastr.success('PR submitted successfully')
            await this.fetchPRs(this.pagination.current_page)
        } catch (err) {
            toastr.error(err.response?.data?.message || 'Failed to submit PR')
        } finally {
            this.submitting = false
        }
    },

    async cancelPR(id) {
      try {
        await api.post(`inv-purchase-requisitions/${id}/cancel`)
        toastr.success('PR cancelled successfully')
        await this.fetchPRs(this.pagination.current_page)
      } catch (err) {
        toastr.error(err.response?.data?.message || 'Failed to cancel PR')
      }
    },

    async deletePR(id) {
        try {
            await api.delete(`inv-purchase-requisitions/${id}`)
            toastr.success('PR deleted successfully')
            await this.fetchPRs(this.pagination.current_page)
        } catch (err) {
            toastr.error(err.response?.data?.message || 'Failed to delete PR')
        }
    },

    async fetchApprovalPRs() {
        this.loading = true
        try {
            const res = await api.get('inv-purchase-requisitions/approval-pr')
            return res.data.data.items || []
        } finally {
            this.loading = false
        }
    },

    async fetchApprovalPRItems(id) {
        try {
            const res = await api.get(`inv-purchase-requisitions/approval-pr-items/${id}`)
            return res.data.data.items || []
        } catch (err) {
            console.error('Fetch approval items failed:', err)
            return []
        }
    }
  }
})
