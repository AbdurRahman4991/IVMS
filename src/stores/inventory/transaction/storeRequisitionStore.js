import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'

export const useStoreRequisitionStore = defineStore('storeRequisitionStore', {
  state: () => ({
    storeRequisitions: [],
    loading: false,
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 10,
      total: 0,
    },
    filters: {
      search: '',
      status: '',
    }
  }),
  actions: {
    async fetchStoreRequisition(id) {
      if (!id) return null
      this.loading = true
      try {
        const res = await api.get(`/inventory/store-received/${id}`)
        return res.data.data
      } catch (err) {
        console.error('Fetch Store Requisition failed:', err)
        return null
      } finally {
        this.loading = false
      }
    },
    async fetchStoreRequisitions(page = 1) {
      this.loading = true
      try {
        const params = { page, per_page: this.pagination.per_page, ...this.filters }
        const res = await api.get('/inventory/store-received', { params })
        this.storeRequisitions = res.data.data || []
        this.pagination = {
          current_page: res.data.current_page || 1,
          last_page: res.data.last_page || 1,
          per_page: res.data.per_page || 10,
          total: res.data.total || 0,
        }
      } catch (err) {
        console.error('Fetch Store Requisitions failed:', err)
      } finally {
        this.loading = false
      }
    },
    async saveStoreRequisition(payload) {
      this.loading = true
      try {
        if (payload.id) {
          await api.patch(`/inventory/store-received/${payload.id}`, payload)
          toastr.success('Store Requisition updated')
        } else {
          await api.post('/inventory/store-received', payload)
          toastr.success('Store Requisition created')
        }
      } catch (err) {
        toastr.error('Failed to save Store Requisition')
        throw err
      } finally {
        this.loading = false
      }
    }
  }
})
