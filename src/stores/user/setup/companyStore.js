import { defineStore } from 'pinia'
import api from '../../../plugins/axios' // তোমার axios instance (baseURL, headers সহ)
import toastr from 'toastr'

export const useCompanyStore = defineStore('company', {
  state: () => ({
    companies: [],
    loading: false,
    error: null,
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 100,
      total: 0,
    },
  }),

  actions: {
    async fetchCompanies(page = 1) {
      this.loading = true
      const params = {
        PageNumber: page,
        PageSize: this.pagination.per_page,
      }
      try {
        const res = await api.get('cmn-companies', { params })

        this.companies = res.data.data
                this.pagination = {
                    current_page: res.data.pageNumber || 1,
                    last_page: res.data.totalPages || 1,
                    per_page: res.data.pageSize || 10,
                    total: res.data.totalCount || 0,
                }
      } catch (err) {
        console.error('Fetch Companies failed:', err)
        toastr.error('Failed to fetch companies')
      } finally {
        this.loading = false
      }
    },
    goToPage(page) {
      if (page >= 1 && page <= this.pagination.last_page) {
        this.fetchCompanies(page)
      }
    },

    async addCompany(payload) {
      try {
        const res = await api.post('cmn-companies', payload)

        const newCompany = res.data.data

        this.companies.unshift(newCompany)

        toastr.success('Company created successfully')

        return newCompany
      } catch (err) {
        console.error('Add failed:', err)
        toastr.error(err.response?.data?.message || 'Failed to create company')
        throw err
      }
    },

    async updateCompany(payload) {
      try {
        const res = await api.patch(`cmn-companies/${payload.id}`, payload)

        const updatedCompany = res.data.data

        const index = this.companies.findIndex((b) => b.id === payload.id)
        if (index !== -1) {
          this.companies.splice(index, 1, updatedCompany)
        }

        toastr.success('Company updated successfully')
      } catch (err) {
        console.error('Update failed:', err)
        toastr.error(err.response?.data?.message || 'Update failed')
      }
    },

    async deleteCompany(id) {
      try {
        await api.delete(`cmn-companies/${id}`)
        this.companies = this.companies.filter((t) => t.id !== id)
        toastr.success('Company deleted successfully')
      } catch (err) {
        console.error('Delete failed:', err)
        toastr.error(err.response?.data?.message || 'Delete failed')
      }
    },
  },
})
