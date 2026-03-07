import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'

export const useQCStore = defineStore('qcStore', {
  state: () => ({
    qcs: [],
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
    async fetchQC(id) {
      if (!id) return null
      this.loading = true
      try {
        const res = await api.get(`/inventory/quality-certificates/${id}`)
        return res.data.data
      } catch (err) {
        console.error('Fetch QC failed:', err)
        return null
      } finally {
        this.loading = false
      }
    },
    async fetchQCs(page = 1) {
      this.loading = true
      try {
        const params = { page, per_page: this.pagination.per_page, ...this.filters }
        const res = await api.get('/inventory/quality-certificates', { params })
        this.qcs = res.data.data || []
        this.pagination = {
          current_page: res.data.current_page || 1,
          last_page: res.data.last_page || 1,
          per_page: res.data.per_page || 10,
          total: res.data.total || 0,
        }
      } catch (err) {
        console.error('Fetch QCs failed:', err)
      } finally {
        this.loading = false
      }
    },
    async saveQC(payload) {
      this.loading = true
      try {
        if (payload.id) {
          await api.patch(`/inventory/quality-certificates/${payload.id}`, payload)
          toastr.success('QC updated')
        } else {
          await api.post('/inventory/quality-certificates', payload)
          toastr.success('QC created')
        }
      } catch (err) {
        toastr.error('Failed to save QC')
        throw err
      } finally {
        this.loading = false
      }
    }
  }
})
