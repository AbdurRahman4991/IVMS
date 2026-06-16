import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'
import { getApiErrorMessage, getApiValidationErrors } from '@/utils/errorHandler'

const ENDPOINT = 'inv-item-groups'

const getDefaultFilters = () => ({
  SearchTerm: '',
  SortColumn: 'name',
  SortDirection: 'asc',
})

const buildFilterParams = (filters = {}) => {
  const params = {}

  Object.entries(filters).forEach(([key, value]) => {
    const isEmptyString = typeof value === 'string' && value.trim() === ''
    const isNullish = value === null || value === undefined

    if (!isEmptyString && !isNullish) {
      params[key] = value
    }
  })

  if (params.SortDirection) {
    params.SortDirection = String(params.SortDirection).toLowerCase()
  }

  return params
}

const cleanPayload = (payload = {}) => {
  const data = {}

  Object.entries(payload).forEach(([key, value]) => {
    const isEmptyString = typeof value === 'string' && value.trim() === ''
    const isNullish = value === null || value === undefined

    if (!isEmptyString && !isNullish) {
      data[key] = value
    }
  })

  return data
}

function normalizeStatus(status) {
  if (typeof status === 'boolean') return status ? '1' : '0'
  return String(status ?? '1') === '1' || String(status).toLowerCase() === 'true' ? '1' : '0'
}

const normalizeName = (value) => String(value ?? '').trim().replace(/\s+/g, ' ').toLowerCase()
const extractCompanyId = (item = {}) => item.company_id ?? item.companyId ?? item.CompanyId ?? item.cmnCompanyId ?? item.CmnCompanyId ?? item.business_id ?? item.businessId ?? null

function normalizeGroup(group = {}) {
  return {
    ...group,
    id: group.id ?? group.Id ?? null,
    name: group.name ?? group.Name ?? group.group_name ?? group.groupName ?? group.GroupName ?? '',
    category_id: group.category_id
      ?? group.categoryId
      ?? group.CategoryId
      ?? group.CategoryID
      ?? group.itemCategoryId
      ?? group.ItemCategoryId
      ?? group.invItemCategoryId
      ?? group.InvItemCategoryId
      ?? null,
    category_name: group.category_name
      ?? group.categoryName
      ?? group.CategoryName
      ?? group.itemCategoryName
      ?? group.ItemCategoryName
      ?? group.category?.name
      ?? group.category?.Name
      ?? '',
    address: group.address ?? '',
    phone: group.phone ?? group.contact ?? '',
    email: group.email ?? '',
    web: group.web ?? '',
    icon: group.icon ?? '',
    description: group.description ?? '',
    company_id: extractCompanyId(group),
    status: normalizeStatus(group.status ?? group.Status ?? group.active ?? group.isActive ?? group.IsActive),
    is_active: group.isActive ?? group.IsActive ?? group.active ?? group.status ?? group.Status ?? true,
    create_by: group.createBy ?? group.CreateBy ?? null,
    create_date: group.createDate ?? group.CreateDate ?? null,
    update_by: group.updateBy ?? group.UpdateBy ?? null,
    update_date: group.updateDate ?? group.UpdateDate ?? null,
  }
}

function extractCollection(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.data?.data)) return payload.data.data
  if (Array.isArray(payload?.groups?.data)) return payload.groups.data
  if (Array.isArray(payload?.items)) return payload.items
  if (Array.isArray(payload?.data?.items)) return payload.data.items
  if (Array.isArray(payload?.results)) return payload.results
  if (Array.isArray(payload?.groups)) return payload.groups
  return []
}

function extractPagination(payload, fallbackPerPage) {
  const source = payload?.groups && !Array.isArray(payload.groups)
    ? payload.groups
    : payload?.data?.data && !Array.isArray(payload.data.data)
    ? payload.data.data
    : payload?.data && !Array.isArray(payload.data)
      ? payload.data
      : payload

  return {
    current_page: Number(
      source?.current_page ?? source?.pageNumber ?? source?.page ?? source?.PageNumber ?? 1,
    ),
    last_page: Number(
      source?.last_page ?? source?.totalPages ?? source?.pageCount ?? source?.LastPage ?? 1,
    ),
    per_page: Number(
      source?.per_page ?? source?.pageSize ?? source?.PageSize ?? fallbackPerPage ?? 100,
    ),
    total: Number(source?.total ?? source?.totalCount ?? source?.TotalCount ?? 0),
  }
}

function extractEntity(payload) {
  return normalizeGroup(payload?.group ?? payload?.data ?? payload?.item ?? payload)
}

export const useItemGroupStore = defineStore('itemGroup', {
  state: () => ({
    groups: [],
    items_groups: [],
    loading: false,
    submitting: false,
    errors: {},
    error: null,
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 100,
      total: 0,
    },
    filters: getDefaultFilters(),
  }),

  actions: {
    setGroups(groups = []) {
      const normalized = groups.map(normalizeGroup)
      this.groups = normalized
      this.items_groups = normalized
    },

    clearErrors() {
      this.errors = {}
      this.error = null
    },

    async fetchItemGroups(page = 1) {
      this.loading = true
      this.clearErrors()

      const params = {
        PageNumber: page,
        PageSize: this.pagination.per_page,
        ...buildFilterParams(this.filters),
      }

      try {
        const res = await api.get(ENDPOINT, {
          params,
          skipCompanyContext: true,
        })
        this.setGroups(extractCollection(res.data).map(normalizeGroup))
        this.pagination = extractPagination(res.data, this.pagination.per_page)
        return this.groups
      } catch (err) {
        this.error = getApiErrorMessage(err, 'Failed to fetch item groups')
        toastr.error(this.error)
        throw err
      } finally {
        this.loading = false
      }
    },

    async fetchGroups(page = 1) {
      return this.fetchItemGroups(page)
    },

    goToPage(page) {
      if (page >= 1 && page <= this.pagination.last_page) {
        return this.fetchItemGroups(page)
      }
    },

    async getItemGroup(id) {
      this.clearErrors()
      try {
        const res = await api.get(`${ENDPOINT}/${id}`)
        return extractEntity(res.data)
      } catch (err) {
        this.error = getApiErrorMessage(err, 'Failed to load item group')
        toastr.error(this.error)
        throw err
      }
    },

    async itemGroupNameExists(name, excludeId = null, companyId = null) {
      const normalizedName = normalizeName(name)
      if (!normalizedName) return false

      const isSameGroupName = (item) => {
        const groupName = item?.name ?? item?.Name ?? item?.group_name ?? item?.groupName ?? item?.GroupName
        const sameName = normalizeName(groupName) === normalizedName
        const sameId = excludeId !== null && excludeId !== undefined && String(item?.id ?? item?.Id) === String(excludeId)
        const itemCompanyId = extractCompanyId(item)
        const sameCompany = !companyId || !itemCompanyId || String(itemCompanyId) === String(companyId)

        return sameName && sameCompany && !sameId
      }

      if (this.groups.some(isSameGroupName)) {
        return true
      }

      const params = {
        SearchTerm: name,
        PageNumber: 1,
        PageSize: 1000,
      }

      if (companyId) {
        params.CompanyId = companyId
      }

      try {
        const res = await api.get(ENDPOINT, {
          params,
          skipCompanyContext: true,
        })
        return extractCollection(res.data).some(isSameGroupName)
      } catch (err) {
        console.warn('Item group name check failed; allowing save to continue.', err)
        return false
      }
    },

    async addItemGroup(payload) {
      this.submitting = true
      this.clearErrors()

      try {
        const res = await api.post(ENDPOINT, cleanPayload(payload))
        const newGroup = extractEntity(res.data)
        this.setGroups([newGroup, ...this.groups])
        this.pagination.total += 1
        toastr.success('Item Group created successfully')
        return newGroup
      } catch (err) {
        this.errors = getApiValidationErrors(err) || {}
        this.error = getApiErrorMessage(err, 'Failed to create Item Group')
        toastr.error(this.error)
        throw err
      } finally {
        this.submitting = false
      }
    },

    async updateItemGroup(payload) {
      this.submitting = true
      this.clearErrors()

      try {
        const res = await api.patch(`${ENDPOINT}/${payload.id}`, cleanPayload(payload))
        const updatedGroup = extractEntity(res.data)
        const index = this.groups.findIndex((group) => group.id === payload.id)

        if (index !== -1) {
          const nextGroups = [...this.groups]
          nextGroups.splice(index, 1, updatedGroup)
          this.setGroups(nextGroups)
        } else {
          this.setGroups([updatedGroup, ...this.groups])
        }

        toastr.success('Item Group updated successfully')
        return updatedGroup
      } catch (err) {
        this.errors = getApiValidationErrors(err) || {}
        this.error = getApiErrorMessage(err, 'Failed to update Item Group')
        toastr.error(this.error)
        throw err
      } finally {
        this.submitting = false
      }
    },

    async deleteItemGroup(id) {
      this.submitting = true
      this.clearErrors()

      try {
        await api.delete(`${ENDPOINT}/${id}`)
        this.setGroups(this.groups.filter((group) => group.id !== id))
        this.pagination.total = Math.max((this.pagination.total || 1) - 1, 0)
        toastr.success('Item Group deleted successfully')
      } catch (err) {
        this.errors = getApiValidationErrors(err) || {}
        this.error = getApiErrorMessage(err, 'Failed to delete Item Group')
        toastr.error(this.error)
        throw err
      } finally {
        this.submitting = false
      }
    },

    resetFilters() {
      this.filters = getDefaultFilters()
    },
  },
})
