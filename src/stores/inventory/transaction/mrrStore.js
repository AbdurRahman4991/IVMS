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
        const params = { PageNumber: page, PageSize: this.pagination.per_page, ...this.filters }
        const res = await api.get('invmaterialreceivedreceipts', { params })
        this.mrrs = res.data.data.items || []
        this.pagination = {
          current_page: res.data.pageNumber || 1,
          last_page: res.data.totalPages || 1,
          per_page: res.data.pageSize || 10,
          total: res.data.totalCount || 0,
        }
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
        const res = await api.get(`invmaterialreceivedreceipts/${id}`)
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
          await api.patch(`invmaterialreceivedreceipts/${payload.id}`, payload)
          toastr.success('MRR updated')
        } else {
          await api.post('invmaterialreceivedreceipts', payload)
          toastr.success('MRR created')
        }
      } catch (err) {
         console.error('Save MRR failed:', err)
        toastr.error(err.response?.data?.message || 'Failed to save MRR')
        throw err
      } finally {
        this.loading = false
      }
    }
  }
})
