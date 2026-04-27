<template>
  <div class="mob">
    <section class="toolbar-shell">
      <div class="toolbar-grid">
        <!-- <div class="filter-panel">
          <div class="filter-head">
            <div class="filter-label">Filter Users</div>
            <span class="filter-badge">Quick Actions</span>
          </div>
          <div class="filter-host">
            <UserFilterComponent ref="filterComponentRef" @update:selected="onSelectedItem" />
          </div>
        </div> -->

        <div class="action-panel">
          <el-tooltip :content="'Add New ' + title" placement="top">
            <el-button
              class="toolbar-btn !bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold"
              @click="openModal()"
              v-can="'userInfoToolStripMenuItem'"
            >
              + Add {{ title }}
            </el-button>
          </el-tooltip>

          <el-tooltip content="Download Excel" placement="top">
            <el-button
              class="toolbar-btn !bg-[var(--success-btn-bg)] !text-[var(--success-btn-color)] border-none hover:opacity-90 font-bold"
              @click="downloadExcel"
            >
              <el-icon class="mr-1.5"><Download /></el-icon>
              Excel
            </el-button>
          </el-tooltip>

          <el-tooltip content="Print PDF" placement="top">
            <el-button
              class="toolbar-btn !bg-[var(--warning-btn-bg)] !text-[var(--warning-btn-color)] border-none hover:opacity-90 font-bold"
              @click="printPdf"
            >
              <el-icon class="mr-1.5"><Printer /></el-icon>
              PDF
            </el-button>
          </el-tooltip>

          <el-tooltip :content="'Show ' + (isActiveUser ? 'Inactive' : 'Active') + ' Users'" placement="top">
            <el-button
              :style="{ backgroundColor: isActiveUser ? 'var(--success-btn-bg)' : 'var(--warning-btn-bg)' }"
              class="toolbar-btn !text-white border-none hover:opacity-90 font-bold"
              @click="toggleActiveUser"
            >
              <el-icon v-if="isActiveUser" class="mr-1.5"><Check /></el-icon>
              {{ isActiveUser ? 'Active User' : 'Inactive User' }}
            </el-button>
          </el-tooltip>

          <el-tooltip content="Refresh Data" placement="top">
            <el-button
              @click="refreshData"
              :loading="store.loading"
              class="toolbar-btn !bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] border-none hover:opacity-90 font-bold"
            >
              {{ store.loading ? 'Refreshing...' : 'Refresh' }}
            </el-button>
          </el-tooltip>
        </div>
      </div>
    </section>

    <div class="bg-white px-3 py-2 border border-gray-200 rounded shadow-sm mt-4 mb-4">
      <el-form :inline="true" :model="store.filters" size="small" class="user-filter-form">
        <el-form-item label="Search" class="!mb-1">
          <el-input
            v-model="store.filters.SearchTerm"
            placeholder="Username / Email / Role"
            clearable
            class="!w-52"
          />
        </el-form-item>

        <el-form-item label="Sort By" class="!mb-1">
          <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-40">
            <el-option label="ID" value="id" />
            <el-option label="Username" value="username" />
            <el-option label="Email" value="email" />
            <el-option label="Role" value="roleName" />
            <el-option label="Status" value="status" />
          </el-select>
        </el-form-item>

        <el-form-item label="Order" class="!mb-1">
          <el-select v-model="store.filters.SortDirection" placeholder="Order" clearable class="!w-28">
            <el-option label="Ascending" value="asc" />
            <el-option label="Descending" value="desc" />
          </el-select>
        </el-form-item>

        <el-form-item class="!mb-1">
          <el-tooltip content="Search Users" placement="top">
            <el-button
              class="!bg-[var(--search-btn-bg)] !text-[var(--search-btn-color)] !border-none hover:opacity-90 font-bold px-4"
              @click="searchUsers"
              :loading="store.loading"
            >
              Search
            </el-button>
          </el-tooltip>
          <el-tooltip content="Clear All Filters" placement="top">
            <el-button
              class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-4"
              @click="resetFilters"
            >
              Reset
            </el-button>
          </el-tooltip>
        </el-form-item>
      </el-form>
    </div>

    <div class="hidden md:block max-h-[calc(100vh-15em)] overflow-y-auto overflow-x-auto border rounded shadow mt-6 bg-white">
      <table class="user-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10 uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center">SL</th>
            <th class="th">Username</th>
            <th class="th">Email</th>
            <th class="th">Role</th>
            <th class="th text-center">Status</th>
            <th class="th text-center">Companies</th>
            <th class="th text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(user, index) in users" :key="user.id" class="hover:bg-blue-50/20 transition-colors">
            <td class="td text-center font-semibold text-gray-600">
              {{ (pagination.current_page - 1) * pagination.per_page + index + 1 }}
            </td>
            <td class="td font-semibold text-slate-800">{{ user.username || 'N/A' }}</td>
            <td class="td">{{ user.email || 'N/A' }}</td>
            <td class="td">{{ getRoleName(user) }}</td>
            <td class="td text-center">
              <span
                class="user-table-chip px-3 py-1 rounded-full font-semibold"
                :class="isUserActive(user) ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
              >
                {{ isUserActive(user) ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td class="td text-center">
              <el-tag
                type="success"
                round
                effect="light"
                class="user-table-chip cursor-pointer"
                @click="openUserModal(user)"
              >
                {{ getCompanyCount(user) }} Companies
              </el-tag>
            </td>
            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <el-tooltip content="Edit User" placement="top">
                  <el-button
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="openModal(user)"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete User" placement="top">
                  <el-button
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="confirmDelete(user)"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && (!users || users.length === 0)">
            <td colspan="8" class="td text-center text-gray-500 py-6">No users found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(user, index) in users" :key="user.id" class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (pagination.current_page - 1) * pagination.per_page + index + 1 }}</span>
          <span
            class="px-2 py-0.5 rounded-full text-xs font-semibold"
            :class="isUserActive(user) ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
          >
            {{ isUserActive(user) ? 'Active' : 'Inactive' }}
          </span>
        </div>

        <div class="flex flex-col">
          <h3 class="font-bold text-gray-800 text-lg tracking-tight leading-tight">{{ user.username || 'N/A' }}</h3>
          <p class="text-[11px] font-bold text-blue-500 uppercase tracking-widest mt-1">{{ user.email || 'N/A' }}</p>
        </div>

        <div class="text-sm text-gray-600 space-y-1">
          <p><strong>Role:</strong> {{ getRoleName(user) }}</p>
          <p><strong>Companies:</strong> {{ getCompanyCount(user) }}</p>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <el-button
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
            @click="openModal(user)"
          >
            Edit
          </el-button>
          <el-button
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--info-btn-bg) !important; color: var(--info-btn-color) !important;"
            @click="openUserModal(user)"
          >
            Companies
          </el-button>
          <el-button
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
            @click="confirmDelete(user)"
          >
            Delete
          </el-button>
        </div>
      </div>

      <div v-if="!store.loading && (!users || users.length === 0)" class="bg-white p-6 rounded-xl shadow border border-gray-100 text-center text-gray-500">
        No users found.
      </div>
    </div>

    <div v-if="pagination.total > 0" class="mt-4 flex justify-end">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        :current-page="pagination.current_page"
        :page-size="pagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        :total="pagination.total"
        @size-change="handlePageSizeChange"
        @current-change="store.goToPage"
      />
    </div>

    <el-dialog
      :title="isEdit ? 'Edit User' : 'Add User'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '680px' }"
      class="permission-dialog"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        class="permission-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :span="24">
              <el-form-item label="Username" prop="username">
                <el-input v-model="form.username" placeholder="Enter username" clearable />
              </el-form-item>
              <p v-if="store.errors.username" class="text-xs text-red-500 -mt-2 mb-2">{{ store.errors.username }}</p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Email" prop="email">
                <el-input v-model="form.email" placeholder="Enter email address" clearable />
              </el-form-item>
              <p v-if="store.errors.email" class="text-xs text-red-500 -mt-2 mb-2">{{ store.errors.email }}</p>
            </el-col>

            <el-col :span="24">
              <el-form-item :label="isEdit ? 'Password (leave blank to keep current)' : 'Password'" prop="password">
                <el-input v-model="form.password" placeholder="Enter password" show-password clearable />
              </el-form-item>
              <p v-if="store.errors.password" class="text-xs text-red-500 -mt-2 mb-2">{{ store.errors.password }}</p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Role" prop="roleId">
                <el-select v-model="form.roleId" placeholder="Select role" class="w-full" clearable filterable>
                  <el-option
                    v-for="role in roles"
                    :key="getRoleValue(role)"
                    :label="role.name || role.roleName || 'N/A'"
                    :value="getRoleValue(role)"
                  />
                </el-select>
              </el-form-item>
              <p v-if="store.errors.roleId" class="text-xs text-red-500 -mt-2 mb-2">{{ store.errors.roleId }}</p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Assigned Companies" prop="companyIds">
                <el-select
                  v-model="form.companyIds"
                  placeholder="Select companies"
                  class="w-full"
                  multiple
                  collapse-tags
                  collapse-tags-tooltip
                  clearable
                  filterable
                >
                  <el-option
                    v-for="company in companies"
                    :key="getCompanyValue(company)"
                    :label="company.name || company.companyName || 'N/A'"
                    :value="getCompanyValue(company)"
                  />
                </el-select>
              </el-form-item>
              <p v-if="store.errors.companyIds" class="text-xs text-red-500 -mt-2 mb-2">{{ store.errors.companyIds }}</p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Status" prop="uStatus">
                <div class="w-full rounded-xl border border-blue-100 bg-white px-4 py-3 flex items-center justify-between">
                  <div>
                    <p class="font-semibold text-slate-800">{{ form.uStatus ? 'Active User' : 'Inactive User' }}</p>
                    <p class="text-xs text-slate-500">Enable or disable the account from here.</p>
                  </div>
                  <el-switch v-model="form.uStatus" inline-prompt active-text="ON" inactive-text="OFF" />
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update User' : 'Save User'" placement="top">
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="handleSave" :loading="store.saving">
            {{ isEdit ? 'Update' : 'Save' }}
          </el-button>
        </el-tooltip>
      </template>
    </el-dialog>

    <el-dialog v-model="userModal" title="Assigned Company List" :width="dialogWidth" destroy-on-close>
      <template v-if="assignedCompanies.length">
        <div class="hidden md:block overflow-x-auto rounded-xl shadow-lg bg-white">
          <table class="min-w-full border border-gray-200">
            <thead class="bg-gray-800 text-white">
              <tr class="text-center text-sm uppercase">
                <th class="px-4 py-3 w-14">SL</th>
                <th class="px-4 py-3 text-left">Company Name</th>
                <th class="px-4 py-3 text-left">Address</th>
                <th class="px-4 py-3">Contact</th>
                <th class="px-4 py-3 text-left">Email</th>
              </tr>
            </thead>

            <tbody class="divide-y text-sm">
              <tr
                v-for="(company, index) in assignedCompanies"
                :key="company.id || index"
                class="hover:bg-gray-50"
              >
                <td class="px-4 py-3 text-center font-semibold">{{ index + 1 }}</td>
                <td class="px-4 py-3 font-medium">{{ company.name || company.companyName || 'N/A' }}</td>
                <td class="px-4 py-3 text-gray-600">{{ company.address || company.location || 'N/A' }}</td>
                <td class="px-4 py-3 text-center">
                  <span class="px-3 py-1 text-xs rounded-full bg-blue-100 text-blue-700">
                    {{ company.contactNo || company.phone || 'N/A' }}
                  </span>
                </td>
                <td class="px-4 py-3 text-gray-600">{{ company.email || 'N/A' }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="md:hidden space-y-4">
          <div
            v-for="(company, index) in assignedCompanies"
            :key="company.id || index"
            class="border rounded-xl p-4 shadow-sm bg-white"
          >
            <div class="flex justify-between items-center mb-2">
              <h3 class="font-semibold text-gray-800">{{ index + 1 }}. {{ company.name || company.companyName || 'N/A' }}</h3>
            </div>
            <p class="text-sm text-gray-600"><strong>Address:</strong> {{ company.address || company.location || 'N/A' }}</p>
            <p class="text-sm mt-1"><strong>Contact:</strong> <span class="text-blue-600 font-medium">{{ company.contactNo || company.phone || 'N/A' }}</span></p>
            <p class="text-sm mt-1 text-gray-500"><strong>Email:</strong> {{ company.email || 'N/A' }}</p>
          </div>
        </div>
      </template>

      <template v-else>
        <p class="text-center text-gray-500">No Companies Assigned</p>
      </template>

      <template #footer>
        <el-tooltip content="Close Company List" placement="top">
          <el-button class="!bg-[var(--info-btn-bg)] !text-[var(--info-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="userModal = false">Close</el-button>
        </el-tooltip>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { ElMessageBox } from 'element-plus'
import { Edit, Delete, Download, Printer, Check } from '@element-plus/icons-vue'
import UserFilterComponent from '@/components/filter/UserFilterComponent.vue'
import { useUserStore } from '@/stores/user/userStore'
import { useRoleStore } from '@/stores/user/setup/roleStore'
import { useCompanyStore } from '@/stores/user/setup/companyStore'

const title = 'Users'
const store = useUserStore()
const roleStore = useRoleStore()
const companyStore = useCompanyStore()

const { users, pagination, loading } = storeToRefs(store)
const { roles } = storeToRefs(roleStore)
const { companies } = storeToRefs(companyStore)

const isActiveUser = ref(true)
const isModalOpen = ref(false)
const isEdit = ref(false)
const userModal = ref(false)
const selectedRow = ref(null)
const selectedFilter = ref({ category: null, id: null })
const formRef = ref(null)
const filterComponentRef = ref(null)
const windowWidth = ref(window.innerWidth)
let liveSearchTimer = null
let suppressNextFilterFetch = false

const form = ref(getDefaultForm())

const dialogWidth = computed(() => {
  if (windowWidth.value < 768) return '95%'
  if (windowWidth.value < 1024) return '85%'
  return '980px'
})

const assignedCompanies = computed(() => {
  if (!selectedRow.value) return []
  if (Array.isArray(selectedRow.value.companies) && selectedRow.value.companies.length) return selectedRow.value.companies
  if (Array.isArray(selectedRow.value.assign_users) && selectedRow.value.assign_users.length) return selectedRow.value.assign_users
  return []
})

const rules = {
  username: [{ required: true, message: 'Username is required', trigger: ['blur', 'change'] }],
  email: [
    { required: true, message: 'Email is required', trigger: 'blur' },
    { type: 'email', message: 'Enter a valid email address', trigger: 'blur' },
  ],
  password: [
    {
      validator: (_rule, value, callback) => {
        if (!isEdit.value && !value) {
          callback(new Error('Password is required'))
          return
        }
        if (value && value.length < 6) {
          callback(new Error('Password must be at least 6 characters'))
          return
        }
        callback()
      },
      trigger: 'blur',
    },
  ],
  roleId: [{ required: true, message: 'Role is required', trigger: 'change' }],
  companyIds: [{ type: 'array', required: true, message: 'At least one company is required', trigger: 'change' }],
}

function getDefaultForm() {
  return {
    id: null,
    username: '',
    email: '',
    password: '',
    companyIds: [],
    uStatus: true,
    roleId: null,
  }
}

function updateWidth() {
  windowWidth.value = window.innerWidth
}

function buildListFilters(category = null, id = null) {
  const filters = {
    uStatus: isActiveUser.value,
    isActive: isActiveUser.value,
    status: isActiveUser.value ? 'active' : 'inactive',
  }

  if (!category || id === null || id === undefined || id === '') {
    return filters
  }

  switch (category) {
    case 'user':
      filters.userId = id
      break
    case 'assign_role':
      filters.roleId = id
      break
    case 'login_user':
      filters.loginStatus = id
      break
    case 'assign_company_map':
      filters.assignCompanyMap = id
      break
    default:
      filters[category] = id
      break
  }

  return filters
}

function syncListFiltersToStore() {
  const { category, id } = selectedFilter.value
  const listFilters = buildListFilters(category, id)
  const hasChanged = Object.entries(listFilters).some(([key, value]) => store.filters[key] !== value)

  if (hasChanged) {
    suppressNextFilterFetch = true
    Object.assign(store.filters, listFilters)
  }
}

async function applyCurrentFilters(page = 1) {
  clearTimeout(liveSearchTimer)
  syncListFiltersToStore()
  await store.fetchUsers(page)
}

async function searchUsers() {
  await applyCurrentFilters(1)
}

function handlePageSizeChange(size) {
  pagination.value.per_page = size
  applyCurrentFilters(1)
}

function getRoleName(user) {
  return user?.roleName || user?.roles?.[0]?.name || 'N/A'
}

function getRoleValue(role) {
  return role?.roleId ?? role?.id ?? null
}

function getCompanyCount(user) {
  return user?.companies?.length ?? user?.assign_users?.length ?? 0
}

function getCompanyValue(company) {
  return Number(company?.id ?? company?.companyId ?? company?.cId ?? 0)
}

function isUserActive(user) {
  return user?.uStatus === true || user?.status === true || user?.status === 'active' || user?.is_active === 1 || user?.is_active === true
}

function normalizeCompanyIds(companyIds = []) {
  return companyIds.map((id) => Number(id))
}

function buildUserPayload() {
  const payload = {
    username: form.value.username?.trim(),
    email: form.value.email?.trim(),
    companyIds: normalizeCompanyIds(form.value.companyIds),
    uStatus: !!form.value.uStatus,
    roleId: form.value.roleId,
  }

  if (form.value.password?.trim()) {
    payload.password = form.value.password.trim()
  }

  return payload
}

function resetForm() {
  form.value = getDefaultForm()
  formRef.value?.clearValidate?.()
}

function openModal(item = null) {
  resetForm()

  if (item) {
    isEdit.value = true
    form.value = {
      id: item.id ?? null,
      username: item.username ?? '',
      email: item.email ?? '',
      password: '',
      companyIds: Array.isArray(item.companyIds)
        ? [...item.companyIds]
        : Array.isArray(item.companies)
          ? item.companies.map((company) => getCompanyValue(company))
          : [],
      uStatus: isUserActive(item),
      roleId: item.roleId ?? getRoleValue(item.roles?.[0]) ?? null,
    }
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function openUserModal(row) {
  selectedRow.value = row
  userModal.value = true
}

async function fetchAllData() {
  roleStore.pagination.per_page = 1000
  companyStore.pagination.per_page = 1000
  await Promise.all([
    roleStore.fetchRoles(1),
    companyStore.fetchCompanies(1),
  ])
}

async function refreshData() {
  loading.value = true
  try {
    if (filterComponentRef.value) {
      filterComponentRef.value.reset()
    }
    selectedFilter.value = { category: null, id: null }
    suppressNextFilterFetch = true
    store.resetFilters()
    await applyCurrentFilters(1)
  } finally {
    loading.value = false
  }
}

async function toggleActiveUser() {
  isActiveUser.value = !isActiveUser.value
  selectedFilter.value = { ...selectedFilter.value }
  await applyCurrentFilters(1)
}

async function onSelectedItem({ category, id }) {
  selectedFilter.value = { category, id }
  await applyCurrentFilters(1)
}

async function resetFilters() {
  selectedFilter.value = { category: null, id: null }
  suppressNextFilterFetch = true
  store.resetFilters()
  await applyCurrentFilters(1)
}

function downloadExcel() {
  if (!users.value?.length) return

  const headerRow = ['Serial No', 'Username', 'Email', 'Role', 'Status', 'Companies'].join(',')
  const rows = users.value.map((item, index) => [
    index + 1 + (pagination.value.current_page - 1) * pagination.value.per_page,
    `"${item.username ?? ''}"`,
    `"${item.email ?? ''}"`,
    `"${getRoleName(item)}"`,
    `"${isUserActive(item) ? 'Active' : 'Inactive'}"`,
    `"${getCompanyCount(item)}"`,
  ].join(','))

  const csvContent = '\uFEFF' + [headerRow, ...rows].join('\r\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.setAttribute('download', 'users.csv')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function printPdf() {
  window.print()
}

async function saveUser() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  store.clearErrors()

  const payload = buildUserPayload()

  try {
    if (isEdit.value) {
      await store.updateUser({ id: form.value.id, ...payload })
    } else {
      await store.createUser(payload)
    }

    isModalOpen.value = false
    await store.fetchUsers(pagination.value.current_page)
  } catch (error) {
    console.error('Error saving user:', error)
  }
}

const handleSave = () => saveUser()

async function confirmDelete(user) {
  try {
    await ElMessageBox.confirm(
      `Delete user "${user?.username || user?.id}"?`,
      'Confirm Delete',
      {
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel',
        type: 'warning',
      },
    )

    await store.deleteUser(user.id)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('Error deleting user:', error)
    }
  }
}

onMounted(async () => {
  window.addEventListener('resize', updateWidth)
  if (filterComponentRef.value) {
    filterComponentRef.value.reset()
  }

  await fetchAllData()
  await applyCurrentFilters(1)
})

onBeforeUnmount(() => {
  clearTimeout(liveSearchTimer)
  window.removeEventListener('resize', updateWidth)
})

watch(
  () => ({ ...store.filters }),
  () => {
    if (suppressNextFilterFetch) {
      suppressNextFilterFetch = false
      return
    }

    clearTimeout(liveSearchTimer)
    liveSearchTimer = setTimeout(() => {
      applyCurrentFilters(1)
    }, 350)
  },
  { deep: true }
)
</script>

<style scoped>
.mob {
  @apply px-3 pb-3 pt-0;
}

.toolbar-shell {
  margin: 0.25rem;
  padding: 0.25rem;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.98), rgba(248, 250, 252, 0.96));
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 10px 24px rgba(15, 23, 42, 0.05);
  position: relative;
  overflow: hidden;
}

.toolbar-shell::before {
  content: '';
  position: absolute;
  inset: 0 0 auto 0;
  height: 1px;
  background: linear-gradient(90deg, rgba(59, 130, 246, 0), rgba(59, 130, 246, 0.28), rgba(16, 185, 129, 0.18), rgba(59, 130, 246, 0));
  pointer-events: none;
}

.toolbar-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.4rem;
}

.filter-panel {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
  padding: 0.25rem 0.35rem;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #f8fafc;
  transition: border-color 180ms ease, box-shadow 180ms ease, background 180ms ease;
}

.filter-panel:hover {
  border-color: #cbd5e1;
  background: #f8fbff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7);
}

.filter-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.filter-label {
  font-size: 11px;
  line-height: 1;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #64748b;
}

.filter-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.2rem 0.45rem;
  border: 1px solid #dbeafe;
  border-radius: 9999px;
  background: #eff6ff;
  color: #2563eb;
  font-size: 10px;
  line-height: 1;
  font-weight: 700;
  letter-spacing: 0.03em;
  white-space: nowrap;
}

.filter-host {
  margin: 0;
  padding: 0;
  position: relative;
  z-index: 2;
}

.filter-host :deep(*) {
  box-sizing: border-box;
}

.filter-host :deep(.el-form),
.filter-host :deep(.el-form-item),
.filter-host :deep(.el-row),
.filter-host :deep(.el-col) {
  margin: 0 !important;
}

.filter-host :deep(.el-form-item) {
  padding: 0 !important;
}

.filter-host :deep(.el-input__wrapper),
.filter-host :deep(.el-select__wrapper) {
  min-height: 34px !important;
  border-radius: 10px !important;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04) !important;
  transition: box-shadow 180ms ease, transform 180ms ease, border-color 180ms ease !important;
}

.filter-host :deep(.el-input__wrapper:hover),
.filter-host :deep(.el-select__wrapper:hover) {
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08) !important;
}

.filter-host :deep(.is-focus .el-input__wrapper),
.filter-host :deep(.is-focus.el-input__wrapper),
.filter-host :deep(.is-focused .el-select__wrapper),
.filter-host :deep(.el-select__wrapper.is-focused) {
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12), 0 8px 18px rgba(59, 130, 246, 0.12) !important;
}

.user-filter-form :deep(.el-form-item) {
  margin-right: 8px;
}

.user-filter-form :deep(.el-form-item__label) {
  padding-right: 6px;
  font-size: 12px;
  font-weight: 600;
}

.action-panel {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.4rem;
}

.toolbar-btn {
  @apply !h-9 !w-full !rounded-lg shadow-sm transition-all;
  position: relative;
  z-index: 1;
  min-width: 0;
  font-size: 12px;
  letter-spacing: 0.01em;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
  transition: transform 180ms ease, box-shadow 180ms ease, opacity 180ms ease, filter 180ms ease;
}

.toolbar-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.12);
  filter: saturate(1.03);
}

.toolbar-btn:active {
  transform: translateY(0);
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.1);
}

@media (min-width: 768px) {
  .toolbar-grid {
    grid-template-columns: minmax(280px, 1.35fr) minmax(0, 1fr);
    align-items: start;
  }

  .action-panel {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1280px) {
  .toolbar-grid {
    grid-template-columns: minmax(340px, 1.8fr) minmax(0, 1.4fr);
  }

  .action-panel {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}

.permission-dialog :deep(.el-dialog) {
  margin-top: 4vh !important;
}

.user-list-table {
  font-size: 12px;
  line-height: 1.4;
}

.user-list-table .th,
.user-list-table .td,
.user-list-table .user-table-chip,
.user-list-table :deep(.el-tag__content),
.user-list-table :deep(.el-button),
.user-list-table :deep(.el-icon) {
  font-size: 12px;
  line-height: 1.4;
}

.th {
  border: 1px solid #e2e8f0;
  padding: 5px 8px;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
  text-transform: uppercase;
  font-weight: 700;
  position: sticky;
  top: 0;
  z-index: 20;
  white-space: nowrap;
}

.td {
  border: 1px solid #f1f5f9;
  padding: 0.75rem 1rem;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.permission-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.permission-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.permission-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>
