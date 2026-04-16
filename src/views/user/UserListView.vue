<template>
  <div class="mob">
    <!-- 🔍 Filter Section -->
    <div class="bg-white rounded-2xl shadow-md border border-gray-100 p-4">
      <div class="flex flex-col gap-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:flex gap-2">
          <UserFilterComponent ref="filterComponentRef" @update:selected="onSelectedItem" />

          <el-tooltip :content="'Add New ' + title" placement="top">
            <el-button
              class="!h-10 !w-full lg:!w-auto !bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] hover:opacity-90 transition-all border-none font-bold"
              @click="openModal()"
              v-can="'user-create'"
            >
              + Add {{ title }}
            </el-button>
          </el-tooltip>

          <el-tooltip content="Download Excel" placement="top">
            <el-button class="!h-10 !w-full lg:!w-auto !bg-[var(--success-btn-bg)] !text-[var(--success-btn-color)] hover:opacity-90 transition-all border-none font-bold" @click="downloadExcel">
              <el-icon class="mr-2"><Download /></el-icon>
              Excel
            </el-button>
          </el-tooltip>

          <el-tooltip content="Print PDF" placement="top">
            <el-button class="!h-10 !w-full lg:!w-auto !bg-[var(--warning-btn-bg)] !text-[var(--warning-btn-color)] hover:opacity-90 transition-all border-none font-bold" @click="printPdf">
              <el-icon class="mr-2"><Printer /></el-icon>
              PDF
            </el-button>
          </el-tooltip>

          <el-tooltip :content="'Show ' + (isActiveUser ? 'Inactive' : 'Active') + ' Users'" placement="top">
            <el-button
              :style="{ backgroundColor: isActiveUser ? 'var(--success-btn-bg)' : 'var(--warning-btn-bg)' }"
              class="!h-10 !w-full lg:!w-auto text-white hover:opacity-90 transition-all border-none"
              @click="toggleActiveUser"
            >
              <el-icon v-if="isActiveUser" class="mr-1"><Check /></el-icon>
              {{ isActiveUser ? 'Active User ' : 'InActive User ' }}
            </el-button>
          </el-tooltip>

          <el-tooltip content="Refresh Data" placement="top">
            <el-button
              @click="refreshData"
              :loading="store.loading"
              class="!h-10 !w-full lg:!w-auto !bg-[var(--danger-btn-bg)] hover:opacity-90 !text-[var(--danger-btn-color)] border-none font-bold shadow-sm"
            >
              {{ store.loading ? 'Refreshing...' : 'Refresh' }}
            </el-button>
          </el-tooltip>
        </div>
      </div>
    </div>

    <!-- ================= DESKTOP TABLE ================= -->
    <div class="hidden md:block max-h-[calc(100vh-15em)] overflow-y-auto overflow-x-auto border rounded shadow mt-6 bg-white">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-1">
          <tr>
            <th class="th">SL</th>
            <th class="th">ID</th>
            <th class="th">Username</th>
            <th class="th">Email</th>
            <th class="th">Role Name</th>
            <th class="th">Status</th>
            <th class="th">Companies</th>
            <th class="th">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(user, index) in users" :key="user.id">
            <td class="td text-center">
              {{ ((pagination?.current_page || 1) - 1) * (pagination?.per_page || 10) + (index + 1) }}
            </td>
            <td class="td text-center">{{ user.id }}</td>
            <td class="td">{{ user.username }}</td>
            <td class="td">{{ user.email }}</td>
            <td class="td">
              {{ user.roleName ?? 'N/A' }}
            </td>
            <td class="td text-center">
              <span
                class="px-2 py-1 rounded-full font-semibold"
                :class="user.status ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
              >
                {{ user.status ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td class="td">
              <div class="flex flex-wrap gap-1">
                <template v-if="user.companies && user.companies.length">
                  <el-tag v-for="comp in user.companies.slice(0, 2)" :key="comp.id" size="small" effect="light">
                    {{ comp.name }}
                  </el-tag>
                  <el-tag v-if="user.companies.length > 2" size="small" effect="plain">
                    +{{ user.companies.length - 2 }} more
                  </el-tag>
                </template>
                <span v-else>—</span>
              </div>
            </td>
            <td class="td">
              <div class="flex gap-1 justify-center">
                <el-tooltip content="Edit User" placement="top">
                  <el-button 
                    size="small"
                    @click="openModal(user)" 
                    class="!p-1.5 !bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 transition-all shadow-sm"
                  >
                    <el-icon><Edit /></el-icon>
                  </el-button>
                </el-tooltip>
                <el-tooltip content="Delete User" placement="top">
                  <el-button 
                    size="small"
                    @click="confirmDelete(user)" 
                    class="!p-1.5 !bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] border-none hover:opacity-90 transition-all shadow-sm"
                  >
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </el-tooltip>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- ================= MOBILE CARD VIEW ================= -->
    <div class="md:hidden mt-6 space-y-4">
      <div v-for="(user, index) in users" :key="user.id" class="border rounded-xl p-4 shadow bg-white">
        <div class="flex justify-between items-center mb-2">
          <h3 class="font-semibold text-gray-800">{{ index + 1 }}. {{ user.username }}</h3>
          <span
            class="text-xs px-2 py-1 rounded-full"
            :class="user.status ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
          >
            {{ user.status ? 'Active' : 'Inactive' }}
          </span>
        </div>
        <div class="text-sm space-y-1 text-gray-600">
          <p><strong>Email:</strong> {{ user.email }}</p>
          <p><strong>Role:</strong> {{ user.roleName ?? 'N/A' }}</p>
          <p><strong>Companies:</strong> {{ user.companies?.length ?? 0 }}</p>
        </div>
        <div class="flex gap-2 mt-3">
          <el-button @click="openModal(user)" class="flex-1 !bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] font-bold border-none shadow-sm">Edit</el-button>
          <el-button @click="confirmDelete(user)" class="flex-1 !bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] font-bold border-none shadow-sm text-white">Delete</el-button>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="pagination.total > 0" class="mt-4 flex justify-end">
      <el-pagination
        background
        layout="prev, pager, next, total"
        :current-page="pagination.current_page"
        :page-size="pagination.per_page"
        :total="pagination.total"
        @current-change="store.goToPage"
      />
    </div>

    <!-- Add/Edit Modal -->
    <el-dialog v-model="isModalOpen" :title="null" :width="dialogWidth" top="6vh" class="!rounded-2xl overflow-hidden" :destroy-on-close="true">
      <template #header>
        <div class="sticky top-0 z-10 bg-white/90 backdrop-blur border-b px-6 py-4">
          <div class="flex items-start justify-between gap-4">
            <div>
              <h2 class="text-lg font-semibold text-gray-800">{{ isEdit ? 'Edit User' : 'Add User' }}</h2>
              <p class="text-sm text-gray-500">Fill the information below. Fields marked * are required.</p>
            </div>
            <el-tag :type="isEdit ? 'warning' : 'success'" effect="light" round>{{ isEdit ? 'Update Mode' : 'Create Mode' }}</el-tag>
          </div>
        </div>
      </template>

      <div class="px-6 py-5">
        <el-form ref="formRef" :model="form" :rules="rules" label-position="top" size="large" class="space-y-5">
          <el-card shadow="never" class="!rounded-2xl border border-gray-100">
            <template #header>
              <div class="flex items-center gap-2 text-gray-700 font-semibold">
                <el-icon><User /></el-icon><span>Basic Information</span>
              </div>
            </template>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <el-form-item label="Username" prop="username">
                  <el-input v-model="form.username" placeholder="Enter username" clearable />
                </el-form-item>
                <p v-if="store.errors.username" class="text-xs text-red-500 mt-1">{{ store.errors.username }}</p>
              </div>

              <div>
                <el-form-item label="Email" prop="email">
                  <el-input v-model="form.email" placeholder="Enter email" clearable />
                </el-form-item>
                <p v-if="store.errors.email" class="text-xs text-red-500 mt-1">{{ store.errors.email }}</p>
              </div>

              <div>
                <el-form-item label="HRM Employee ID" prop="hrmEmployeeId">
                  <el-input-number v-model="form.hrmEmployeeId" class="!w-full" :min="0" controls-position="right" />
                </el-form-item>
                <p v-if="store.errors.hrmEmployeeId" class="text-xs text-red-500 mt-1">{{ store.errors.hrmEmployeeId }}</p>
              </div>

              <div>
                <el-form-item label="User Type" prop="uType">
                  <el-select v-model="form.uType" placeholder="Select type" class="!w-full">
                    <el-option label="Standard User" :value="0" />
                    <el-option label="Administrator" :value="1" />
                  </el-select>
                </el-form-item>
              </div>

              <div>
                <el-form-item label="Role" prop="roleId">
                  <el-select v-model="form.roleId" placeholder="Select role" filterable class="!w-full" :loading="roleStore.loading">
                    <el-option v-for="role in roleStore.roles" :key="role.id" :label="role.name" :value="role.id" />
                  </el-select>
                  <p v-if="store.errors.roleId" class="text-xs text-red-500 mt-1">{{ store.errors.roleId }}</p>
                </el-form-item>
              </div>


              <div class="md:col-span-2">
                <el-form-item label="Companies" prop="companyIds">
                  <el-select v-model="form.companyIds" multiple filterable collapse-tags collapse-tags-tooltip placeholder="Select companies" class="!w-full" :loading="companyStore.loading">
                    <el-option v-for="company in companyStore.companies" :key="company.id" :label="company.name" :value="company.id" />
                  </el-select>
                  <p v-if="store.errors.companyIds" class="text-xs text-red-500 mt-1">{{ store.errors.companyIds }}</p>
                </el-form-item>
              </div>

              <div class="md:col-span-2">
                <el-form-item label="Status" class="!mb-0">
                  <div class="w-full flex items-center justify-between rounded-xl border border-gray-100 px-4 py-3">
                    <div>
                      <p class="font-medium text-gray-800">{{ form.uStatus ? 'Active' : 'Inactive' }}</p>
                      <p class="text-xs text-gray-500">Toggle to enable/disable this account.</p>
                    </div>
                    <el-switch v-model="form.uStatus" inline-prompt active-text="ON" inactive-text="OFF" />
                  </div>
                </el-form-item>
              </div>
            </div>
          </el-card>

          <el-card shadow="never" class="!rounded-2xl border border-gray-100">
            <template #header>
              <div class="flex items-center gap-2 text-gray-700 font-semibold">
                <el-icon><Lock /></el-icon><span>Security</span>
              </div>
            </template>
            <div class="grid grid-cols-1 gap-4">
              <div>
                <el-form-item :label="isEdit ? 'New Password (Leave empty to keep current)' : 'Password'" prop="password">
                  <el-input v-model="form.password" placeholder="Enter password" show-password clearable />
                </el-form-item>
                <p v-if="store.errors.password" class="text-xs text-red-500 mt-1">{{ store.errors.password }}</p>
              </div>
            </div>
          </el-card>
        </el-form>
      </div>

      <template #footer>
        <div class="sticky bottom-0 bg-white/90 backdrop-blur border-t px-6 py-4">
          <div class="flex items-center justify-between">
            <p class="text-xs text-gray-500">By saving, you confirm the data is correct.</p>
            <div class="flex gap-2">
              <el-button class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] border-none font-bold" @click="isModalOpen = false">Cancel</el-button>
              <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold !rounded-xl shadow-sm" @click="handleSave" :loading="store.saving">
                <el-icon class="mr-1"><Check /></el-icon>
                {{ isEdit ? 'Update User' : 'Create User' }}
              </el-button>
            </div>
          </div>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useUserStore } from '../../stores/user/userStore'
import { useRoleStore } from '../../stores/user/setup/roleStore'
import { useCompanyStore } from '../../stores/user/setup/companyStore'
import { storeToRefs } from 'pinia'
import { ElMessageBox } from 'element-plus'
import UserFilterComponent from '@/components/filter/UserFilterComponent.vue'
import { User, Lock, Edit, Delete, Download, Printer, Check, Refresh } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const title = 'Users'
const store = useUserStore()
const roleStore = useRoleStore()
const companyStore = useCompanyStore()
const { users, pagination, filters, loading } = storeToRefs(store)

const isActiveUser = ref(true)
const isModalOpen = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const filterComponentRef = ref(null)

const form = ref({
  id: null,
  username: '',
  email: '',
  password: '',
  hrmEmployeeId: 0,
  roleId: null,
  uType: 0,
  companyIds: [],
  uStatus: true
})

const rules = {
  username: [{ required: true, message: 'Username is required', trigger: 'blur' }],
  email: [
    { required: true, message: 'Email is required', trigger: 'blur' },
    { type: 'email', message: 'Please enter a valid email', trigger: 'blur' }
  ],
  roleId: [{ required: true, message: 'Please assign a role', trigger: 'change' }],
  companyIds: [{ type: 'array', required: true, message: 'Select at least one company', trigger: 'change' }]
}

const windowWidth = ref(window.innerWidth)
const updateWidth = () => { windowWidth.value = window.innerWidth }
onMounted(() => {
  window.addEventListener('resize', updateWidth)
  fetchAllData()
})
onBeforeUnmount(() => { window.removeEventListener('resize', updateWidth) })

const dialogWidth = computed(() => {
  if (windowWidth.value < 768) return '95%'
  if (windowWidth.value < 1024) return '85%'
  return '980px'
})

async function fetchAllData() {
  await Promise.all([
    store.fetchUsers(1),
    roleStore.fetchRoles(1),
    companyStore.fetchCompanies(1)
  ])
}

const toggleActiveUser = async () => {
  isActiveUser.value = !isActiveUser.value
  store.filters = { ...store.filters, status: isActiveUser.value ? 'active' : 'inactive' }
  await store.fetchUsers(1)
}

const onSelectedItem = async ({ category, id }) => {
  if (category && id) {
    store.filters = { [category]: id, status: isActiveUser.value ? 'active' : 'inactive' }
  } else {
    store.filters = { status: isActiveUser.value ? 'active' : 'inactive' }
  }
  await store.fetchUsers(1)
}

const openModal = (row = null) => {
  store.clearErrors()
  if (row) {
    isEdit.value = true
    form.value = {
      id: row.id,
      username: row.username,
      email: row.email,
      password: '',
      hrmEmployeeId: row.hrmEmployeeId || 0,
      roleId: row.roleId,
      uType: row.uType || 0,
      companyIds: row.companyIds || [],
      uStatus: !!row.status
    }
  } else {
    isEdit.value = false
    form.value = {
      id: null,
      username: '',
      email: '',
      password: '',
      hrmEmployeeId: 0,
      roleId: null,
      uType: 0,
      companyIds: [],
      uStatus: true
    }
  }
  isModalOpen.value = true
}

const handleSave = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    try {
      if (isEdit.value) {
        await store.updateUser(form.value)
      } else {
        await store.createUser(form.value)
      }
      isModalOpen.value = false
    } catch (err) {}
  })
}

const confirmDelete = (row) => {
  ElMessageBox.confirm(`Are you sure you want to delete user "${row.username}"?`, 'Warning', {
    confirmButtonText: 'Delete',
    cancelButtonText: 'Cancel',
    type: 'warning',
    confirmButtonClass: 'el-button--danger'
  }).then(async () => {
    await store.deleteUser(row.id)
  }).catch(() => {})
}

const refreshData = async () => {
  if (filterComponentRef.value) filterComponentRef.value.reset()
  store.filters = { status: isActiveUser.value ? 'active' : 'inactive' }
  await store.fetchUsers(1)
}

function downloadExcel() {
  if (!users.value || users.value.length === 0) return
  const baseHeaders = ['Serial No', 'User Name', 'Email', 'Role', 'Status']
  const headerRow = baseHeaders.join(',')
  const rows = users.value.map((item, index) => {
    const serial = index + 1 + (pagination.value.current_page - 1) * pagination.value.per_page
    return [serial, `"${item.username}"`, `"${item.email}"`, `"${item.roleName ?? ''}"`, item.status ? 'Active' : 'Inactive'].join(',')
  })
  const csvContent = '\uFEFF' + [headerRow, ...rows].join('\r\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.setAttribute('download', 'users.csv')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function printPdf() { window.print() }
</script>

<style scoped>
.mob {
  @apply p-4;
}
.th {
  @apply border border-gray-200 p-2 text-left bg-gray-50;
}
.td {
  @apply border border-gray-200 p-2;
}
/* Reused original styles from first inspection */
</style>
