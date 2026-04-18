import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'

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
    filters: {
      search: '',
      date_range: [],
      supplier_id: null,
      status: '',
    }
  }),

  actions: {
    async fetchPOs(page = 1) {
      this.loading = true
      try {
        const params = {
          PageNumber: page,
          PageSize: this.pagination.per_page,
          ...this.filters,
        }
        const res = await api.get('invpurchaseorders', { params })
        this.pos = res.data.data.items || []
        this.pagination = {
          current_page: res.data.pageNumber || 1,
          last_page: res.data.totalPages || 1,
          per_page: res.data.pageSize || 10,
          total: res.data.totalCount || 0,
        }
      } catch (err) {
        console.error('Fetch POs failed:', err)
        toastr.error('Failed to fetch Purchase Orders')
      } finally {
        this.loading = false
      }
    },

    async fetchPO(id) {
      this.loading = true
      try {
        const res = await api.get(`invpurchaseorders/${id}`)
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
          res = await api.patch(`invpurchaseorders/${payload.id}`, payload)
          toastr.success('PO updated successfully')
        } else {
          res = await api.post('invpurchaseorders', payload)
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
        await api.post(`invpurchaseorders/${id}/cancel`)
        toastr.success('PO cancelled successfully')
        await this.fetchPOs(this.pagination.current_page)
      } catch (err) {
        toastr.error(err.response?.data?.message || 'Failed to cancel PO')
      }
    }
  }
})
