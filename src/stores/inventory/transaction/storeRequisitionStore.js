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
        const res = await api.get(`invstorerequisitions/${id}`)
        return res.data.data
      } catch (err) {
        console.error('Fetch Store Requisition failed:', err)
        toastr.error('Failed to fetch Store Requisition details')
        return null
      } finally {
        this.loading = false
      }
    },
    async fetchStoreRequisitions(page = 1) {
      this.loading = true
      try {
        const params = { PageNumber: page, PageSize: this.pagination.per_page, ...this.filters }
        const res = await api.get('invstorerequisitions', { params })
        this.storeRequisitions = res.data.data.items || []
        this.pagination = {
          current_page: res.data.pageNumber || 1,
          last_page: res.data.totalPages || 1,
          per_page: res.data.pageSize || 10,
          total: res.data.totalCount || 0,
        }
      } catch (err) {
        console.error('Fetch Store Requisitions failed:', err)
        toastr.error('Failed to fetch Store Requisitions')
      } finally {
        this.loading = false
      }
    },
    async saveStoreRequisition(payload) {
      this.loading = true
      try {
        if (payload.id) {
          await api.patch(`invstorerequisitions/${payload.id}`, payload)
          toastr.success('Store Requisition updated')
        } else {
          await api.post('invstorerequisitions', payload)
          toastr.success('Store Requisition created')
        }
      } catch (err) {
        console.error('Save Store Requisition failed:', err)
        toastr.error(err.response?.data?.message || 'Failed to save Store Requisition')
        throw err
      } finally {
        this.loading = false
      }
    }
  }
})
