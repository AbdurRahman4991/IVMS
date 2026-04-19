import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'

const ENDPOINT = 'cmn-groups'

function normalizeStatus(status) {
  if (typeof status === 'boolean') return status ? '1' : '0'
  return String(status ?? '1') === '1' ? '1' : '0'
}

function normalizeGroup(group = {}) {
  return {
    ...group,
    id: group.id ?? group.Id ?? null,
    code: group.code ?? group.group_code ?? group.groupCode ?? '',
    name: group.name ?? group.group_name ?? group.groupName ?? '',
    address: group.address ?? '',
    remarks: group.remarks ?? group.note ?? '',
    phone: group.phone ?? group.contact ?? '',
    email: group.email ?? '',
    web: group.web ?? '',
    icon: group.icon ?? '',
    description: group.description ?? '',
    status: normalizeStatus(group.status ?? group.active ?? group.isActive),
  }
}

function extractCollection(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.groups?.data)) return payload.groups.data
  if (Array.isArray(payload?.data?.data)) return payload.data.data
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.items)) return payload.items
  return []
}

function extractEntity(payload) {
  return normalizeGroup(payload?.group ?? payload?.data ?? payload?.item ?? payload)
}

function extractPagination(payload, fallbackPerPage) {
  const source = payload?.groups && !Array.isArray(payload.groups)
    ? payload.groups
    : payload?.data && !Array.isArray(payload.data)
      ? payload.data
      : payload

  return {
    current_page: Number(source?.current_page ?? source?.pageNumber ?? source?.page ?? 1),
    last_page: Number(source?.last_page ?? source?.totalPages ?? source?.pageCount ?? 1),
    per_page: Number(source?.per_page ?? source?.pageSize ?? fallbackPerPage ?? 100),
    total: Number(source?.total ?? source?.totalCount ?? 0),
  }
}

export const useCompanyGroupStore = defineStore('companyGroup', {
  state: () => ({
    groups: [],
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

      const params = {
        current_page: page,
        per_page: this.pagination.per_page,
        PageNumber: page,
        PageSize: this.pagination.per_page,
      }

      try {
        const res = await api.get(ENDPOINT, { params })
        this.setGroups(extractCollection(res.data))
        this.pagination = extractPagination(res.data, this.pagination.per_page)
        return this.groups
      } catch (err) {
        this.error = err.response?.data?.message || err.message || 'Failed to fetch company groups'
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

    async getGroup(id) {
      this.clearErrors()
      try {
        const res = await api.get(`${ENDPOINT}/${id}`)
        return extractEntity(res.data)
      } catch (err) {
        this.error = err.response?.data?.message || err.message || 'Failed to load company group'
        toastr.error(this.error)
        throw err
      }
    },

    async addGroup(payload) {
      this.submitting = true
      this.clearErrors()

      try {
        const res = await api.post(ENDPOINT, payload)
        const newGroup = extractEntity(res.data)
        this.setGroups([newGroup, ...this.groups])
        this.pagination.total += 1
        toastr.success('Company Group created successfully')
        return newGroup
      } catch (err) {
        this.errors = err.response?.data?.errors || {}
        this.error = err.response?.data?.message || err.message || 'Failed to create company group'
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
        const res = await api.patch(`${ENDPOINT}/${payload.id}`, payload)
        const updatedGroup = extractEntity(res.data)
        const index = this.groups.findIndex((group) => group.id === payload.id)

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
        this.errors = err.response?.data?.errors || {}
        this.error = err.response?.data?.message || err.message || 'Failed to update company group'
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
        this.errors = err.response?.data?.errors || {}
        this.error = err.response?.data?.message || err.message || 'Failed to delete company group'
        toastr.error(this.error)
        throw err
      } finally {
        this.submitting = false
      }
    },
  },
})
