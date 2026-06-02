<template>
  <div class="mob role-page !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <div>
          <h2 class="text-base font-bold text-gray-700 flex items-center gap-2 whitespace-nowrap">
            <el-icon><Lock /></el-icon> Role Management
          </h2>
        </div>

        <!-- Filters Form -->
        <el-form :inline="true" :model="roleStore.filters" size="small" class="role-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input
              v-model="roleStore.filters.SearchTerm"
              placeholder="Role name"
              clearable
              class="!w-44"
            />
          </el-form-item>

          <el-form-item label="Company" class="!mb-0">
            <el-select
              v-model="roleStore.filters.CompanyId"
              placeholder="All Companies"
              filterable
              clearable
              class="!w-44"
            >
              <el-option label="All" :value="0" />
              <el-option
                v-for="company in validCompanies"
                :key="getCompanyValue(company)"
                :label="company.name || company.companyName || 'N/A'"
                :value="getCompanyValue(company)"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="roleStore.filters.SortColumn" placeholder="Column" clearable class="!w-40">
              <el-option label="Role Name" value="name" />
              <el-option label="Created Date" value="createdDate" />
              <el-option label="Updated Date" value="updatedDate" />
            </el-select>
          </el-form-item>

          <el-form-item label="Order" class="!mb-0">
            <el-select v-model="roleStore.filters.SortDirection" placeholder="Order" clearable class="!w-28">
              <el-option label="Ascending" value="asc" />
              <el-option label="Descending" value="desc" />
            </el-select>
          </el-form-item>

          <el-form-item class="!mb-0">
            <el-tooltip content="Clear All Filters" placement="top">
              <el-button
                class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-3"
                @click="resetFilters"
              >
                Reset
              </el-button>
            </el-tooltip>
          </el-form-item>
        </el-form>
      </div>

      <!-- New Role Action Button -->
      <el-tooltip content="Create New Role" placement="top">
        <el-button
          v-can:add="'roleToolStripMenuItem'"
          class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold shadow-sm"
          @click="openRoleDialog()"
        >
          <el-icon class="mr-1"><Plus /></el-icon> New Role
        </el-button>
      </el-tooltip>
    </div>

    <!-- Small Stat Cards (made more compact too) -->
    <div class="grid grid-cols-2 gap-3 mb-3">
      <div class="bg-white border border-gray-200 rounded shadow-sm px-3 py-1.5 flex items-center gap-2">
        <div class="w-7 h-7 rounded bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 text-xs">
          <el-icon><UserFilled /></el-icon>
        </div>
        <div class="flex items-baseline gap-1.5">
          <span class="text-sm font-bold text-gray-800">{{ roleStore.pagination.total }}</span>
          <span class="text-[10px] font-semibold text-gray-500 uppercase">Total Roles</span>
        </div>
      </div>
      <div class="bg-white border border-gray-200 rounded shadow-sm px-3 py-1.5 flex items-center gap-2">
        <div class="w-7 h-7 rounded bg-green-50 border border-green-100 flex items-center justify-center text-green-700 text-xs">
          <el-icon><CircleCheck /></el-icon>
        </div>
        <div class="flex items-baseline gap-1.5">
          <span class="text-sm font-bold text-gray-800">{{ permissionRows.length }}</span>
          <span class="text-[10px] font-semibold text-gray-500 uppercase">Total Permissions</span>
        </div>
      </div>
    </div>

    <div v-loading="roleStore.loading" class="max-h-[calc(100vh-14.5em)] overflow-y-auto overflow-x-auto border border-gray-300 rounded shadow-sm bg-white">
      <table class="min-w-full border-collapse text-xs">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10 font-bold">
          <tr>
            <th class="th w-[60px] text-center">SL</th>
            <th class="th min-w-[200px]">Role Name</th>
            <th class="th min-w-[200px]">Company</th>
            <th class="th w-[150px] text-center">Assigned Permissions</th>
            <th class="th w-[140px] text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(role, index) in roles" :key="role.id || index" class="hover:bg-gray-50 border-b border-gray-200">
            <td class="td text-center">{{ (pagination.current_page - 1) * pagination.per_page + index + 1 }}</td>
            <td class="td">
              <div class="flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-blue-500"></span>
                <span class="font-bold text-gray-800">{{ role.name || 'N/A' }}</span>
              </div>
            </td>
            <td class="td">
              <span class="text-gray-700 font-medium">{{ getCompanyName(role.companyId) }}</span>
            </td>
            <td class="td text-center">
              <el-tag type="info" effect="light" round class="cursor-pointer" @click.stop="openRolePermissionModal(role)">
                {{ getAssignedCount(role) }} permissions
              </el-tag>
            </td>
            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <el-tooltip content="Edit Role Permissions" placement="top">
                  <el-button
                    v-can:edit="'roleToolStripMenuItem'"
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="openRoleDialog(role)"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Role" placement="top">
                  <el-button
                    v-can:delete="'roleToolStripMenuItem'"
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="confirmDelete(role)"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>
          <tr v-if="!roleStore.loading && roles.length === 0">
            <td colspan="5" class="td text-center text-gray-400 py-10 bg-gray-50">No roles found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="pagination.total > 0" class="mt-4 flex justify-end">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next, jumper"
        v-model:current-page="pagination.current_page"
        v-model:page-size="pagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        :total="pagination.total"
        @current-change="handlePageChange"
        @size-change="handlePageSizeChange"
      />
    </div>

    <el-dialog
      v-model="dialogVisible"
      width="95%"
      :style="{ maxWidth: '1120px' }"
      class="role-dialog"
      destroy-on-close
      :close-on-click-modal="false"
      :show-close="false"
    >
      <template #header>
        <div class="dialog-header">
          <div>
            <h3 class="text-lg font-bold text-gray-800 flex items-center gap-2">
              <el-icon class="text-blue-600"><Edit /></el-icon>
              {{ isEdit ? 'Edit Role Permission Mapping' : 'Create Role Permission Mapping' }}
            </h3>
            <p class="text-xs text-gray-500 mt-1">Permission Name | Add | ReadOnly | Edit | Delete | Print</p>
          </div>
          <el-tooltip content="Close" placement="top">
            <el-button circle class="!border-none hover:bg-gray-100" @click="closeDialog">
              <el-icon><Close /></el-icon>
            </el-button>
          </el-tooltip>
        </div>
      </template>

      <div v-loading="dialogLoading" class="permission-mapper">
        <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @submit.prevent>
          <div class="bg-[var(--form-header-bg)] border border-gray-300 rounded p-3 mb-3 flex flex-wrap gap-4">
            <el-form-item label="Role Name" prop="name" class="!mb-0 flex-1 min-w-[200px]">
              <el-input v-model="form.name" placeholder="Enter role name" clearable />
            </el-form-item>

            <el-form-item label="Company" prop="companyId" class="!mb-0 flex-1 min-w-[200px]">
              <el-select
                v-model="form.companyId"
                placeholder="Select company"
                class="w-full"
                filterable
                clearable
              >
                <el-option
                  v-for="company in validCompanies"
                  :key="getCompanyValue(company)"
                  :label="company.name || company.companyName || 'N/A'"
                  :value="getCompanyValue(company)"
                />
              </el-select>
            </el-form-item>
          </div>
        </el-form>

        <div class="mapping-toolbar">
          <el-input
            v-model="permissionSearch"
            :prefix-icon="Search"
            placeholder="Search permission name..."
            clearable
            class="!w-72"
          />
          <div class="text-xs font-semibold text-gray-500">
            Total Permissions: <span class="font-black text-blue-700">{{ permissionRows.length }}</span>
            <span class="mx-2 text-gray-300">|</span>
            Active Rows: <span class="font-black text-green-700">{{ selectedPermissionCount }}</span>
          </div>
        </div>

        <div class="permission-table-wrap border border-gray-300 rounded bg-white overflow-auto">
          <table class="min-w-full border-collapse text-xs permission-table">
            <thead class="sticky top-0 z-10 bg-[var(--table-header-bg)] text-[var(--table-header-color)]">
              <tr>
                <th class="map-th min-w-[260px] text-left">Permission Name</th>
                <th v-for="field in permissionFields" :key="field.key" class="map-th w-[120px] text-center">
                  <div class="flex flex-col items-center gap-1">
                    <span>{{ field.label }}</span>
                    <el-checkbox
                      :model-value="isColumnAllSelected(field.key)"
                      :indeterminate="isColumnIndeterminate(field.key)"
                      @change="value => toggleColumn(field.key, value)"
                    />
                  </div>
                </th>
                <th class="map-th w-[90px] text-center">All</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="permission in filteredPermissionRows" :key="permission.resourceId || permission.resourceName" class="hover:bg-blue-50/40">
                <td class="map-td">
                  <div class="font-bold text-gray-800">{{ permission.displayName }}</div>
                  <div class="text-[10px] text-gray-400 font-mono">{{ permission.resourceName }}</div>
                </td>
                <td v-for="field in permissionFields" :key="field.key" class="map-td text-center">
                  <el-switch
                    class="permission-switch"
                    :model-value="getPermissionFlag(permission, field.key)"
                    inline-prompt
                    active-text="Y"
                    inactive-text="N"
                    active-color="#16a34a"
                    inactive-color="#dc2626"
                    @change="value => setPermissionFlag(permission, field.key, value)"
                  />
                </td>
                <td class="map-td text-center">
                  <el-button
                    size="small"
                    class="!h-7 !px-2 !bg-gray-100 !text-gray-700 !border-none hover:!bg-blue-100 hover:!text-blue-700 font-bold"
                    @click="toggleRow(permission)"
                  >
                    {{ isRowAllSelected(permission) ? 'None' : 'All' }}
                  </el-button>
                </td>
              </tr>
              <tr v-if="filteredPermissionRows.length === 0">
                <td :colspan="permissionFields.length + 2" class="map-td text-center text-gray-400 py-8">No permissions found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <template #footer>
        <div class="flex flex-col sm:flex-row justify-between items-center gap-3 w-full">
          <div class="text-xs font-semibold text-gray-600 bg-blue-50 border border-blue-100 px-3 py-2 rounded w-full sm:w-auto text-center">
            Total {{ permissionRows.length }} permissions, active {{ selectedPermissionCount }} rows
          </div>
          <div class="flex gap-2 w-full sm:w-auto justify-end">
            <el-tooltip content="Cancel and Close" placement="top">
              <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] !border-none hover:opacity-90 font-bold px-6" @click="closeDialog">
                Cancel
              </el-button>
            </el-tooltip>
            <el-tooltip :content="isEdit ? 'Update Role' : 'Save Role'" placement="top">
              <el-button
                class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] !border-none hover:opacity-90 font-bold px-8 shadow-sm"
                :loading="roleStore.saving"
                @click="saveRole"
              >
                {{ isEdit ? 'Update' : 'Save' }}
              </el-button>
            </el-tooltip>
          </div>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      v-model="permissionDialogVisible"
      width="95%"
      :style="{ maxWidth: '1040px' }"
      class="role-dialog"
      destroy-on-close
      :close-on-click-modal="false"
      :show-close="false"
    >
      <template #header>
        <div class="dialog-header">
          <div>
            <h3 class="text-lg font-bold text-gray-800 flex items-center gap-2">
              <el-icon class="text-blue-600"><Lock /></el-icon>
              Assigned Permission List
            </h3>
            <p class="text-xs text-gray-500 mt-1">
              Role: <span class="font-bold text-gray-700">{{ permissionView.name || 'N/A' }}</span>
            </p>
          </div>
          <el-tooltip content="Close" placement="top">
            <el-button circle class="!border-none hover:bg-gray-100" @click="closePermissionDialog">
              <el-icon><Close /></el-icon>
            </el-button>
          </el-tooltip>
        </div>
      </template>

      <div v-loading="permissionDialogLoading" class="permission-mapper">
        <div class="bg-[var(--form-header-bg)] border border-gray-300 rounded p-3 mb-3">
          <div class="text-xs font-semibold text-gray-500">Role Name</div>
          <div class="text-base font-bold text-gray-800">{{ permissionView.name || 'N/A' }}</div>
        </div>

        <div class="mapping-toolbar">
          <el-input
            v-model="permissionViewSearch"
            :prefix-icon="Search"
            placeholder="Search permission name..."
            clearable
            class="!w-72"
          />
          <div class="text-xs font-semibold text-gray-500">
            Total Permissions: <span class="font-black text-blue-700">{{ assignedPermissionRows.length }}</span>
            <span class="mx-2 text-gray-300">|</span>
            Active Rows: <span class="font-black text-green-700">{{ assignedActiveCount }}</span>
          </div>
        </div>

        <div class="permission-table-wrap border border-gray-300 rounded bg-white overflow-auto">
          <table class="min-w-full border-collapse text-xs permission-table">
            <thead class="sticky top-0 z-10 bg-[var(--table-header-bg)] text-[var(--table-header-color)]">
              <tr>
                <th class="map-th min-w-[260px] text-left">Permission Name</th>
                <th v-for="field in permissionFields" :key="field.key" class="map-th w-[120px] text-center">
                  {{ field.label }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="permission in filteredAssignedPermissionRows" :key="permission.resourceId || permission.resourceName" class="hover:bg-blue-50/40">
                <td class="map-td">
                  <div class="font-bold text-gray-800">{{ permission.displayName }}</div>
                  <div class="text-[10px] text-gray-400 font-mono">{{ permission.resourceName }}</div>
                </td>
                <td v-for="field in permissionFields" :key="field.key" class="map-td text-center">
                  <el-switch
                    v-if="toBoolean(permission[field.key])"
                    class="permission-switch"
                    :model-value="true"
                    disabled
                    inline-prompt
                    active-text="Y"
                    inactive-text="N"
                    active-color="#16a34a"
                    inactive-color="#dc2626"
                  />
                  <span v-else class="text-gray-300 font-bold">-</span>
                </td>
              </tr>
              <tr v-if="filteredAssignedPermissionRows.length === 0">
                <td :colspan="permissionFields.length + 1" class="map-td text-center text-gray-400 py-8">
                  No assigned permissions found.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <template #footer>
        <div class="flex flex-col sm:flex-row justify-between items-center gap-3 w-full">
          <div class="text-xs font-semibold text-gray-600 bg-blue-50 border border-blue-100 px-3 py-2 rounded w-full sm:w-auto text-center">
            Total {{ assignedPermissionRows.length }} permissions, active {{ assignedActiveCount }} rows
          </div>
          <div class="flex gap-2 w-full sm:w-auto justify-end">
            <el-tooltip content="Close" placement="top">
              <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] !border-none hover:opacity-90 font-bold px-6" @click="closePermissionDialog">
                Close
              </el-button>
            </el-tooltip>
          </div>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { ElMessage, ElMessageBox } from 'element-plus'
import { CircleCheck, Close, Delete, Edit, Lock, Plus, Search, UserFilled } from '@element-plus/icons-vue'
import { useRoleStore } from '@/stores/user/setup/roleStore'
import { usePermissionStore } from '@/stores/user/setup/permissionStore'
import { useCompanyStore } from '@/stores/user/setup/companyStore'

const roleStore = useRoleStore()
const permissionStore = usePermissionStore()
const companyStore = useCompanyStore()
const { roles, pagination } = storeToRefs(roleStore)
const { companies } = storeToRefs(companyStore)

const validCompanies = computed(() => {
  return (companies.value || []).filter(company => getCompanyValue(company) > 0)
})

function getCompanyValue(company) {
  return Number(company?.id ?? company?.companyId ?? company?.cId ?? 0)
}

function getCompanyName(companyId) {
  const comp = validCompanies.value.find(c => getCompanyValue(c) === Number(companyId))
  return comp?.name || comp?.companyName || 'N/A'
}

function getCurrentCompanyId() {
  const companyId = Number(localStorage.getItem('companyId') || localStorage.getItem('selectedCompanyId') || 0)
  return Number.isFinite(companyId) && companyId > 0 ? companyId : null
}

const dialogVisible = ref(false)
const dialogLoading = ref(false)
const permissionDialogVisible = ref(false)
const permissionDialogLoading = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const permissionSearch = ref('')
const permissionViewSearch = ref('')
let liveSearchTimer = null

const form = reactive({
  id: null,
  name: '',
  companyId: null,
  rolePermissions: [],
})

const permissionView = reactive({
  id: null,
  name: '',
  rolePermissions: [],
})

const permissionFields = [
  { key: 'rp_add', label: 'Add' },
  { key: 'rp_ReadOnly', label: 'ReadOnly' },
  { key: 'rp_Edit', label: 'Edit' },
  { key: 'rp_Delete', label: 'Delete' },
  { key: 'rp_Print', label: 'Print' },
]

const rules = {
  name: [
    { required: true, message: 'Role name is required', trigger: 'blur' },
    { validator: validateUniqueRoleName, trigger: 'blur' }
  ],
  companyId: [{ required: true, message: 'Company is required', trigger: 'change' }],
}

async function validateUniqueRoleName(_rule, value, callback) {
  const name = String(value ?? '').trim()
  if (!name) {
    callback()
    return
  }

  try {
    const exists = await roleStore.roleExists({
      name,
      excludeId: isEdit.value ? form.id : null,
      companyId: form.companyId,
    })
    if (exists) callback(new Error('Role name already exists for this company'))
    else callback()
  } catch (error) {
    console.warn('Role name uniqueness validation failed; allowing save to continue.', error)
    callback()
  }
}

const permissionRows = computed(() => {
  const rows = permissionStore.resources.map(normalizeResource)
  const existingKeys = new Set(rows.map(getPermissionKey))

  form.rolePermissions.forEach(permission => {
    const row = normalizeResource(permission)
    const key = getPermissionKey(row)
    if (!existingKeys.has(key)) {
      rows.push(row)
      existingKeys.add(key)
    }
  })

  return rows
})

function getPermissionDisplayText(permission = {}) {
  return String(permission.displayName || permission.resourceName || '').toLowerCase()
}

const filteredPermissionRows = computed(() => {
  const search = permissionSearch.value.trim().toLowerCase()
  if (!search) return permissionRows.value
  return permissionRows.value.filter(permission => {
    return permission.displayName.toLowerCase().includes(search) || permission.resourceName.toLowerCase().includes(search)
  })
})

const selectedPermissionCount = computed(() => {
  return form.rolePermissions.filter(hasAnyPermissionFlag).length
})

const assignedPermissionRows = computed(() => {
  return permissionView.rolePermissions
    .map(normalizePermissionRow)
    .filter(hasAnyPermissionFlag)
    .sort((a, b) => getPermissionDisplayText(a).localeCompare(getPermissionDisplayText(b)))
})

const filteredAssignedPermissionRows = computed(() => {
  const search = permissionViewSearch.value.trim().toLowerCase()
  if (!search) return assignedPermissionRows.value
  return assignedPermissionRows.value.filter(permission => {
    return permission.displayName.toLowerCase().includes(search) || permission.resourceName.toLowerCase().includes(search)
  })
})

const assignedActiveCount = computed(() => {
  return assignedPermissionRows.value.length
})

function toBoolean(value) {
  return value === true || value === 1 || value === '1' || value === 'true' || value === 'True'
}

function getPermissionFieldValue(permission = {}, field) {
  if (!permission) return false

  const fallbackKeys = {
    rp_add: ['rp_add', 'rpAdd', 'RPAdd', 'canAdd', 'CanAdd'],
    rp_ReadOnly: ['rp_ReadOnly', 'rpReadOnly', 'RPReadOnly', 'isReadOnly', 'readOnly', 'canRead', 'CanRead'],
    rp_Edit: ['rp_Edit', 'rpEdit', 'RPEdit', 'canEdit', 'CanEdit'],
    rp_Delete: ['rp_Delete', 'rpDelete', 'RPDelete', 'canDelete', 'CanDelete'],
    rp_Print: ['rp_Print', 'rpPrint', 'RPPrint', 'canPrint', 'CanPrint'],
  }

  const keys = fallbackKeys[field] || [field]
  const key = keys.find(item => permission[item] !== undefined && permission[item] !== null)
  return key ? permission[key] : false
}

function normalizeResource(resource = {}) {
  const nestedResource = resource.resource
    ?? resource.Resource
    ?? resource.permission
    ?? resource.Permission
    ?? resource.resourceInfo
    ?? resource.ResourceInfo
    ?? {}

  return {
    resourceId: resource.rId
      ?? resource.RId
      ?? resource.id
      ?? resource.Id
      ?? resource.resourceId
      ?? resource.ResourceId
      ?? resource.rResourceId
      ?? resource.RResourceId
      ?? resource.permissionId
      ?? resource.PermissionId
      ?? nestedResource.rId
      ?? nestedResource.RId
      ?? nestedResource.id
      ?? nestedResource.Id
      ?? nestedResource.resourceId
      ?? nestedResource.ResourceId
      ?? null,
    resourceName: resource.rResourceName
      ?? resource.RResourceName
      ?? resource.resourceName
      ?? resource.ResourceName
      ?? resource.name
      ?? resource.Name
      ?? resource.permissionName
      ?? resource.PermissionName
      ?? nestedResource.rResourceName
      ?? nestedResource.RResourceName
      ?? nestedResource.resourceName
      ?? nestedResource.ResourceName
      ?? nestedResource.name
      ?? nestedResource.Name
      ?? '',
    displayName: resource.rDisplayName
      ?? resource.RDisplayName
      ?? resource.displayName
      ?? resource.DisplayName
      ?? resource.permissionDisplayName
      ?? resource.PermissionDisplayName
      ?? resource.permissionName
      ?? resource.PermissionName
      ?? nestedResource.rDisplayName
      ?? nestedResource.RDisplayName
      ?? nestedResource.displayName
      ?? nestedResource.DisplayName
      ?? nestedResource.rResourceName
      ?? nestedResource.RResourceName
      ?? nestedResource.resourceName
      ?? nestedResource.ResourceName
      ?? nestedResource.name
      ?? nestedResource.Name
      ?? resource.rResourceName
      ?? resource.resourceName
      ?? resource.name
      ?? '',
  }
}

function normalizePermissionRow(permission = {}) {
  const resource = findPermissionResource(permission)
  const normalized = normalizeResource({
    ...permission,
    resourceId: permission.resourceId ?? resource.resourceId,
    resourceName: permission.name || permission.Name || permission.resourceName || resource.resourceName,
    displayName: permission.name || permission.Name || permission.displayName || resource.displayName || permission.resourceName || resource.resourceName,
  })
  const permissionName = normalized.displayName || normalized.resourceName || permission.name || permission.Name

  return {
    ...normalized,
    displayName: permissionName || (normalized.resourceId ? `Permission #${normalized.resourceId}` : 'N/A'),
    id: permission.id ?? null,
    rp_add: toBoolean(getPermissionFieldValue(permission, 'rp_add')),
    rp_ReadOnly: toBoolean(getPermissionFieldValue(permission, 'rp_ReadOnly')),
    rp_Edit: toBoolean(getPermissionFieldValue(permission, 'rp_Edit')),
    rp_Delete: toBoolean(getPermissionFieldValue(permission, 'rp_Delete')),
    rp_Print: toBoolean(getPermissionFieldValue(permission, 'rp_Print')),
  }
}

function findPermissionResource(permission = {}) {
  const permissionResource = normalizeResource(permission)
  return permissionStore.resources
    .map(normalizeResource)
    .find(resource => {
      return (permissionResource.resourceId != null && String(resource.resourceId) === String(permissionResource.resourceId))
        || (permissionResource.resourceName && resource.resourceName === permissionResource.resourceName)
    }) || {}
}

function getPermissionKey(permission = {}) {
  return permission.resourceId != null ? `id:${permission.resourceId}` : `name:${permission.resourceName}`
}

function getRolePermission(permission = {}) {
  const key = getPermissionKey(permission)
  return form.rolePermissions.find(item => {
    const itemKey = item.resourceId != null ? `id:${item.resourceId}` : `name:${item.resourceName}`
    return itemKey === key || (item.resourceName && item.resourceName === permission.resourceName)
  })
}

function ensureRolePermission(permission = {}) {
  let rolePermission = getRolePermission(permission)
  if (!rolePermission) {
    rolePermission = {
      id: null,
      resourceId: permission.resourceId,
      resourceName: permission.resourceName,
      displayName: permission.displayName,
      rp_add: false,
      rp_ReadOnly: false,
      rp_Edit: false,
      rp_Delete: false,
      rp_Print: false,
    }
    form.rolePermissions.push(rolePermission)
  }
  return rolePermission
}

function hasAnyPermissionFlag(permission = {}) {
  return permissionFields.some(field => toBoolean(getPermissionFieldValue(permission, field.key)))
}

function getPermissionFlag(permission, field) {
  return toBoolean(getPermissionFieldValue(getRolePermission(permission), field))
}

function setPermissionFlag(permission, field, value) {
  const rolePermission = ensureRolePermission(permission)
  rolePermission[field] = !!value
}

function isRowAllSelected(permission) {
  const rolePermission = getRolePermission(permission)
  return !!rolePermission && permissionFields.every(field => rolePermission[field.key] === true)
}

function toggleRow(permission) {
  const target = !isRowAllSelected(permission)
  const rolePermission = ensureRolePermission(permission)
  permissionFields.forEach(field => {
    rolePermission[field.key] = target
  })
}

function isColumnAllSelected(field) {
  if (filteredPermissionRows.value.length === 0) return false
  return filteredPermissionRows.value.every(permission => getPermissionFlag(permission, field))
}

function isColumnIndeterminate(field) {
  const selected = filteredPermissionRows.value.filter(permission => getPermissionFlag(permission, field)).length
  return selected > 0 && selected < filteredPermissionRows.value.length
}

function toggleColumn(field, value) {
  filteredPermissionRows.value.forEach(permission => {
    setPermissionFlag(permission, field, value)
  })
}

function getAssignedCount(role = {}) {
  const backendCount = role.assignedPermissionCount
    ?? role.AssignedPermissionCount
    ?? role.permissionCount
    ?? role.PermissionCount
    ?? role.totalPermissionCount
    ?? role.TotalPermissionCount
    ?? role.rolePermissionCount
    ?? role.RolePermissionCount
    ?? role.permissionsCount
    ?? role.PermissionsCount

  if (backendCount !== null && backendCount !== undefined) return Number(backendCount) || 0

  const permissions = role.rolePermissions || role.permissions || role.RolePermissions || role.Permissions || []
  if (Array.isArray(permissions) && permissions.length > 0) return permissions.filter(hasAnyPermissionFlag).length

  return 0
}

function resetForm() {
  form.id = null
  form.name = ''
  form.companyId = null
  form.rolePermissions = []
  permissionSearch.value = ''
  formRef.value?.clearValidate?.()
}

function resetPermissionView() {
  permissionView.id = null
  permissionView.name = ''
  permissionView.rolePermissions = []
  permissionViewSearch.value = ''
}

function mergeRolePermissions(rolePermissions = []) {
  form.rolePermissions = rolePermissions.map(permission => ({
    id: permission.id ?? null,
    resourceId: permission.resourceId ?? null,
    resourceName: permission.resourceName ?? '',
    displayName: permission.displayName ?? '',
    rp_add: toBoolean(permission.rp_add),
    rp_ReadOnly: toBoolean(permission.rp_ReadOnly),
    rp_Edit: toBoolean(permission.rp_Edit),
    rp_Delete: toBoolean(permission.rp_Delete),
    rp_Print: toBoolean(permission.rp_Print),
  }))
}

function fillRoleForm(details = {}) {
  form.id = details.id
  form.name = details.name
  form.companyId = details.companyId ?? getCurrentCompanyId()
  mergeRolePermissions(details.rolePermissions || [])
}

async function ensurePermissionsLoaded() {
  if (permissionStore.resources.length > 0) return
  permissionStore.pagination.per_page = 1000
  await permissionStore.fetchResources(1)
}

async function openRolePermissionModal(role = {}) {
  if (!role?.id) return

  resetPermissionView()
  permissionDialogVisible.value = true
  permissionDialogLoading.value = true

  try {
    await ensurePermissionsLoaded()
    const details = await roleStore.fetchRole(role.id)
    permissionView.id = details.id
    permissionView.name = details.name
    permissionView.rolePermissions = details.rolePermissions || []
  } finally {
    permissionDialogLoading.value = false
  }
}

async function openRoleDialog(role = null) {
  resetForm()
  dialogVisible.value = true
  dialogLoading.value = true

  try {
    await ensurePermissionsLoaded()
    if (role?.id) {
      isEdit.value = true
      const details = await roleStore.fetchRole(role.id)
      fillRoleForm(details)
    } else {
      isEdit.value = false
      form.companyId = getCurrentCompanyId()
    }
  } finally {
    dialogLoading.value = false
  }
}

function closeDialog() {
  dialogVisible.value = false
  resetForm()
}

function closePermissionDialog() {
  permissionDialogVisible.value = false
  resetPermissionView()
}

async function saveRole() {
  const valid = await formRef.value?.validate?.().catch(() => false)
  if (!valid) return

  const payload = {
    id: form.id,
    name: form.name,
    companyId: form.companyId,
    rolePermissions: form.rolePermissions.filter(hasAnyPermissionFlag),
  }

  if (isEdit.value) {
    await roleStore.updateRole(payload)
    ElMessage.success('Role updated successfully')
  } else {
    await roleStore.addRole(payload)
    ElMessage.success('Role created successfully')
  }

  closeDialog()
}

async function confirmDelete(role = {}) {
  if (!role.id) return

  try {
    await ElMessageBox.confirm(`Are you sure to delete role "${role.name}"?`, 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await roleStore.deleteRole(role.id)
    ElMessage.success('Role deleted successfully')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}

function handlePageChange(page) {
  roleStore.fetchRoles(page)
}

function handlePageSizeChange(size) {
  roleStore.filters.PageSize = size
}

function resetFilters() {
  roleStore.resetFilters()
  roleStore.fetchRoles(1)
}

onMounted(async () => {
  companyStore.pagination.per_page = 1000
  await Promise.all([
    roleStore.fetchRoles(1),
    ensurePermissionsLoaded(),
    companyStore.fetchCompanies(1),
  ])
})

onBeforeUnmount(() => {
  clearTimeout(liveSearchTimer)
})

watch(
  () => ({ ...roleStore.filters }),
  () => {
    clearTimeout(liveSearchTimer)
    liveSearchTimer = setTimeout(() => {
      roleStore.fetchRoles(1)
    }, 350)
  },
  { deep: true }
)
</script>

<style scoped>
.role-page {
  background-color: #f9fafb;
  min-height: 100vh;
  padding: 1rem;
}

.th {
  border: 1px solid #1e40af;
  padding: 0.5rem;
  text-align: left;
  white-space: nowrap;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
}

.td {
  padding: 0.5rem;
  white-space: nowrap;
}

.role-filter-form :deep(.el-form-item) {
  margin-right: 8px;
  margin-bottom: 0 !important;
}

.role-filter-form :deep(.el-form-item__label) {
  padding-right: 4px;
  font-size: 12px;
  font-weight: 600;
}

.role-dialog :deep(.el-dialog__header) {
  padding: 0;
}

.role-dialog :deep(.el-dialog__body) {
  padding: 0.75rem 1rem;
}

.role-dialog :deep(.el-dialog__footer) {
  padding: 0.75rem 1rem 1rem;
}

.dialog-header {
  padding: 1rem;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
}

.permission-mapper {
  min-height: 520px;
}

.mapping-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.permission-table-wrap {
  max-height: 460px;
}

.map-th {
  border: 1px solid #1e40af;
  border-right: 1px solid #93c5fd;
  border-bottom: 1px solid #1e3a8a;
  padding: 0.35rem 0.5rem;
  font-weight: 900;
  white-space: nowrap;
}

.map-th:first-child {
  border-left: 1px solid #1e3a8a;
}

.map-th:last-child {
  border-right: 1px solid #1e3a8a;
}

.map-td {
  border: 1px solid #e5e7eb;
  padding: 0.35rem 0.5rem;
  white-space: nowrap;
}

.permission-switch :deep(.el-switch__core) {
  min-width: 46px;
  border-color: transparent;
  box-shadow: inset 0 1px 2px rgb(0 0 0 / 0.18);
}

.permission-switch :deep(.el-switch__inner) {
  font-size: 10px;
  font-weight: 900;
  color: #ffffff;
}

.permission-switch :deep(.el-switch__action) {
  box-shadow: 0 1px 3px rgb(0 0 0 / 0.22);
}

@media (max-width: 768px) {
  .role-dialog :deep(.el-dialog) {
    width: 96vw !important;
    max-width: 96vw !important;
    margin: 2vh auto !important;
    max-height: 96vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .role-dialog :deep(.el-dialog__body) {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 0.75rem;
  }

  .role-dialog :deep(.el-dialog__footer) {
    padding: 0.75rem;
  }

  .dialog-header {
    padding: 0.75rem;
    align-items: flex-start;
  }

  .dialog-header h3 {
    font-size: 0.95rem;
    line-height: 1.25rem;
  }

  .permission-mapper {
    min-height: auto;
  }

  .mapping-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .mapping-toolbar :deep(.el-input) {
    width: 100% !important;
  }

  .permission-table-wrap {
    max-height: 56vh;
    overflow: auto;
  }

  .permission-table {
    min-width: 860px;
  }
}

@media (max-width: 480px) {
  .role-dialog :deep(.el-dialog) {
    width: 98vw !important;
    max-width: 98vw !important;
    margin: 1vh auto !important;
    max-height: 98vh;
  }

  .role-dialog :deep(.el-dialog__body),
  .role-dialog :deep(.el-dialog__footer),
  .dialog-header {
    padding: 0.65rem;
  }

  .role-dialog :deep(.el-dialog__footer .el-button) {
    flex: 1;
    min-width: 0;
  }

  .permission-table-wrap {
    max-height: 58vh;
  }

  .permission-table {
    min-width: 820px;
  }
}
</style>
