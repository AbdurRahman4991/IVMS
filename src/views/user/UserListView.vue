<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Users List</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="user-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input
              v-model="store.filters.SearchTerm"
              placeholder="Username / Email / Role"
              clearable
              class="!w-44"
              @keyup.enter="searchUsers"
            />
          </el-form-item>

          <el-form-item label="Status" class="!mb-0">
            <el-select v-model="store.filters.uStatus" placeholder="Select Status" clearable class="!w-32" @change="searchUsers">
              <el-option label="All" value="" />
              <el-option label="Active" :value="true" />
              <el-option label="Inactive" :value="false" />
            </el-select>
          </el-form-item>

          <el-form-item label="Company" class="!mb-0">
            <el-select
              v-model="store.filters.CompanyId"
              placeholder="All Companies"
              filterable
              class="!w-44"
              @change="searchUsers"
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

          <el-form-item label="Role" class="!mb-0">
            <el-select
              v-model="store.filters.RoleId"
              placeholder="All Roles"
              filterable
              class="!w-44"
              @change="searchUsers"
            >
              <el-option label="All" :value="null" />
              <el-option
                v-for="role in validRoles"
                :key="getRoleValue(role)"
                :label="role.name +'('+ role.id + ')' || role.roleName || 'N/A'"
                :value="getRoleValue(role)"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-36" @change="searchUsers">
              <el-option label="ID" value="id" />
              <el-option label="Username" value="username" />
              <el-option label="Email" value="email" />
              <el-option label="Role" value="roleName" />
              <el-option label="Status" value="status" />
            </el-select>
          </el-form-item>

          <el-form-item label="Order" class="!mb-0">
            <el-select v-model="store.filters.SortDirection" placeholder="Order" clearable class="!w-28" @change="searchUsers">
              <el-option label="Ascending" value="asc" />
              <el-option label="Descending" value="desc" />
            </el-select>
          </el-form-item>

          <el-form-item class="!mb-0">
            <el-button
              class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-3"
              @click="resetFilters"
            >
              Reset
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- Add New Button -->
      <div class="inventory-setup-header-actions flex flex-wrap items-center gap-2">
        <SetupPdfDownloadButton entity-name="user" :title="title" />
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold"
            @click="openModal()"
            v-can="'userInfoToolStripMenuItem'"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table Desktop -->
    <div v-loading="store.loading" class="hidden md:block max-h-[calc(100vh-11em)] overflow-y-auto overflow-x-auto border rounded shadow mt-2 bg-white">
      <table class="user-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10 uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center border-gray-100">SL</th>
            <th class="th border-gray-100">Username</th>
            <th class="th border-gray-100">Email</th>
            <th class="th w-[110px] text-center border-gray-100">Emp ID</th>
            <th class="th border-gray-100">Role</th>
            <th class="th border-gray-100">Create By</th>
            <th class="th w-[120px] text-center border-gray-100">Status</th>
            <th class="th w-[130px] text-center border-gray-100">Companies</th>
            <th class="th w-[190px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(user, index) in sortedUsers" :key="user.id" class="hover:bg-blue-50/20 transition-colors">
            <td class="td text-center font-semibold text-gray-600">
              {{ (pagination.current_page - 1) * pagination.per_page + index + 1 }}
            </td>
            <td class="td font-bold text-slate-800 whitespace-normal break-words leading-snug">{{ user.username || 'N/A' }}</td>
            <td class="td whitespace-normal break-words leading-snug">{{ user.email || 'N/A' }}</td>
            <td class="td text-center font-semibold text-gray-700">{{ getEmployeeId(user) }}</td>
            <td class="td whitespace-normal break-words leading-snug">{{ getRoleName(user) }} -{{ user.roleId ?? '' }}</td>
            <td class="td whitespace-normal break-words leading-snug">{{ getCreatedByName(user) }}</td>
            <td class="td text-center">
              <el-switch
                :model-value="isUserActive(user)"
                active-text="Active"
                inactive-text="Inactive"
                inline-prompt
                style="--el-switch-on-color: #10b981; --el-switch-off-color: #ef4444"
                @change="handleStatusToggle(user)"
              />
            </td>
            <td class="td text-center">
              <el-button 
                size="small"
                class="!bg-blue-50 !text-blue-700 !border-blue-200 hover:!bg-blue-100 font-bold px-3 rounded-full"
                @click="openUserModal(user)",
              >
                {{ getCompanyCount(user) }} 
              </el-button>
            </td>
            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <SetupRecordViewButton entity-name="user" :record-id="user.id ?? user.uId ?? user.UId" :title="title" />
                <el-tooltip content="Assign Companies" placement="top">
                  <el-button
                    size="small"
                    class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="openAssignCompanyModal(user)"
                  >
                    Assign
                  </el-button>
                </el-tooltip>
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

          <tr v-if="!store.loading && (!sortedUsers || sortedUsers.length === 0)">
            <td colspan="9" class="td text-center text-gray-500 py-10 italic">No users found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="store.loading" class="md:hidden mt-4 space-y-4 pb-20">
      <div v-for="(user, index) in sortedUsers" :key="user.id" class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (pagination.current_page - 1) * pagination.per_page + index + 1 }}</span>
          <el-switch
            :model-value="isUserActive(user)"
            active-text="Active"
            inactive-text="Inactive"
            inline-prompt
            style="--el-switch-on-color: #10b981; --el-switch-off-color: #ef4444"
            @change="handleStatusToggle(user)"
          />
        </div>

        <div class="flex flex-col">
          <h3 class="font-bold text-gray-800 text-lg leading-tight">{{ user.username || 'N/A' }}</h3>
          <p class="text-[11px] font-bold text-blue-500 uppercase tracking-widest mt-1">{{ user.email || 'N/A' }}</p>
        </div>

        <div class="text-sm text-gray-600 space-y-1">
          <p class="text-xs"><strong>Emp ID:</strong> {{ getEmployeeId(user) }}</p>
          <p class="text-xs"><strong>Role:</strong> {{ getRoleName(user) }}</p>
          <p class="text-xs"><strong>Create By:</strong> {{ getCreatedByName(user) }}</p>
          <p class="text-xs"><strong>Companies:</strong> {{ getCompanyCount(user) }}</p>
        </div>

        <div class="mt-2 flex justify-end gap-2 pt-2 border-t">
          <SetupRecordViewButton entity-name="user" :record-id="user.id ?? user.uId ?? user.UId" :title="title" />
          <el-button
            size="small"
            class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] border-none font-bold shadow-sm"
            @click="openModal(user)"
          >
            Edit
          </el-button>
          <el-button
            size="small"
            class="!bg-[var(--info-btn-bg)] !text-[var(--info-btn-color)] border-none font-bold shadow-sm"
            @click="openUserModal(user)"
          >
            Companies
          </el-button>
          <el-button
            size="small"
            class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none font-bold shadow-sm"
            @click="openAssignCompanyModal(user)"
          >
            Assign
          </el-button>
          <el-button
            size="small"
            class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] border-none font-bold shadow-sm"
            @click="confirmDelete(user)"
          >
            Delete
          </el-button>
        </div>
      </div>

      <div v-if="!store.loading && (!sortedUsers || sortedUsers.length === 0)" class="text-center text-gray-500 py-10 italic">
        No users found.
      </div>
    </div>

    <div v-if="pagination.total > 0" class="mt-4 flex justify-end pb-4">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        v-model:current-page="pagination.current_page"
        v-model:page-size="pagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        :total="pagination.total"
        @size-change="handlePageSizeChange"
        @current-change="store.goToPage"
      />
    </div>

    <!-- Add/Edit Modal -->
    <el-dialog
      :title="isEdit ? 'Edit User' : 'Add User'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '500px' }"
      class="permission-dialog !rounded-xl"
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
                <el-input v-model="form.username" placeholder="Enter username" maxlength="20" show-word-limit clearable />
              </el-form-item>
              <p v-if="store.errors.username" class="text-xs text-red-500 -mt-2 mb-2">{{ store.errors.username }}</p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Email " prop="email">
                <el-input v-model="form.email" placeholder="Enter email address" maxlength="100" show-word-limit clearable />
              </el-form-item>
              <p v-if="store.errors.email" class="text-xs text-red-500 -mt-2 mb-2">{{ store.errors.email }}</p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Employee ID" prop="hrmEmployeeId">
                <el-input
                  v-model="form.hrmEmployeeId"
                  placeholder="Enter employee ID"
                  maxlength="20"
                  clearable
                />
              </el-form-item>
              <p v-if="store.errors.hrmEmployeeId" class="text-xs text-red-500 -mt-2 mb-2">{{ store.errors.hrmEmployeeId }}</p>
            </el-col>

            <el-col :span="24">
              <el-form-item :label="isEdit ? 'Password (leave blank to keep current)' : 'Password'" prop="password">
                <el-input
                  v-model="form.password"
                  placeholder="Enter password"
                  show-password
                  clearable
                  @input="form.confirmPassword && formRef?.validateField?.('confirmPassword')"
                />
              </el-form-item>
              <p v-if="store.errors.password" class="text-xs text-red-500 -mt-2 mb-2">{{ store.errors.password }}</p>
            </el-col>

            <el-col :span="24">
              <el-form-item :label="isEdit ? 'Confirm Password (leave blank to keep current)' : 'Confirm Password'" prop="confirmPassword">
                <el-input v-model="form.confirmPassword" placeholder="Confirm password" show-password clearable />
              </el-form-item>
              <p v-if="store.errors.confirmPassword" class="text-xs text-red-500 -mt-2 mb-2">{{ store.errors.confirmPassword }}</p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Role" prop="roleId">
                <el-select v-model="form.roleId" placeholder="Select role" class="w-full" clearable filterable>
                  <el-option
                    v-for="role in validRoles"
                    :key="getRoleValue(role)"
                    :label="role.name || role.roleName || 'N/A'"
                    :value="getRoleValue(role)"
                  />
                </el-select>
              </el-form-item>
              <p v-if="store.errors.roleId" class="text-xs text-red-500 -mt-2 mb-2">{{ store.errors.roleId }}</p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Companies" prop="companyIds">
                <el-select
                  v-model="form.companyIds"
                  placeholder="Select companies"
                  class="w-full"
                  multiple
                  collapse-tags
                  collapse-tags-tooltip
                  filterable
                  clearable
                  :loading="companyStore.loading"
                >
                  <el-option
                    v-for="company in validCompanies"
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
                <div class="w-full rounded-xl border border-blue-100 bg-white px-4 py-2 flex items-center justify-between shadow-sm">
                  <div>
                    <p class="font-bold text-slate-800 text-sm">{{ form.uStatus ? 'Active User' : 'Inactive User' }}</p>
                    <p class="text-[10px] text-slate-500">Enable or disable the account from here.</p>
                  </div>
                  <el-switch v-model="form.uStatus" inline-prompt active-text="ON" inactive-text="OFF" />
                </div>
              </el-form-item>
            </el-col>
          </el-row>

          <!-- Backend Validation Errors Summary -->
          <div v-if="Object.keys(store.errors).length > 0" class="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg">
            <p class="text-xs font-bold text-red-600 mb-1">Please correct the following errors:</p>
            <ul class="list-disc list-inside">
              <li v-for="(err, key) in store.errors" :key="key" class="text-[11px] text-red-500 font-medium capitalize">
                {{ key }}: {{ err }}
              </li>
            </ul>
          </div>
          <div v-else-if="store.error" class="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg">
            <p class="text-xs font-bold text-red-600">{{ store.error }}</p>
          </div>
        </div>
      </el-form>

      <template #footer>
        <div class="flex justify-end gap-2">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6 shadow-sm" @click="isModalOpen = false">Cancel</el-button>
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="handleSave" :loading="store.saving">
            {{ isEdit ? 'Update' : 'Save' }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- Company List Modal -->
    <el-dialog v-model="userModal" title="Assigned Company List" width="95%" :style="{ maxWidth: '800px' }" class="!rounded-xl" destroy-on-close>
      <template #header>
        <div class="flex flex-col">
          <span class="text-lg font-bold text-gray-800">Assigned Companies</span>
          <span class="text-xs text-gray-500">List of companies assigned to {{ selectedRow?.username }}</span>
        </div>
      </template>
      <div class="bg-white rounded-lg border border-blue-100 overflow-hidden">
        <table class="mapping-list-table min-w-full table-fixed border-collapse">
          <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
            <tr>
              <th class="th w-[60px] text-center border-gray-100">SL</th>
              <th class="th border-gray-100">Company Name</th>
              <!-- <th class="th w-[150px] text-center border-gray-100">Code</th> -->
            </tr>
          </thead>
          <tbody class="text-xs">
            <tr v-for="(c, idx) in assignedCompanies" :key="c.id || idx" class="mapping-table-row">
              <td class="td text-center font-semibold text-gray-500">{{ idx + 1 }}</td>
              <td class="td font-medium text-gray-700">{{ c.name || c.companyName || 'N/A' }}</td>
              <!-- <td class="td text-center">
                <span class="text-[10px] font-bold bg-gray-50 px-2 py-0.5 rounded border border-gray-100 text-gray-600">
                  {{ c.code || c.companyCode || '-' }}
                </span>
              </td> -->
            </tr>
            <tr v-if="!assignedCompanies.length">
              <td colspan="3" class="td text-center py-10 text-gray-400 italic">No companies assigned</td>
            </tr>
          </tbody>
        </table>
      </div>
      <template #footer>
        <el-button class="!bg-[var(--info-btn-bg)] !text-[var(--info-btn-color)] border-none hover:opacity-90 font-bold px-8" @click="userModal = false">Close</el-button>
      </template>
    </el-dialog>

    <!-- Assign Companies Modal -->
    <el-dialog
      v-model="assignCompanyModal"
      width="95%"
      :style="{ maxWidth: '800px' }"
      class="item-dialog !rounded-xl"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <template #header>
        <div class="flex flex-col">
          <span class="text-lg font-bold text-gray-800">Assign Companies to {{ getUserDisplayName(assignUser) }}</span>
          <span class="text-xs text-gray-500">Select the companies this user can access</span>
        </div>
      </template>

      <div v-loading="mappingStore.loading">
        <div class="form-card">
          <!-- Search & Select All -->
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <el-input
              v-model="companySearchQuery"
              placeholder="Search companies..."
              clearable
              class="w-full md:!w-64"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>

            <div class="flex items-center gap-4">
              <span class="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                Selected: {{ selectedCompanyIds.length }}
              </span>
              <el-checkbox v-model="isAllCompaniesSelected" label="Select All" class="!mr-0 font-bold" />
            </div>
          </div>

          <!-- Company Table -->
          <div class="bg-white rounded-lg border border-blue-100 overflow-hidden">
            <div class="max-h-[450px] overflow-y-auto">
              <table class="mapping-list-table min-w-full table-fixed border-collapse">
                <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black sticky top-0 z-20">
                  <tr>
                    <th class="th w-[50px] text-center border-gray-100">SL</th>
                    <th class="th w-[50px] text-center border-gray-100">
                      <el-checkbox v-model="isAllCompaniesSelected" class="!h-auto" />
                    </th>
                    <th class="th border-gray-100">Company Name</th>
                    <th class="th w-[150px] text-center border-gray-100">Code</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(company, index) in filteredAssignCompanies" :key="getCompanyValue(company)" class="mapping-table-row">
                    <td class="td text-center text-gray-500 font-semibold">{{ index + 1 }}</td>
                    <td class="td text-center">
                      <el-checkbox v-model="selectedCompanyIds" :label="getCompanyValue(company)" class="!h-auto !mr-0" />
                    </td>
                    <td class="td font-medium text-gray-700">{{ company.name || company.companyName || 'N/A' }}</td>
                    <td class="td text-center">
                      <span class="text-[10px] font-bold bg-gray-50 px-2 py-0.5 rounded border border-gray-100 text-gray-600">
                        {{ company.code || company.companyCode || '-' }}
                      </span>
                    </td>
                  </tr>
                  <tr v-if="filteredAssignCompanies.length === 0">
                    <td colspan="4" class="td text-center py-10 text-gray-400 italic">No companies match your search.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <p v-if="assignCompanyError" class="text-xs text-red-500 mt-3 font-semibold">{{ assignCompanyError }}</p>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="assignCompanyModal = false">Cancel</el-button>
          <el-button
            :loading="mappingStore.saving"
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm"
            @click="saveCompanyAssignment"
          >
            Save Mapping
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import SetupPdfDownloadButton from '@/components/inventory/setup/SetupPdfDownloadButton.vue'
import SetupRecordViewButton from '@/components/inventory/setup/SetupRecordViewButton.vue'
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit, Delete, Search } from '@element-plus/icons-vue'
import Swal from 'sweetalert2'
import { useUserStore } from '@/stores/user/userStore'
import { useRoleStore } from '@/stores/user/setup/roleStore'
import { useCompanyStore } from '@/stores/user/setup/companyStore'
import { useUserCompanyMappingStore } from '@/stores/user/setup/userCompanyMappingStore'

const title = 'Users'
const store = useUserStore()
const roleStore = useRoleStore()
const companyStore = useCompanyStore()
const mappingStore = useUserCompanyMappingStore()

const { users, pagination } = storeToRefs(store)
const { roles } = storeToRefs(roleStore)
const { companies } = storeToRefs(companyStore)

const isModalOpen = ref(false)
const isEdit = ref(false)
const userModal = ref(false)
const selectedRow = ref(null)
const formRef = ref(null)
const assignCompanyModal = ref(false)
const assignUser = ref(null)
const selectedCompanyIds = ref([])
const companySearchQuery = ref('')
const assignCompanyError = ref('')
let liveSearchTimer = null
let suppressNextFilterFetch = false

const form = ref(getDefaultForm())

const assignedCompanies = computed(() => {
  if (!selectedRow.value) return []
  return selectedRow.value.companies || selectedRow.value.assign_users || []
})

const validRoles = computed(() => {
  return (roles.value || []).filter(role => getRoleValue(role) !== null)
})

const validCompanies = computed(() => {
  return (companies.value || []).filter(company => getCompanyValue(company) > 0)
})

const filteredAssignCompanies = computed(() => {
  const query = companySearchQuery.value.trim().toLowerCase()
  if (!query) return validCompanies.value

  return validCompanies.value.filter(company => {
    const name = String(company.name || company.companyName || '').toLowerCase()
    const code = String(company.code || company.companyCode || '').toLowerCase()
    return name.includes(query) || code.includes(query)
  })
})

const isAllCompaniesSelected = computed({
  get: () => {
    if (filteredAssignCompanies.value.length === 0) return false
    return filteredAssignCompanies.value.every(company => selectedCompanyIds.value.includes(getCompanyValue(company)))
  },
  set: (checked) => {
    const filteredIds = filteredAssignCompanies.value.map(getCompanyValue).filter(id => id > 0)
    if (checked) {
      selectedCompanyIds.value = [...new Set([...selectedCompanyIds.value, ...filteredIds])]
      return
    }

    selectedCompanyIds.value = selectedCompanyIds.value.filter(id => !filteredIds.includes(id))
  },
})

const sortedUsers = computed(() => {
  const sortColumn = store.filters.SortColumn || 'username'
  const sortDirection = String(store.filters.SortDirection || 'asc').toLowerCase()

  return [...(users.value || [])].sort((a, b) => {
    const aValue = getUserSortValue(a, sortColumn)
    const bValue = getUserSortValue(b, sortColumn)
    const result = String(aValue ?? '').localeCompare(String(bValue ?? ''), undefined, {
      numeric: true,
      sensitivity: 'base',
    })

    return sortDirection === 'desc' ? -result : result
  })
})

const rules = {
  username: [
    { required: true, validator: validateUniqueUsername, trigger: 'blur' },
    { max: 20, message: 'Username cannot exceed 20 characters', trigger: 'blur' },
  ],
  email: [
    { validator: validateOptionalEmailFormat, trigger: 'blur' },
    { max: 100, message: 'Email cannot exceed 100 characters', trigger: 'blur' },
    { validator: validateUniqueEmail, trigger: 'blur' },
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
  confirmPassword: [
    {
      validator: (_rule, value, callback) => {
        if (!isEdit.value && !value) {
          callback(new Error('Confirm password is required'))
          return
        }

        if (form.value.password && !value) {
          callback(new Error('Confirm password is required'))
          return
        }

        if (value && value !== form.value.password) {
          callback(new Error('Confirm password does not match'))
          return
        }

        callback()
      },
      trigger: 'blur',
    },
  ],
  roleId: [{ required: true, message: 'Role is required', trigger: 'change' }],
  companyIds: [
    {
      validator: (_rule, value, callback) => {
        if (!Array.isArray(value) || value.length === 0) {
          callback(new Error('At least one company is required'))
          return
        }
        callback()
      },
      trigger: 'change',
    },
  ],
}

function getDefaultForm() {
  return {
    id: null,
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    companyIds: [],
    hrmEmployeeId: '',
    uStatus: true,
    uType: 2147483647,
    roleId: null,
  }
}

function formatEmployeeIdForForm(value) {
  const employeeId = Number(value)
  if (!Number.isFinite(employeeId) || employeeId <= 0 || employeeId === 2147483647) return ''
  return String(employeeId)
}

function getCurrentCompanyId() {
  const companyId = Number(localStorage.getItem('companyId') || localStorage.getItem('selectedCompanyId') || 0)
  return Number.isFinite(companyId) && companyId > 0 ? companyId : null
}

function getUserId(user) {
  return user?.id ?? user?.userId ?? user?.UserId ?? user?.uId ?? user?.UId ?? null
}

async function validateUniqueUsername(_rule, value, callback) {
  const username = String(value ?? '').trim()
  if (!username) {
    callback(new Error('Username is required'))
    return
  }

  try {
    const exists = await store.userExists({
      username,
      excludeId: isEdit.value ? form.value.id : null,
      companyId: getCurrentCompanyId(),
    })
    if (exists) callback(new Error('Username already exists'))
    else callback()
  } catch (error) {
    console.warn('Username uniqueness validation failed; allowing save to continue.', error)
    callback()
  }
}

function validateOptionalEmailFormat(_rule, value, callback) {
  const email = String(value ?? '').trim()
  if (!email) {
    callback()
    return
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailPattern.test(email)) {
    callback(new Error('Enter a valid email address'))
    return
  }

  callback()
}

async function validateUniqueEmail(_rule, value, callback) {
  const email = String(value ?? '').trim()
  if (!email) {
    callback()
    return
  }

  try {
    const exists = await store.userExists({
      email,
      excludeId: isEdit.value ? form.value.id : null,
      companyId: getCurrentCompanyId(),
    })
    if (exists) callback(new Error('Email already exists for this company'))
    else callback()
  } catch (error) {
    console.warn('Email uniqueness validation failed; allowing save to continue.', error)
    callback()
  }
}

async function validateUniqueUserBeforeSave() {
  const currentCompanyId = getCurrentCompanyId()
  const excludeId = isEdit.value ? form.value.id : null
  const username = form.value.username?.trim()
  const email = form.value.email?.trim()

  const usernameExists = await store.userExists({
    username,
    excludeId,
    companyId: currentCompanyId,
  })

  if (usernameExists) {
    store.setErrors({ username: 'Username already exists' })
    formRef.value?.validateField?.('username')
    return false
  }

  const emailExists = email
    ? await store.userExists({
        email,
        excludeId,
        companyId: currentCompanyId,
      })
    : false

  if (emailExists) {
    store.setErrors({ email: 'Email already exists for this company' })
    formRef.value?.validateField?.('email')
    return false
  }

  return true
}

async function applyCurrentFilters(page = 1) {
  clearTimeout(liveSearchTimer)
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
  return user?.roleName || user?.RoleName || user?.roles?.[0]?.name || user?.Roles?.[0]?.Name || 'N/A'
}

function getEmployeeId(user) {
  const employeeId = getEmployeeIdValue(user)
  if (employeeId === null) return 'N/A'
  return String(employeeId)
}

function getEmployeeIdValue(user) {
  const employeeId = Number(user?.hrmEmployeeId ?? user?.HrmEmployeeId ?? user?.employeeId ?? user?.EmployeeId)
  if (!Number.isFinite(employeeId) || employeeId <= 0 || employeeId === 2147483647) return null
  return employeeId
}

function getCreatedByName(user) {
  return user?.createdByName || user?.CreatedByName || user?.createdBy || user?.CreatedBy || 'N/A'
}

function getUserSortValue(user, key) {
  if (key === 'id') return getUserId(user) ?? 0
  if (key === 'username') return user?.username ?? user?.userName ?? user?.UserName ?? ''
  if (key === 'email') return user?.email ?? user?.Email ?? ''
  if (key === 'roleName') return getRoleName(user)
  if (key === 'status') return isUserActive(user) ? 'active' : 'inactive'
  return user?.[key] ?? ''
}

function getRoleValue(role) {
  const value = role?.roleId ?? role?.id ?? role?.RoleId ?? null
  return value !== null && value !== undefined && value !== '' ? Number(value) : null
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

async function handleStatusToggle(user) {
  const newStatus = !isUserActive(user)
  const displayName = user?.username || 'this user'

  const result = await Swal.fire({
    title: 'Are you sure?',
    text: `Do you want to ${newStatus ? 'activate' : 'deactivate'} user "${displayName}"?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: newStatus ? '#10b981' : '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: `Yes, ${newStatus ? 'activate' : 'deactivate'}!`,
    cancelButtonText: 'Cancel'
  })

  if (!result.isConfirmed) {
    return
  }

  const companyIds = getAssignedCompanyIds(user)
  const payload = {
    id: getUserId(user),
    username: user.username,
    email: user.email,
    hrmEmployeeId: getEmployeeIdValue(user) ?? 0,
    uStatus: newStatus,
    uType: user.uType ?? 2147483647,
    roleId: user.roleId ?? user.RoleId ?? getRoleValue(user.roles?.[0] ?? user.Roles?.[0]) ?? null,
    companyIds,
  }

  try {
    await store.updateUser(payload)
    Swal.fire({
      title: 'Success!',
      text: `User "${displayName}" is now ${newStatus ? 'Active' : 'Inactive'}.`,
      icon: 'success',
      timer: 1500,
      showConfirmButton: false
    })
  } catch (error) {
    console.error('Failed to toggle user status:', error)
  }
}

function buildUserPayload() {
  const companyIds = [...new Set((form.value.companyIds || []).map(Number).filter(id => Number.isFinite(id) && id > 0))]
  const employeeId = Number(form.value.hrmEmployeeId)
  const normalizedEmployeeId = Number.isFinite(employeeId) && employeeId > 0 ? employeeId : 0
  const payload = {
    username: form.value.username?.trim(),
    email: form.value.email?.trim() ?? '',
    hrmEmployeeId: normalizedEmployeeId,
    HrmEmployeeId: normalizedEmployeeId,
    uStatus: !!form.value.uStatus,
    uType: form.value.uType,
    roleId: Number(form.value.roleId),
    companyIds,
  }

  if (form.value.password?.trim()) {
    payload.password = form.value.password.trim()
  }

  return payload
}

function resetForm() {
  form.value = getDefaultForm()
  formRef.value?.clearValidate?.()
  store.clearErrors()
}

function openModal(item = null) {
  resetForm()

  if (item) {
    isEdit.value = true
    const extractedRoleId = item.roleId ?? item.RoleId ?? getRoleValue(item.roles?.[0] ?? item.Roles?.[0]) ?? null;
    form.value = {
      id: getUserId(item),
      username: item.username ?? item.userName ?? item.UserName ?? '',
      email: item.email ?? item.Email ?? '',
      password: '',
      confirmPassword: '',
      companyIds: getAssignedCompanyIds(item),
      hrmEmployeeId: formatEmployeeIdForForm(item.hrmEmployeeId ?? item.HrmEmployeeId),
      uStatus: isUserActive(item),
      uType: item.uType ?? 2147483647,
      roleId: extractedRoleId !== null && extractedRoleId !== undefined && extractedRoleId !== '' ? Number(extractedRoleId) : null,
    }
  } else {
    isEdit.value = false
    const currentCompanyId = getCurrentCompanyId()
    form.value.companyIds = currentCompanyId ? [currentCompanyId] : []
  }

  isModalOpen.value = true
}

function openUserModal(row) {
  selectedRow.value = row
  userModal.value = true
}

async function openAssignCompanyModal(user) {
  assignUser.value = user
  assignCompanyError.value = ''
  companySearchQuery.value = ''
  selectedCompanyIds.value = getAssignedCompanyIds(user)

  const userId = getUserId(user)
  if (userId) {
    const assignedIds = await mappingStore.fetchAssignedCompanies(userId)
    if (Array.isArray(assignedIds)) {
      selectedCompanyIds.value = [...new Set(assignedIds.map(Number).filter(id => Number.isFinite(id) && id > 0))]
    }
  }

  assignCompanyModal.value = true
}

async function saveCompanyAssignment() {
  assignCompanyError.value = ''
  const userId = getUserId(assignUser.value)

  if (!userId) {
    assignCompanyError.value = 'User not found.'
    return
  }

  if (selectedCompanyIds.value.length === 0) {
    assignCompanyError.value = 'At least one company is required.'
    return
  }

  const success = await mappingStore.assignCompanies(userId, selectedCompanyIds.value)
  if (!success) return

  assignCompanyModal.value = false
  await store.fetchUsers(pagination.value.current_page)
}

function getUserDisplayName(user = {}) {
  return user?.username || user?.userName || user?.UserName || 'selected user'
}

function getAssignedCompanyIds(user = {}) {
  const ids = []

  if (Array.isArray(user.companyIds)) ids.push(...user.companyIds)
  if (Array.isArray(user.CompanyIds)) ids.push(...user.CompanyIds)

  const assigned = user.companies || user.Companies || user.assign_users || user.assignUsers || []
  if (Array.isArray(assigned)) {
    ids.push(...assigned.map(getCompanyValue))
  }

  return [...new Set(ids.map(Number).filter(id => Number.isFinite(id) && id > 0))]
}

async function fetchAllData() {
  roleStore.pagination.per_page = 1000
  roleStore.filters.PageSize = 1000
  companyStore.pagination.per_page = 1000
  companyStore.filters.PageSize = 1000
  await Promise.all([
    roleStore.fetchRoles(1),
    companyStore.fetchCompanies(1),
  ])
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await applyCurrentFilters(1)
}

async function saveUser() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  store.clearErrors()
  const unique = await validateUniqueUserBeforeSave()
  if (!unique) return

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
    const serverMessage = error?.response?.data?.message || error?.response?.data?.title || error?.message
    if (store.errors.username) {
      formRef.value?.validateField?.('username')
    }
    if (store.errors.email) {
      formRef.value?.validateField?.('email')
    }
    if (serverMessage) {
      ElMessage.error(serverMessage)
      console.error('Error saving user:', serverMessage, error?.response?.data || error)
      return
    }
    console.error('Error saving user:', error)
  }
}

const handleSave = () => saveUser()

async function confirmDelete(user) {
  try {
    await ElMessageBox.confirm(
      `Delete user "${user?.username || user?.id}"?`,
      'Confirm Delete',
      { confirmButtonText: 'Delete', cancelButtonText: 'Cancel', type: 'warning' },
    )
    await store.deleteUser(user.id)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('Error deleting user:', error)
    }
  }
}

onMounted(async () => {
  await fetchAllData()
  await applyCurrentFilters(1)
})

onBeforeUnmount(() => {
  clearTimeout(liveSearchTimer)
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
.user-filter-form :deep(.el-form-item) {
  margin-right: 8px;
  margin-bottom: 0 !important;
}

.user-filter-form :deep(.el-form-item__label) {
  font-weight: 600;
  font-size: 12px;
  padding-right: 4px;
}

.th {
  border: 1px solid #e2e8f0;
  padding: 8px 10px;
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
  padding: 6px 10px;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
  vertical-align: middle;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  line-height: 1.45;
}

.user-list-table tr:nth-child(even) .td {
  background-color: #f8fafc;
}

.user-list-table tr:hover .td {
  background-color: #eff6ff;
}

.mapping-list-table {
  width: 100%;
  font-size: 12px;
}

.mapping-table-row:hover .td {
  background-color: #f0f7ff;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 16px;
}

:deep(.el-dialog__body) {
  padding-top: 8px;
  padding-bottom: 20px;
}
</style>
