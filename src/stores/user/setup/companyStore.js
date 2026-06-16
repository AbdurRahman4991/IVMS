import { defineStore } from 'pinia'
import api from '../../../plugins/axios' // তোমার axios instance (baseURL, headers সহ)
import toastr from 'toastr'

function toNullableNumber(value) {
  if (value === '' || value === null || value === undefined) return null

  const numberValue = Number(value)
  return Number.isFinite(numberValue) && numberValue > 0 ? numberValue : null
}

const normalizeCompany = (company = {}) => ({
  ...company,
  id: company.id ?? company.Id ?? company.companyId ?? company.CompanyId ?? company.cId ?? company.CId ?? null,
  name: company.name ?? company.Name ?? company.companyName ?? company.CompanyName ?? '',
  cmnGroupId: toNullableNumber(company.cmnGroupId ?? company.CmnGroupId ?? company.groupId ?? company.GroupId),
  contactNo: company.contactNo ?? company.phone ?? company.ContactNo ?? company.Phone ?? '',
  phone: company.phone ?? company.contactNo ?? company.Phone ?? company.ContactNo ?? '',
})

function buildCompanyPayload(payload = {}) {
  return {
    name: payload.name ?? '',
    address: payload.address ?? null,
    cmnGroupId: toNullableNumber(payload.cmnGroupId ?? payload.CmnGroupId ?? payload.groupId ?? payload.GroupId),
    factoryAddress: payload.factoryAddress ?? null,
    contactNo: payload.contactNo ?? payload.phone ?? null,
    email: payload.email ?? null,
    web: payload.web ?? null,
    remarks: payload.remarks ?? null,
    prefix: payload.prefix ?? null,
  }
}

const defaultFilters = () => ({
  SearchTerm: '',
  SortColumn: 'name',
  SortDirection: 'asc',
})

const cleanParams = (params = {}) => Object.fromEntries(
  Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
)

const extractData = (response) => response?.data?.data ?? response?.data ?? {}

const extractErrors = (error) => error.response?.data?.validationErrors
  ?? error.response?.data?.ValidationErrors
  ?? {}

const sortCompanies = (companies = [], sortColumn = 'name', sortDirection = 'asc') => {
  const column = sortColumn || 'name'
  const direction = String(sortDirection || 'asc').toLowerCase()

  return [...companies].sort((a, b) => {
    const aValue = column === 'contactNo' ? (a.contactNo ?? a.phone) : a?.[column]
    const bValue = column === 'contactNo' ? (b.contactNo ?? b.phone) : b?.[column]
    const result = String(aValue ?? '').localeCompare(String(bValue ?? ''), undefined, {
      numeric: true,
      sensitivity: 'base',
    })

    return direction === 'desc' ? -result : result
  })
}

export const useCompanyStore = defineStore('company', {
  state: () => ({
    companies: [],
    loading: false,
    error: null,
    errors: {},
    filters: defaultFilters(),
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 100,
      total: 0,
    },
  }),

  actions: {
    clearErrors() {
      this.errors = {}
      this.error = null
    },

    async fetchCompanies(page = 1, options = {}) {
      this.loading = true
      this.error = null
      const params = cleanParams({
        PageNumber: page,
        PageSize: this.pagination.per_page,
        ...this.filters,
      })
      try {
        const res = await api.get('cmn-companies', {
          params,
          skipCompanyContext: options.skipCompanyContext === true,
        })
        const data = extractData(res)

        this.companies = Array.isArray(data.items)
          ? sortCompanies(data.items.map(normalizeCompany), this.filters.SortColumn, this.filters.SortDirection)
          : []
        this.pagination = {
          current_page: data.pageNumber || 1,
          last_page: data.totalPages || 1,
          per_page: data.pageSize || this.pagination.per_page,
          total: data.totalCount || 0,
        }
      } catch (err) {
        this.error = err.response?.data?.message || 'Failed to fetch companies'
        console.error('Fetch Companies failed:', err)
        toastr.error(this.error)
      } finally {
        this.loading = false
      }
    },
    goToPage(page) {
      if (page >= 1 && page <= this.pagination.last_page) {
        this.fetchCompanies(page)
      }
    },
    resetFilters() {
      Object.assign(this.filters, defaultFilters())
    },

async addCompany(payload) {
  this.clearErrors()
  try {
    const res = await api.post('cmn-companies', buildCompanyPayload(payload)) // ✅ FIXED

    const newCompany = normalizeCompany(res.data.data)
    this.companies.unshift(newCompany)

    toastr.success('Company created successfully')
    return newCompany
  } catch (err) {
    this.errors = extractErrors(err)
    this.error = err.response?.data?.message || 'Failed to create company'
    console.error('Add failed:', err)
    toastr.error(this.error)
    throw err
  }
},

    async updateCompany(payload) {
     console.log("Update payload:", payload)
      this.clearErrors()
      try {
        const res = await api.patch(`cmn-companies/${payload.id}`, buildCompanyPayload(payload))

        const updatedCompany = normalizeCompany(res.data.data)

        const index = this.companies.findIndex((b) => b.id === payload.id)
        if (index !== -1) {
          this.companies.splice(index, 1, updatedCompany)
        }

        toastr.success('Company updated successfully')
      } catch (err) {
        this.errors = extractErrors(err)
        this.error = err.response?.data?.message || 'Update failed'
        console.error('Update failed:', err)
        toastr.error(this.error)
        throw err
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
