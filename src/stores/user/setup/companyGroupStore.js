import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'

const ENDPOINT = 'cmn-groups'

function normalizeStatus(status) {
  if (typeof status === 'boolean') return status ? '1' : '0'
  const value = String(status ?? '1').toLowerCase()
  return value === '1' || value === 'true' || value === 'active' ? '1' : '0'
}

function normalizeGroup(group = {}) {
  return {
    ...group,
    id: group.id ?? group.Id ?? null,
    code: group.code ?? group.Code ?? group.shortName ?? group.ShortName ?? group.group_code ?? group.groupCode ?? group.GroupCode ?? '',
    name: group.name ?? group.Name ?? group.group_name ?? group.groupName ?? group.GroupName ?? '',
    address: group.address ?? group.Address ?? '',
    remarks: group.remarks ?? group.Remarks ?? group.note ?? group.Note ?? '',
    phone: group.phone ?? group.Phone ?? group.contact ?? group.Contact ?? group.contactNo ?? group.ContactNo ?? '',
    email: group.email ?? group.Email ?? '',
    web: group.web ?? group.Web ?? group.website ?? group.Website ?? '',
    icon: group.icon ?? group.Icon ?? group.logo ?? group.Logo ?? '',
    description: group.description ?? group.Description ?? '',
    status: normalizeStatus(group.status ?? group.Status ?? group.active ?? group.Active ?? group.isActive ?? group.IsActive),
  }
}

function buildGroupPayload(payload = {}) {
  const body = {
    name: String(payload.name ?? '').trim(),
    address: String(payload.address ?? '').trim() || null,
    contactNo: String(payload.contactNo ?? payload.phone ?? '').trim() || null,
    email: String(payload.email ?? '').trim() || null,
    logo: payload.logo ?? payload.icon ?? null,
    remarks: String(payload.remarks ?? payload.description ?? '').trim() || null,
    web: String(payload.web ?? '').trim() || null,
  }

  const shortName = String(payload.shortName ?? payload.code ?? '').trim()
  const description = String(payload.description ?? '').trim()

  if (shortName) body.shortName = shortName
  if (description) body.description = description
  if (payload.status !== undefined && payload.status !== null) {
    body.status = normalizeStatus(payload.status) === '1'
  }

  return Object.fromEntries(
    Object.entries(body).filter(([, value]) => value !== undefined)
  )
}

function unwrapPayload(payload) {
  return payload?.data ?? payload?.Data ?? payload ?? {}
}

function extractCollection(payload) {
  const data = unwrapPayload(payload)

  if (Array.isArray(payload)) return payload
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.items)) return data.items
  if (Array.isArray(data?.Items)) return data.Items
  if (Array.isArray(payload?.groups?.data)) return payload.groups.data
  if (Array.isArray(payload?.data?.data)) return payload.data.data
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.items)) return payload.items
  if (Array.isArray(payload?.Items)) return payload.Items
  return []
}

function extractEntity(payload) {
  const data = unwrapPayload(payload)
  return normalizeGroup(data?.group ?? data?.Group ?? data?.item ?? data?.Item ?? data)
}

function extractPagination(payload, fallbackPerPage) {
  const data = unwrapPayload(payload)
  let source = data && !Array.isArray(data) ? data : payload

  if (data?.groups && !Array.isArray(data.groups)) {
    source = data.groups
  } else if (payload?.groups && !Array.isArray(payload.groups)) {
    source = payload.groups
  }

  return {
    current_page: Number(source?.current_page ?? source?.currentPage ?? source?.pageNumber ?? source?.PageNumber ?? source?.page ?? 1),
    last_page: Number(source?.last_page ?? source?.lastPage ?? source?.totalPages ?? source?.TotalPages ?? source?.pageCount ?? 1),
    per_page: Number(source?.per_page ?? source?.perPage ?? source?.pageSize ?? source?.PageSize ?? fallbackPerPage ?? 100),
    total: Number(source?.total ?? source?.totalCount ?? source?.TotalCount ?? extractCollection(payload).length ?? 0),
    has_previous_page: Boolean(source?.hasPreviousPage ?? source?.HasPreviousPage ?? false),
    has_next_page: Boolean(source?.hasNextPage ?? source?.HasNextPage ?? false),
  }
}

function extractErrors(err) {
  return err.response?.data?.validationErrors
    ?? err.response?.data?.ValidationErrors
    ?? err.response?.data?.errors
    ?? err.response?.data?.Errors
    ?? {}
}

function extractErrorMessage(err, fallback) {
  return err.response?.data?.message
    ?? err.response?.data?.Message
    ?? err.message
    ?? fallback
}

function defaultFilters() {
  return {
    SearchTerm: '',
    SortColumn: '',
    SortDirection: '',
  }
}

function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
  )
}

export const useCompanyGroupStore = defineStore('companyGroup', {
  state: () => ({
    groups: [],
    loading: false,
    submitting: false,
    errors: {},
    error: null,
    filters: defaultFilters(),
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 100,
      total: 0,
      has_previous_page: false,
      has_next_page: false,
    },
  }),

  actions: {
    setGroups(groups = []) {
      this.groups = groups.map(normalizeGroup)
    },

    clearErrors() {
      this.errors = {}
      this.error = null
    },

    async fetchGroups(page = 1) {
      this.loading = true
      this.clearErrors()

      const params = cleanParams({
        current_page: page,
        per_page: this.pagination.per_page,
        PageNumber: page,
        PageSize: this.pagination.per_page,
        ...this.filters,
      })

      try {
        const res = await api.get(ENDPOINT, { params })
        this.setGroups(extractCollection(res.data))
        this.pagination = extractPagination(res.data, this.pagination.per_page)
        return this.groups
      } catch (err) {
        this.error = extractErrorMessage(err, 'Failed to fetch company groups')
        toastr.error(this.error)
        throw err
      } finally {
        this.loading = false
      }
    },

    goToPage(page) {
      if (page >= 1 && page <= this.pagination.last_page) {
        return this.fetchGroups(page)
      }
    },

    resetFilters() {
      Object.assign(this.filters, defaultFilters())
    },

    async getGroup(id) {
      this.clearErrors()
      try {
        const res = await api.get(`${ENDPOINT}/${id}`)
        return extractEntity(res.data)
      } catch (err) {
        this.error = extractErrorMessage(err, 'Failed to load company group')
        toastr.error(this.error)
        throw err
      }
    },

    async addGroup(payload) {
      this.submitting = true
      this.clearErrors()

      try {
        const res = await api.post(ENDPOINT, buildGroupPayload(payload))
        const newGroup = extractEntity(res.data)
        if (newGroup.id || newGroup.name) {
          this.setGroups([newGroup, ...this.groups])
        }
        this.pagination.total += 1
        toastr.success('Company Group created successfully')
        return newGroup
      } catch (err) {
        this.errors = extractErrors(err)
        this.error = extractErrorMessage(err, 'Failed to create company group')
        toastr.error(this.error)
        throw err
      } finally {
        this.submitting = false
      }
    },

    async updateGroup(payload) {
      this.submitting = true
      this.clearErrors()

      try {
        const { id } = payload
        const body = buildGroupPayload(payload)
        const res = await api.patch(`${ENDPOINT}/${id}`, body)
        const responseGroup = extractEntity(res.data)
        const updatedGroup = responseGroup.id || responseGroup.name
          ? { ...normalizeGroup(body), ...responseGroup, id: responseGroup.id ?? id }
          : { ...normalizeGroup(body), id }
        const index = this.groups.findIndex((group) => String(group.id) === String(id))

        if (index !== -1) {
          const nextGroups = [...this.groups]
          nextGroups.splice(index, 1, updatedGroup)
          this.setGroups(nextGroups)
        } else {
          this.setGroups([updatedGroup, ...this.groups])
        }

        toastr.success('Company Group updated successfully')
        return updatedGroup
      } catch (err) {
        this.errors = extractErrors(err)
        this.error = extractErrorMessage(err, 'Failed to update company group')
        toastr.error(this.error)
        throw err
      } finally {
        this.submitting = false
      }
    },

    async deleteGroup(id) {
      this.submitting = true
      this.clearErrors()

      try {
        await api.delete(`${ENDPOINT}/${id}`)
        this.setGroups(this.groups.filter((group) => group.id !== id))
        this.pagination.total = Math.max((this.pagination.total || 1) - 1, 0)
        toastr.success('Company Group deleted successfully')
      } catch (err) {
        this.errors = extractErrors(err)
        this.error = extractErrorMessage(err, 'Failed to delete company group')
        toastr.error(this.error)
        throw err
      } finally {
        this.submitting = false
      }
    },
  },
})
