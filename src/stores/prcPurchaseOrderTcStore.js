import { defineStore } from 'pinia'
import api from '@/plugins/axios'

const ENDPOINT = 'prc-purchase-order-tcs'

const defaultParams = () => ({
  PageNumber: 1,
  PageSize: 10,
  SearchTerm: '',
  SortColumn: '',
  SortDirection: '',
})

const compactParams = (params = {}) => {
  return Object.entries(params).reduce((acc, [key, value]) => {
    if (value !== null && value !== undefined && String(value).trim() !== '') {
      acc[key] = value
    }
    return acc
  }, {})
}

const normalizeStatus = (value) => {
  if (typeof value === 'boolean') return value ? '1' : '0'
  return String(value ?? '1') === '1' || String(value).toLowerCase() === 'true' ? '1' : '0'
}

const normalizeItem = (item = {}) => ({
  ...item,
  id: item.id ?? item.Id ?? item.purchaseOrderTcId ?? item.PurchaseOrderTcId ?? null,
  title: item.title ?? item.Title ?? '',
  tcdescription: item.tcdescription ?? item.tcDescription ?? item.Tcdescription ?? item.TCDescription ?? item.terms_condition ?? '',
  subject: item.subject ?? item.Subject ?? '',
  top_content: item.top_content ?? item.topContent ?? item.TopContent ?? '',
  terms_condition: item.terms_condition ?? item.tcdescription ?? item.tcDescription ?? item.Tcdescription ?? item.TCDescription ?? '',
  bottom_text: item.bottom_text ?? item.bottomContent ?? item.BottomContent ?? '',
  signature: item.signature ?? item.signatureContent ?? item.SignatureContent ?? '',
  enclosure: item.enclosure ?? item.enclosureContent ?? item.EnclosureContent ?? '',
  isActive: typeof item.isActive === 'boolean' ? item.isActive : String(item.status ?? item.isActive ?? item.IsActive ?? '1') === '1' || String(item.status ?? item.isActive ?? item.IsActive).toLowerCase() === 'true',
  status: normalizeStatus(item.status ?? item.isActive ?? item.IsActive),
})

const responseData = (response) => response?.data?.data ?? response?.data?.Data ?? response?.data ?? response

const extractItems = (response) => {
  const data = responseData(response)

  if (Array.isArray(data?.items)) return data.items
  if (Array.isArray(data?.Items)) return data.Items
  if (Array.isArray(data)) return data

  return []
}

const extractTotal = (response, fallback = 0) => {
  const root = response?.data ?? {}
  const data = responseData(response) ?? {}

  return data.totalCount
    ?? data.TotalCount
    ?? data.total
    ?? data.Total
    ?? root.totalCount
    ?? root.TotalCount
    ?? fallback
}

const extractPageMeta = (response, params) => {
  const root = response?.data ?? {}
  const data = responseData(response) ?? {}

  return {
    current_page: data.pageNumber ?? data.PageNumber ?? root.pageNumber ?? root.PageNumber ?? params.PageNumber,
    last_page: data.totalPages ?? data.TotalPages ?? root.totalPages ?? root.TotalPages ?? 1,
    per_page: data.pageSize ?? data.PageSize ?? root.pageSize ?? root.PageSize ?? params.PageSize,
    total: extractTotal(response, extractItems(response).length),
  }
}

export const buildPayload = (form = {}) => ({
  companyId: form.company_id ?? form.companyId ?? form.CompanyId ?? null,
  CompanyId: form.company_id ?? form.companyId ?? form.CompanyId ?? null,
  title: form.title || form.subject || '',
  tcdescription: form.terms_condition || form.tcdescription || '',
  subject: form.subject || '',
  topContent: form.top_content || form.topContent || '',
  bottomContent: form.bottom_text || form.bottomContent || '',
  signatureContent: form.signature || form.signatureContent || '',
  enclosureContent: form.enclosure || form.enclosureContent || '',
  isActive: String(form.status ?? form.isActive ?? '1') === '1' || form.isActive === true,
})

export const usePrcPurchaseOrderTcStore = defineStore('prcPurchaseOrderTc', {
  state: () => ({
    items: [],
    item: null,
    loading: false,
    submitting: false,
    total: 0,
    params: defaultParams(),
    companies: [],
    error: null,
    errors: {},
  }),

  getters: {
    filters: (state) => state.params,
    pagination: (state) => ({
      current_page: state.params.PageNumber,
      last_page: Math.max(Math.ceil((state.total || 0) / Number(state.params.PageSize || 10)), 1),
      per_page: state.params.PageSize,
      total: state.total,
    }),
  },

  actions: {
    clearErrors() {
      this.error = null
      this.errors = {}
    },

    async fetchItems(page = this.params.PageNumber) {
      this.loading = true
      this.clearErrors()
      this.params.PageNumber = page

      try {
        const res = await api.get(ENDPOINT, {
          params: compactParams(this.params),
        })
        const pageMeta = extractPageMeta(res, this.params)

        this.items = extractItems(res).map(normalizeItem)
        this.total = pageMeta.total
        this.params.PageNumber = pageMeta.current_page
        this.params.PageSize = pageMeta.per_page

        return this.items
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to load terms and conditions'
        throw error
      } finally {
        this.loading = false
      }
    },

    async createItem(form) {
      this.submitting = true
      this.clearErrors()

      try {
        const res = await api.post(ENDPOINT, buildPayload(form))
        this.item = normalizeItem(responseData(res))
        return this.item
      } catch (error) {
        this.errors = error.response?.data?.errors || {}
        this.error = error.response?.data?.message || 'Failed to create terms and conditions'
        throw error
      } finally {
        this.submitting = false
      }
    },

    async updateItem(id, form) {
      this.submitting = true
      this.clearErrors()

      try {
        const res = await api.patch(`${ENDPOINT}/${id}`, buildPayload(form))
        this.item = normalizeItem(responseData(res))
        return this.item
      } catch (error) {
        this.errors = error.response?.data?.errors || {}
        this.error = error.response?.data?.message || 'Failed to update terms and conditions'
        throw error
      } finally {
        this.submitting = false
      }
    },

    async deleteItem(id) {
      this.submitting = true
      this.clearErrors()

      try {
        await api.delete(`${ENDPOINT}/${id}`)
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to delete terms and conditions'
        throw error
      } finally {
        this.submitting = false
      }
    },

    async fetchCompanies(page = 1) {
      const res = await api.get('cmn-companies', {
        params: { PageNumber: page, PageSize: 500 },
      })
      const data = responseData(res)
      const companies = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : []

      this.companies = companies.map((company) => ({
        ...company,
        id: company.id ?? company.Id ?? company.companyId ?? company.CompanyId,
        name: company.name ?? company.Name ?? company.companyName ?? company.CompanyName ?? '',
      }))
      return this.companies
    },

    resetFilters() {
      const { PageSize } = this.params
      this.params = {
        ...defaultParams(),
        PageSize,
      }
    },
  },
})
