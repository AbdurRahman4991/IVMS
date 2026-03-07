import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'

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
    filters: {
      search: '',
      status: '',
    }
  }),
  actions: {
    async fetchMRRs(page = 1) {
      this.loading = true
      try {
        const params = { page, per_page: this.pagination.per_page, ...this.filters }
        const res = await api.get('/inventory/material-received', { params })
        this.mrrs = res.data.data || []
        this.pagination = {
          current_page: res.data.current_page || 1,
          last_page: res.data.last_page || 1,
          per_page: res.data.per_page || 10,
          total: res.data.total || 0,
        }
      } catch (err) {
        console.error('Fetch MRRs failed:', err)
      } finally {
        this.loading = false
      }
    },
    async fetchMRR(id) {
      this.loading = true
      try {
        const res = await api.get(`/inventory/material-received/${id}`)
        return res.data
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
          await api.patch(`/inventory/material-received/${payload.id}`, payload)
          toastr.success('MRR updated')
        } else {
          await api.post('/inventory/material-received', payload)
          toastr.success('MRR created')
        }
      } catch (err) {
        toastr.error('Failed to save MRR')
        throw err
      } finally {
        this.loading = false
      }
    }
  }
})
