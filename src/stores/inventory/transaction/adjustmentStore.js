import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'

export const useAdjustmentStore = defineStore('adjustment', {
  state: () => ({
    adjustments: [],
    loading: false,
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 10,
      total: 0,
    },
    filters: { search: '', status: '' }
  }),
  actions: {
    async fetchAdjustments(page = 1) {
       this.loading = true
      try {
        const params = { PageNumber: page, PageSize: this.pagination.per_page, ...this.filters }
        const res = await api.get('invstockadjustments', { params })
        this.adjustments = res.data.data.items || []
        this.pagination = {
          current_page: res.data.pageNumber || 1,
          last_page: res.data.totalPages || 1,
          per_page: res.data.pageSize || 10,
          total: res.data.totalCount || 0,
        }
      } catch (err) {
        console.error('Fetch Adjustments failed:', err)
        toastr.error('Failed to fetch Stock Adjustments')
      } finally {
        this.loading = false
      }
    },
    async fetchAdjustment(id) {
       this.loading = true
      try {
        const res = await api.get(`invstockadjustments/${id}`)
        return res.data.data
      } catch (err) {
        console.error('Fetch Adjustment failed:', err)
        toastr.error('Failed to fetch Adjustment details')
      } finally {
        this.loading = false
      }
    },
    async saveAdjustment(payload) {
       this.loading = true
      try {
        if (payload.id) {
          await api.patch(`invstockadjustments/${payload.id}`, payload)
          toastr.success('Adjustment updated')
        } else {
          await api.post('invstockadjustments', payload)
          toastr.success('Adjustment created')
        }
      } catch (err) {
        console.error('Save Adjustment failed:', err)
        toastr.error(err.response?.data?.message || 'Failed to save Adjustment')
        throw err
      } finally {
        this.loading = false
      }
    }
  }
})
