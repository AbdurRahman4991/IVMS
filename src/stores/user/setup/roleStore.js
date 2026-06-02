import { defineStore } from 'pinia'
import toastr from 'toastr'
import roleService from '@/services/roleService'

const truthy = (value) => value === true || value === 1 || value === '1' || value === 'true' || value === 'True'

const countActiveRolePermissions = (permissions = []) => {
  if (!Array.isArray(permissions)) return 0
  return permissions.filter(permission => {
    return truthy(permission.rp_add ?? permission.rpAdd ?? permission.canAdd)
      || truthy(permission.rp_ReadOnly ?? permission.rpReadOnly ?? permission.isReadOnly ?? permission.canRead ?? permission.readOnly)
      || truthy(permission.rp_Edit ?? permission.rpEdit ?? permission.canEdit)
      || truthy(permission.rp_Delete ?? permission.rpDelete ?? permission.canDelete)
      || truthy(permission.rp_Print ?? permission.rpPrint ?? permission.canPrint)
  }).length
}

const extractAssignedPermissionCount = (role = {}) => {
  const count = role.assignedPermissionCount
    ?? role.AssignedPermissionCount
    ?? role.permissionCount
    ?? role.PermissionCount
    ?? role.totalPermissionCount
    ?? role.TotalPermissionCount
    ?? role.rolePermissionCount
    ?? role.RolePermissionCount
    ?? role.permissionsCount
    ?? role.PermissionsCount

  return count !== null && count !== undefined ? Number(count) || 0 : null
}

const extractData = (response) => response?.data?.data || response?.data?.Data || response?.data || {}

const extractItems = (response) => {
  const root = response?.data || {}
  const data = root?.data || root?.Data

  if (Array.isArray(data?.items)) return data.items
  if (Array.isArray(data?.Items)) return data.Items
  if (Array.isArray(root?.items)) return root.items
  if (Array.isArray(root?.Items)) return root.Items
  if (Array.isArray(data)) return data
  if (Array.isArray(root)) return root

  return []
}

const extractPagination = (response, fallbackPerPage = 10) => {
  const root = response?.data || {}
  const data = extractData(response)
  const items = extractItems(response)

  const currentPage = Number(data.pageNumber ?? data.PageNumber ?? root.pageNumber ?? root.PageNumber ?? 1)
  const total = Number(data.totalCount ?? data.TotalCount ?? root.totalCount ?? root.TotalCount ?? items.length ?? 0)
  const perPage = Number((data.pageSize ?? data.PageSize ?? root.pageSize ?? root.PageSize ?? fallbackPerPage) || 10)
  const calculatedLastPage = Math.ceil(total / perPage) || 1
  const lastPage = Number(data.totalPages ?? data.TotalPages ?? root.totalPages ?? root.TotalPages ?? calculatedLastPage)

  return {
    current_page: currentPage,
    last_page: lastPage,
    per_page: perPage,
    total: total,
    has_previous_page: Boolean(data.hasPreviousPage ?? data.HasPreviousPage ?? root.hasPreviousPage ?? root.HasPreviousPage ?? (currentPage > 1)),
    has_next_page: Boolean(data.hasNextPage ?? data.HasNextPage ?? root.hasNextPage ?? root.HasNextPage ?? (currentPage < lastPage)),
  }
}

const normalizeRolePermission = (permission = {}) => ({
  id: permission.id ?? permission.rpId ?? permission.rolePermissionId ?? null,
  resourceId: permission.resourceId
    ?? permission.ResourceId
    ?? permission.resourceID
    ?? permission.rId
    ?? permission.RId
    ?? permission.rResourceId
    ?? permission.RResourceId
    ?? permission.resource_id
    ?? permission.permissionId
    ?? permission.resource?.rId
    ?? permission.resource?.id
    ?? permission.resource?.resourceId
    ?? null,
  resourceName: permission.resourceName
    ?? permission.ResourceName
    ?? permission.rResourceName
    ?? permission.RResourceName
    ?? permission.permissionName
    ?? permission.name
    ?? permission.Name
    ?? permission.resource?.rResourceName
    ?? permission.resource?.resourceName
    ?? permission.resource?.name
    ?? '',
  displayName: permission.displayName
    ?? permission.DisplayName
    ?? permission.rDisplayName
    ?? permission.RDisplayName
    ?? permission.permissionName
    ?? permission.name
    ?? permission.Name
    ?? permission.resource?.rDisplayName
    ?? permission.resource?.displayName
    ?? permission.resource?.name
    ?? '',
  rp_add: truthy(permission.rp_add ?? permission.rpAdd ?? permission.canAdd),
  rp_ReadOnly: truthy(permission.rp_ReadOnly ?? permission.rpReadOnly ?? permission.isReadOnly ?? permission.canRead ?? permission.readOnly),
  rp_Edit: truthy(permission.rp_Edit ?? permission.rpEdit ?? permission.canEdit),
  rp_Delete: truthy(permission.rp_Delete ?? permission.rpDelete ?? permission.canDelete),
  rp_Print: truthy(permission.rp_Print ?? permission.rpPrint ?? permission.canPrint),
})

const normalizeRole = (role = {}) => {
  const rolePermissions = role.rolePermissions || role.RolePermissions || role.permissions || role.Permissions || []
  const normalizedRolePermissions = Array.isArray(rolePermissions) ? rolePermissions.map(normalizeRolePermission) : []
  const backendAssignedCount = extractAssignedPermissionCount(role)

  return {
    ...role,
    id: role.id ?? role.roleId ?? role.RoleId ?? null,
    name: role.name ?? role.roleName ?? role.RoleName ?? '',
    companyId: role.companyId ?? role.CompanyId ?? role.cId ?? role.CId ?? null,
    companyName: role.companyName ?? role.CompanyName ?? role.company?.name ?? role.Company?.Name ?? '',
    rolePermissions: normalizedRolePermissions,
    assignedPermissionCount: normalizedRolePermissions.length > 0
      ? countActiveRolePermissions(normalizedRolePermissions)
      : backendAssignedCount ?? 0,
  }
}

const mapRolePermissionForApi = (permission = {}) => ({
  id: permission.id ?? null,
  resourceId: permission.resourceId ?? permission.rId ?? null,
  resourceName: permission.resourceName ?? permission.rResourceName ?? '',
  rp_add: !!permission.rp_add,
  rp_ReadOnly: !!permission.rp_ReadOnly,
  rp_Edit: !!permission.rp_Edit,
  rp_Delete: !!permission.rp_Delete,
  rp_Print: !!permission.rp_Print,
})

const buildRolePayload = (payload = {}) => ({
  name: payload.name,
  rolePermissions: (payload.rolePermissions || payload.permissions || [])
    .filter(permission => permission.rp_add || permission.rp_ReadOnly || permission.rp_Edit || permission.rp_Delete || permission.rp_Print)
    .map(mapRolePermissionForApi),
})

const defaultFilters = () => ({
  PageSize: 10,
  SearchTerm: '',
  SortColumn: 'id',
  SortDirection: 'desc',
  CompanyId: 0,
})

const cleanParams = (params = {}) => {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
  )
}

const getRoleSortValue = (role = {}, key = 'id') => {
  if (key === 'id') return role.id ?? role.roleId ?? role.RoleId ?? 0
  if (key === 'name') return role.name ?? role.roleName ?? role.RoleName ?? ''
  return role[key] ?? role[key.charAt(0).toUpperCase() + key.slice(1)] ?? ''
}

const sortRoles = (roles = [], sortColumn = 'id', sortDirection = 'desc') => {
  const column = sortColumn || 'id'
  const direction = String(sortDirection || 'desc').toLowerCase()

  return [...roles].sort((a, b) => {
    const result = String(getRoleSortValue(a, column) ?? '').localeCompare(
      String(getRoleSortValue(b, column) ?? ''),
      undefined,
      { numeric: true, sensitivity: 'base' },
    )

    return direction === 'desc' ? -result : result
  })
}

export const useRoleStore = defineStore('role', {
  state: () => ({
    roles: [],
    selectedRole: null,
    allPermissions: [],
    assignUsers: [],
    allUsers: [],
    loading: false,
    saving: false,
    error: null,
    filters: defaultFilters(),
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 10,
      total: 0,
      has_previous_page: false,
      has_next_page: false,
    },
  }),

  actions: {
    async fetchRoles(page = 1, extraParams = {}) {
      this.loading = true
      this.error = null
      try {
        const pageSize = Number(this.filters.PageSize || this.pagination.per_page || 10)
        this.pagination.per_page = pageSize

        const params = cleanParams({
          SearchTerm: this.filters.SearchTerm,
          SortColumn: this.filters.SortColumn,
          SortDirection: this.filters.SortDirection,
          CompanyId: Number(this.filters.CompanyId) || 0,
          PageNumber: page,
          PageSize: pageSize,
          ...extraParams,
        })
        const res = await roleService.getRoles(params)
        this.roles = sortRoles(
          extractItems(res).map(normalizeRole),
          this.filters.SortColumn,
          this.filters.SortDirection,
        )
        this.pagination = extractPagination(res, this.pagination.per_page)
        this.filters.PageSize = this.pagination.per_page
        this.allPermissions = res.data?.allPermissions || res.data?.data?.allPermissions || this.allPermissions
        this.allUsers = res.data?.allUsers || res.data?.data?.allUsers || this.allUsers
      } catch (err) {
        this.error = err.response?.data?.message || 'Failed to fetch roles'
        toastr.error(this.error)
        throw err
      } finally {
        this.loading = false
      }
    },

    async searchRoles(search = '') {
      this.filters.SearchTerm = search
      return this.fetchRoles(1)
    },

    async roleExists({ name = '', excludeId = null, companyId = null } = {}) {
      const normalizedName = String(name ?? '').trim().replace(/\s+/g, ' ').toLowerCase()
      if (!normalizedName) return false

      const isDuplicate = (role = {}) => {
        const sameId = excludeId !== null && excludeId !== undefined && String(role.id) === String(excludeId)
        const sameCompany = companyId ? String(role.companyId) === String(companyId) : true
        const sameName = String(role.name ?? '').trim().replace(/\s+/g, ' ').toLowerCase() === normalizedName

        return !sameId && sameName && sameCompany
      }

      if (this.roles.some(isDuplicate)) {
        return true
      }

      try {
        const res = await roleService.getRoles(
          cleanParams({
            SearchTerm: name,
            CompanyId: companyId,
            PageNumber: 1,
            PageSize: 1000,
          }),
          { skipCompanyContext: true },
        )

        return extractItems(res).map(normalizeRole).some(isDuplicate)
      } catch (error) {
        console.warn('Role uniqueness check failed; allowing save to continue.', error)
        return false
      }
    },

    async hydrateRolePermissionCounts() {
      const rolesToHydrate = this.roles.filter(role => role.id && (!Array.isArray(role.rolePermissions) || role.rolePermissions.length === 0))
      if (rolesToHydrate.length === 0) return

      await Promise.all(rolesToHydrate.map(async role => {
        try {
          const res = await roleService.getRole(role.id)
          const details = normalizeRole(extractData(res))
          const index = this.roles.findIndex(item => item.id === role.id)
          if (index !== -1) {
            this.roles.splice(index, 1, {
              ...this.roles[index],
              rolePermissions: details.rolePermissions,
              assignedPermissionCount: details.assignedPermissionCount,
            })
          }
        } catch {
          const index = this.roles.findIndex(item => item.id === role.id)
          if (index !== -1 && this.roles[index].assignedPermissionCount === undefined) {
            this.roles.splice(index, 1, {
              ...this.roles[index],
              assignedPermissionCount: 0,
            })
          }
        }
      }))
    },

    async fetchRole(id) {
      if (!id) return null
      this.loading = true
      this.error = null
      try {
        const res = await roleService.getRole(id)
        const role = normalizeRole(extractData(res))
        this.selectedRole = role
        const index = this.roles.findIndex(item => item.id === role.id)
        if (index !== -1) {
          this.roles.splice(index, 1, { ...this.roles[index], ...role })
        }
        return role
      } catch (err) {
        this.error = err.response?.data?.message || 'Failed to fetch role details'
        toastr.error(this.error)
        throw err
      } finally {
        this.loading = false
      }
    },

    goToPage(page) {
      if (page >= 1 && page <= this.pagination.last_page) {
        this.fetchRoles(page)
      }
    },

    resetFilters() {
      this.filters = defaultFilters()
      this.pagination.per_page = this.filters.PageSize
    },

    async fetchAssignUsers(roleId) {
      this.loading = true
      try {
        const res = await roleService.getRole(roleId)
        const role = normalizeRole(extractData(res))
        this.assignUsers = role.assignUsers || role.users || []
        return this.assignUsers
      } finally {
        this.loading = false
      }
    },

    async addRole(payload) {
      this.saving = true
      try {
        const res = await roleService.createRole(buildRolePayload(payload))
        const newRole = normalizeRole(extractData(res))
        if (newRole.id) this.roles.unshift(newRole)
        await this.fetchRoles(this.pagination.current_page)
        toastr.success('Role created successfully')
        return newRole
      } catch (err) {
        toastr.error(err.response?.data?.message || 'Failed to create role')
        throw err
      } finally {
        this.saving = false
      }
    },

    async updateRole(payload) {
      this.saving = true
      try {
        const res = await roleService.updateRole(payload.id, buildRolePayload(payload))
        const updatedRole = normalizeRole(extractData(res))
        const index = this.roles.findIndex(role => role.id === payload.id)
        if (index !== -1) {
          this.roles.splice(index, 1, updatedRole.id ? updatedRole : normalizeRole(payload))
        }
        await this.fetchRoles(this.pagination.current_page)
        toastr.success('Role updated successfully')
        return updatedRole
      } catch (err) {
        toastr.error(err.response?.data?.message || 'Update failed')
        throw err
      } finally {
        this.saving = false
      }
    },

    async deleteRole(id) {
      this.loading = true
      try {
        await roleService.deleteRole(id)
        this.roles = this.roles.filter(role => role.id !== id)
        toastr.success('Role deleted successfully')
      } catch (err) {
        toastr.error(err.response?.data?.message || 'Delete failed')
        throw err
      } finally {
        this.loading = false
      }
    },

    async syncRoleUsers(payload) {
      this.saving = true
      try {
        const res = await roleService.syncRoleUsers(payload)
        toastr.success('Role users synced successfully')
        return res.data
      } catch (err) {
        toastr.error(err.response?.data?.message || 'Failed to sync role users')
        throw err
      } finally {
        this.saving = false
      }
    },
  },
})
