import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'

export const useMRRReturnStore = defineStore('mrrReturn', {
  state: () => ({
    returns: [],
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
    async fetchReturns(page = 1) {
       this.loading = true
      try {
        const params = { PageNumber: page, PageSize: this.pagination.per_page, ...this.filters }
        const res = await api.get('invmaterialreceivedreturnedreceipts', { params })
        this.returns = res.data.data.items || []
        this.pagination = {
          current_page: res.data.pageNumber || 1,
          last_page: res.data.totalPages || 1,
          per_page: res.data.pageSize || 10,
          total: res.data.totalCount || 0,
        }
      } catch (err) {
        console.error('Fetch Returns failed:', err)
        toastr.error('Failed to fetch MRR Returns')
      } finally {
        this.loading = false
      }
    },
    async fetchReturn(id) {
       this.loading = true
      try {
        const res = await api.get(`invmaterialreceivedreturnedreceipts/${id}`)
        return res.data.data
      } catch (err) {
        console.error('Fetch Return failed:', err)
        toastr.error('Failed to fetch Return details')
      } finally {
        this.loading = false
      }
    },
    async saveReturn(payload) {
       this.loading = true
      try {
        if (payload.id) {
          await api.patch(`invmaterialreceivedreturnedreceipts/${payload.id}`, payload)
          toastr.success('Return updated')
        } else {
          await api.post('invmaterialreceivedreturnedreceipts', payload)
          toastr.success('Return created')
        }
      } catch (err) {
        console.error('Save Return failed:', err)
        toastr.error(err.response?.data?.message || 'Failed to save Return')
        throw err
      } finally {
        this.loading = false
      }
    }
  }
})
