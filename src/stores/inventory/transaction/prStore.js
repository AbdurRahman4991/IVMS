import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'

export const usePRStore = defineStore('prStore', {
  state: () => ({
    prs: [],
    currentPR: null,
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
      department_id: null,
      status: '',
    }
  }),

  actions: {
    async fetchPRs(page = 1) {
      this.loading = true
      try {
        const params = {
          PageNumber: page,
          PageSize: this.pagination.per_page,
          ...this.filters,
        }
        const res = await api.get('invpurchaserequisitions', { params })
        this.prs = res.data.data || []
        this.pagination = {
          current_page: res.data.pageNumber || 1,
          last_page: res.data.totalPages || 1,
          per_page: res.data.pageSize || 10,
          total: res.data.totalCount || 0,
        }
      } catch (err) {
        console.error('Fetch PRs failed:', err)
        toastr.error('Failed to fetch Purchase Requisitions')
      } finally {
        this.loading = false
      }
    },

    async fetchPR(id) {
      this.loading = true
      try {
        const res = await api.get(`invpurchaserequisitions/${id}`)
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

    async savePR(payload) {
      this.loading = true
      try {
        let res
        if (payload.id) {
          res = await api.patch(`invpurchaserequisitions/${payload.id}`, payload)
          toastr.success('PR updated successfully')
        } else {
          res = await api.post('invpurchaserequisitions', payload)
          toastr.success('PR created successfully')
        }
        return res.data.data
      } catch (err) {
        toastr.error(err.response?.data?.message || 'Failed to save PR')
        throw err
      } finally {
        this.loading = false
      }
    },

    async cancelPR(id) {
      try {
        await api.post(`invpurchaserequisitions/${id}/cancel`)
        toastr.success('PR cancelled successfully')
        await this.fetchPRs(this.pagination.current_page)
      } catch (err) {
        toastr.error(err.response?.data?.message || 'Failed to cancel PR')
      }
    }
  }
})
