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
        const response = await axios.get(`/inventory/issue-requisitions/${id}`)
        return response.data.data
      } catch (error) {
        console.error('Error fetching IR:', error)
        return null
      } finally {
        this.loading = false
      }
    },
    async fetchIRs(page = 1) {
      this.loading = true
      try {
        const params = {
          page,
          per_page: this.pagination.per_page,
          ...this.filters
        }
        const response = await axios.get('/inventory/issue-requisitions', { params })
        this.irs = response.data.data
        this.pagination = response.data.meta || { current_page: page, total: response.data.data.length, per_page: 15 }
      } catch (error) {
        console.error('Error fetching IRs:', error)
        // Mock data for demo
        this.irs = [
          { id: 1, ir_no: 'IR-2026-001', date: '2026-03-05', department_name: 'Production', items_count: 5, total_qty: 120, status: 'Approved' },
          { id: 2, ir_no: 'IR-2026-002', date: '2026-03-06', department_name: 'Admin', items_count: 2, total_qty: 50, status: 'Pending' }
        ]
        this.pagination.total = 2
      } finally {
        this.loading = false
      }
    },

    async saveIR(data) {
      try {
        if (data.id) {
          await axios.put(`/inventory/issue-requisitions/${data.id}`, data)
          toastr.success('Issue Requisition updated successfully')
        } else {
          await axios.post('/inventory/issue-requisitions', data)
          toastr.success('Issue Requisition created successfully')
        }
        return true
      } catch (error) {
        toastr.error(error.response?.data?.message || 'Error saving IR')
        return false
      }
    }
  }
})
