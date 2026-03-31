import { defineStore } from 'pinia'
import axios from '@/plugins/axios'
import toastr from 'toastr'

export const useIRStore = defineStore('irStore', {
  state: () => ({
    irs: [],
    ir: {
      id: null,
      ir_no: '',
      date: new Date().toISOString().substr(0, 10),
      department_id: null,
      store_id: null,
      reason: '',
      status: 'Draft',
      items: []
    },
    filters: {
      search: '',
      status: '',
      department_id: null
    },
    pagination: {
      current_page: 1,
      per_page: 15,
      total: 0
    },
    loading: false
  }),

  actions: {
    async fetchIR(id) {
      if (!id) return null
      this.loading = true
      try {
        const response = await axios.get(`invitemissues/${id}`)
        return response.data.data
      } catch (error) {
        console.error('Error fetching IR:', error)
        toastr.error('Failed to fetch IR details')
        return null
      } finally {
        this.loading = false
      }
    },
    async fetchIRs(page = 1) {
      this.loading = true
      try {
        const params = {
          PageNumber: page,
          PageSize: this.pagination.per_page,
          ...this.filters
        }
        const response = await axios.get('invitemissues', { params })
        this.irs = response.data.data
        this.pagination = {
          current_page: response.data.pageNumber || 1,
          last_page: response.data.totalPages || 1,
          per_page: response.data.pageSize || 15,
          total: response.data.totalCount || 0,
        }
      } catch (error) {
        console.error('Error fetching IRs:', error)
        toastr.error('Failed to fetch Issue Requisitions')
      } finally {
        this.loading = false
      }
    },

    async saveIR(data) {
       this.loading = true
      try {
        if (data.id) {
          await axios.patch(`invitemissues/${data.id}`, data)
          toastr.success('Issue Requisition updated successfully')
        } else {
          await axios.post('invitemissues', data)
          toastr.success('Issue Requisition created successfully')
        }
        return true
      } catch (error) {
         console.error('Save IR failed:', error)
        toastr.error(error.response?.data?.message || 'Error saving IR')
        return false
      } finally {
        this.loading = false
      }
    }
  }
})
