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
          page,
          per_page: this.pagination.per_page,
          ...this.filters,
        }
        const res = await api.get('/inventory/purchase-orders', { params })
        this.pos = res.data.data || []
        this.pagination = {
          current_page: res.data.current_page || 1,
          last_page: res.data.last_page || 1,
          per_page: res.data.per_page || 10,
          total: res.data.total || 0,
        }
      } catch (err) {
        console.error('Fetch POs failed:', err)
      } finally {
        this.loading = false
      }
    },

    async fetchPO(id) {
      this.loading = true
      try {
        const res = await api.get(`/inventory/purchase-orders/${id}`)
        this.currentPO = res.data.data
        return res.data.data
      } catch (err) {
        console.error('Fetch PO failed:', err)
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
          res = await api.patch(`/inventory/purchase-orders/${payload.id}`, payload)
          toastr.success('PO updated successfully')
        } else {
          res = await api.post('/inventory/purchase-orders', payload)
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
        await api.post(`/inventory/purchase-orders/${id}/cancel`)
        toastr.success('PO cancelled successfully')
        await this.fetchPOs(this.pagination.current_page)
      } catch (err) {
        toastr.error(err.response?.data?.message || 'Failed to cancel PO')
      }
    }
  }
})
