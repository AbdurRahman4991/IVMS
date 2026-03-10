<template>
  <div class="mob">
    <!-- <h2 class="text-lg lg:text-3xl font-bold mb-4 lg:mb-6">Retailer List</h2> -->

    <!-- 🔍 Filter Section -->

    <div class="bg-white rounded-2xl shadow-md border border-gray-100 p-4">
      <!-- Header -->
      <div class="flex flex-col gap-4">
        <!-- Actions (Mobile First) -->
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
              <el-icon class="mr-2">
                <Download />
              </el-icon>
              Excel
            </el-button>
          </el-tooltip>

          <el-tooltip content="Print PDF" placement="top">
            <el-button class="!h-10 !w-full lg:!w-auto !bg-[var(--warning-btn-bg)] !text-[var(--warning-btn-color)] hover:opacity-90 transition-all border-none font-bold" @click="printPdf">
              <el-icon class="mr-2">
                <Printer />
              </el-icon>
              PDF
            </el-button>
          </el-tooltip>
          <el-tooltip :content="'Show ' + (isActiveUser ? 'Inactive' : 'Active') + ' Users'" placement="top">
            <el-button
              :style="{ backgroundColor: isActiveUser ? 'var(--success-btn-bg)' : 'var(--warning-btn-bg)' }"
              class="!h-10 !w-full lg:!w-auto text-white hover:opacity-90 transition-all border-none"
              @click="toggleActiveUser"
            >
              <el-icon v-if="isActiveUser" class="mr-1">
                <Check />
              </el-icon>
              {{ isActiveUser ? 'Active User ' : 'InActive User ' }}
            </el-button>
          </el-tooltip>

          <el-tooltip content="Refresh Data" placement="top">
            <el-button
              @click="refreshData"
              :loading="loading"
              class="!h-10 !w-full lg:!w-auto !bg-[var(--danger-btn-bg)] hover:opacity-90 !text-[var(--danger-btn-color)] border-none font-bold shadow-sm"
            >
              {{ loading ? 'Refreshing...' : 'Refresh' }}
            </el-button>
          </el-tooltip>
        </div>
      </div>
    </div>

    <!-- Filter Component -->

    <!-- ================= DESKTOP TABLE ================= -->
    <div
      class="hidden md:block max-h-[calc(100vh-15em)] overflow-y-auto overflow-x-auto border rounded shadow mt-6 bg-white"
    >
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-1">
          <tr>
            <th class="th">SL</th>
            <th v-for="field in tableFields" :key="field.key" class="th">
              {{ field.label }}
            </th>
            <th class="th">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(map, index) in users" :key="map.id">
            <!-- SL -->
            <td class="td text-center">
              {{
                ((pagination?.current_page || 1) - 1) * (pagination?.per_page || 10) + (index + 1)
              }}
            </td>

            <!-- Dynamic fields -->
            <td v-for="field in tableFields" :key="field.key" class="td">
              <!-- Territory -->

              <!-- Role -->
              <template v-if="field.key === 'roles'">
                {{ map.roles?.[0]?.name ?? 'N/A' }}
              </template>

              <!-- User Map -->
              <template v-else-if="field.key === 'user_map'">
                <el-tag
                  type="success"
                  round
                  effect="light"
                  @click="openUserModal(map)"
                  class="cursor-pointer"
                >
                  {{ map.assign_users?.length ?? 0 }} Companies
                </el-tag>
              </template>

              <!-- Status -->
              <template v-else-if="field.key === 'is_active'">
                <span
                  class="px-2 py-1 rounded-full font-semibold"
                  :class="
                    map.is_active == 1 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  "
                >
                  {{ map.is_active == 1 ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <!-- Last Login -->
              <template v-else-if="field.key === 'last_login_at'">
                {{
                  map.last_login_at
                    ? dayjs(map.last_login_at).format('DD MMM YYYY, hh:mm A')
                    : 'Not Login'
                }}
              </template>

              <!-- Default -->
              <template v-else>
                {{ map[field.key] ?? '—' }}
              </template>
            </td>

            <!-- Actions -->
            <td class="td">
              <div class="flex gap-1 justify-center">
                <el-tooltip content="Edit User" placement="top">
                  <el-button 
                    size="small"
                    @click="openModal(map)" 
                    class="!p-1.5 !bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 transition-all shadow-sm"
                  >
                    <el-icon><Edit /></el-icon>
                  </el-button>
                </el-tooltip>
                <el-tooltip content="View Profile" placement="top">
                  <RouterLink
                    :to="`/user-profile/${map.username}`"
                    class="p-1.5 bg-[var(--info-btn-bg)] text-[var(--info-btn-color)] rounded hover:opacity-90 transition-all shadow-sm flex items-center justify-center font-bold"
                  >
                    <el-icon><View /></el-icon>
                  </RouterLink>
                </el-tooltip>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- ================= MOBILE CARD VIEW ================= -->
    <div class="md:hidden mt-6 space-y-4">
      <div
        v-for="(map, index) in users"
        :key="map.id"
        class="border rounded-xl p-4 shadow bg-white"
      >
        <!-- Header -->
        <div class="flex justify-between items-center mb-2">
          <h3 class="font-semibold text-gray-800">
            {{ index + 1 }}. {{ map.name ?? map.username }}
          </h3>
          <span
            class="text-xs px-2 py-1 rounded-full"
            :class="map.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
          >
            {{ map.is_active ? 'Active' : 'Inactive' }}
          </span>
        </div>

        <!-- Body -->
        <div class="text-sm space-y-1 text-gray-600">
          <p><strong>Role:</strong> {{ map.roles?.[0]?.name ?? 'N/A' }}</p>
          <p>
            <strong>Company:</strong>
            <span class="text-blue-600 font-medium cursor-pointer" @click="openUserModal(map)">
              {{ map.assign_users?.length ?? 0 }}
            </span>
          </p>

          <p>
            <strong>Last Login:</strong>
            {{
              map.last_login_at
                ? dayjs(map.last_login_at).format('DD MMM YYYY, hh:mm A')
                : 'Not Login'
            }}
          </p>
        </div>

        <!-- Actions -->
        <div class="flex gap-2 mt-3">
          <el-tooltip content="Edit User" placement="top">
            <el-button @click="openModal(map)" class="flex-1 !bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] font-bold border-none shadow-sm hover:opacity-90">
              Edit
            </el-button>
          </el-tooltip>
          <el-tooltip content="View Profile" placement="top">
            <RouterLink
              :to="`/user-profile/${map.username}`"
              class="flex-1 py-1 bg-[var(--info-btn-bg)] text-[var(--info-btn-color)] font-bold rounded text-center shadow-sm hover:opacity-90"
            >
              View
            </RouterLink>
          </el-tooltip>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="pagination.total > 0" class="mt-1 flex justify-end">
      <el-pagination
        background
        layout="prev, pager, next, total"
        :current-page="pagination.current_page"
        :page-size="pagination.per_page"
        :total="pagination.total"
        @current-change="store.goToPage"
      />
    </div>

    <el-dialog
      v-model="isModalOpen"
      :title="null"
      :width="dialogWidth"
      top="6vh"
      class="!rounded-2xl overflow-hidden"
      :destroy-on-close="true"
    >
      <!-- Custom Header -->
      <template #header>
        <div class="sticky top-0 z-10 bg-white/90 backdrop-blur border-b px-6 py-4">
          <div class="flex items-start justify-between gap-4">
            <div>
              <h2 class="text-lg font-semibold text-gray-800">
                {{ isEdit ? 'Edit User' : 'Add User' }}
              </h2>
              <p class="text-sm text-gray-500">
                Fill the information below. Fields marked * are required.
              </p>
            </div>

            <el-tag :type="isEdit ? 'warning' : 'success'" effect="light" round>
              {{ isEdit ? 'Update Mode' : 'Create Mode' }}
            </el-tag>
          </div>
        </div>
      </template>

      <div class="px-6 py-5">
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-position="top"
          size="large"
          class="space-y-5"
        >
          <!-- BASIC INFORMATION -->
          <el-card shadow="never" class="!rounded-2xl border border-gray-100">
            <template #header>
              <div class="flex items-center gap-2 text-gray-700 font-semibold">
                <el-icon><User /></el-icon>
                <span>Basic Information</span>
              </div>
            </template>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Full Name -->
              <div>
                <el-form-item label="Full Name" prop="name" class="!mb-1">
                  <el-input v-model="form.name" placeholder="Enter full name" clearable>
                    <template #prefix>
                      <el-icon><User /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
                <p v-if="store.errors.name" class="text-xs text-red-500 mt-1">
                  {{ store.errors.name }}
                </p>
              </div>

              <!-- Username -->
              <div>
                <el-form-item label="Login Name" prop="username" class="!mb-1">
                  <el-input v-model="form.username" placeholder="Enter username" clearable>
                    <template #prefix>
                      <el-icon><Avatar /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
                <p v-if="store.errors.username" class="text-xs text-red-500 mt-1">
                  {{ store.errors.username }}
                </p>
              </div>

              <!-- Email -->
              <div>
                <el-form-item label="Email" prop="email" class="!mb-1">
                  <el-input v-model="form.email" placeholder="Enter email" clearable>
                    <template #prefix>
                      <el-icon><Message /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
                <p v-if="store.errors.email" class="text-xs text-red-500 mt-1">
                  {{ store.errors.email }}
                </p>
              </div>

              <!-- Phone -->
              <div>
                <el-form-item label="Phone" prop="phone" class="!mb-1">
                  <el-input
                    v-model="form.phone"
                    placeholder="01XXXXXXXXX"
                    clearable
                    maxlength="11"
                    @input="form.phone = form.phone.replace(/\D/g, '')"
                  >
                    <template #prefix>
                      <el-icon><Phone /></el-icon>
                    </template>
                    <template #prepend>+88</template>
                  </el-input>
                </el-form-item>
                <p v-if="store.errors.phone" class="text-xs text-red-500 mt-1">
                  {{ store.errors.phone }}
                </p>
              </div>

              <!-- Comapny el-option use-->
              <div>
                <el-form-item label="Company" prop="company" class="!mb-1">
                  <el-select
                    v-model="form.assign_user_id"
                    placeholder="Select company"
                    clearable
                    filterable
                    :disabled="!userShowFilter"
                  >
                    <el-option
                      v-for="option in filterUsers.value"
                      :key="option.id"
                      :label="option.name"
                      :value="option.id"
                    />
                  </el-select>
                </el-form-item>
                <p v-if="store.errors.company" class="text-xs text-red-500 mt-1">
                  {{ store.errors.company }}
                </p>
              </div>
              <!-- Employer Id el-select -->
              <div>
                <el-form-item label="Employer ID" prop="employer_id" class="!mb-1">
                  <el-select
                    v-model="form.assign_thana_id"
                    placeholder="Select employer id"
                    clearable
                    filterable
                    :disabled="!showFilter"
                  >
                 
                  </el-select>
                </el-form-item>
                <p v-if="store.errors.employer_id" class="text-xs text-red-500 mt-1">
                  {{ store.errors.employer_id }}
                </p>
              </div>
              <!-- Status -->
              <div class="md:col-span-2">
                <el-form-item label="Status" class="!mb-0">
                  <div
                    class="w-full flex items-center justify-between rounded-xl border border-gray-100 px-4 py-3"
                  >
                    <div>
                      <p class="font-medium text-gray-800">
                        {{ form.is_active == '1' ? 'Active' : 'Inactive' }}
                      </p>
                      <p class="text-xs text-gray-500">Toggle to enable/disable this account.</p>
                    </div>

                    <el-switch
                      v-model="form.is_active"
                      active-value="1"
                      inactive-value="0"
                      inline-prompt
                      active-text="ON"
                      inactive-text="OFF"
                    />
                  </div>
                </el-form-item>
              </div>
            </div>
          </el-card>

          <!-- SECURITY (Create only) -->
          <el-card v-if="!isEdit" shadow="never" class="!rounded-2xl border border-gray-100">
            <template #header>
              <div class="flex items-center gap-2 text-gray-700 font-semibold">
                <el-icon><Lock /></el-icon>
                <span>Security</span>
              </div>
            </template>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Password -->
              <div>
                <el-form-item label="Password" prop="password" class="!mb-1">
                  <el-input
                    v-model="form.password"
                    placeholder="Enter password"
                    show-password
                    clearable
                  >
                    <template #prefix>
                      <el-icon><Lock /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
                <p v-if="store.errors.password" class="text-xs text-red-500 mt-1">
                  {{ store.errors.password }}
                </p>
                <p class="text-xs text-gray-500 mt-1">
                  Tip: Use 8+ chars with upper, lower, number & symbol.
                </p>
              </div>

              <!-- Confirm Password -->
              <div>
                <el-form-item label="Confirm Password" prop="confirm_password" class="!mb-1">
                  <el-input
                    v-model="form.confirm_password"
                    placeholder="Confirm password"
                    show-password
                    clearable
                  >
                    <template #prefix>
                      <el-icon><CircleCheck /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
                <p v-if="store.errors.confirm_password" class="text-xs text-red-500 mt-1">
                  {{ store.errors.confirm_password }}
                </p>
              </div>
            </div>
          </el-card>
        </el-form>
      </div>

      <!-- Sticky Footer -->
      <template #footer>
        <div class="sticky bottom-0 bg-white/90 backdrop-blur border-t px-6 py-4">
          <div class="flex items-center justify-between">
            <p class="text-xs text-gray-500">By saving, you confirm the data is correct.</p>

            <div class="flex gap-2">
              <el-tooltip content="Cancel and Close" placement="top">
                <el-button class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] border-none hover:opacity-90 font-bold" @click="isModalOpen = false">Cancel</el-button>
              </el-tooltip>
              <el-tooltip :content="isEdit ? 'Update User Information' : 'Permanent Save User'" placement="top">
                <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold !rounded-xl shadow-sm" @click="saveUser" :loading="saving">
                  <el-icon class="mr-1"><Check /></el-icon>
                  {{ isEdit ? 'Update User' : 'Create User' }}
                </el-button>
              </el-tooltip>
            </div>
          </div>
        </div>
      </template>
    </el-dialog>

    <!-- ================= USER MODAL ================= -->
    <el-dialog v-model="userModal" title="Assigned Company List" :width="dialogWidth" destroy-on-close>
      <template v-if="selectedRow?.assign_users?.length">
        <!-- ================= DESKTOP TABLE (md+) ================= -->
        <div class="hidden md:block overflow-x-auto rounded-xl shadow-lg bg-white">
          <table class="min-w-full border border-gray-200">
            <thead class="bg-gray-800 text-white">
              <tr class="text-center text-sm uppercase">
                <th class="px-4 py-3 w-14">SL</th>
                <th class="px-4 py-3 text-left">Name</th>
                <th class="px-4 py-3 text-left">User Name</th>
                <th class="px-4 py-3">Phone</th>
                <th class="px-4 py-3">Status</th>
                <th class="px-4 py-3">Last Login</th>
              </tr>
            </thead>

            <tbody class="divide-y text-sm">
              <tr
                v-for="(user, index) in selectedRow.assign_users"
                :key="user.id"
                class="hover:bg-gray-50"
              >
                <td class="px-4 py-3 text-center font-semibold">
                  {{ index + 1 }}
                </td>

                <td class="px-4 py-3 font-medium">
                  {{ user.name }}
                </td>

                <td class="px-4 py-3 text-gray-600">
                  {{ user.username }}
                </td>

                <td class="px-4 py-3 text-center">
                  <span class="px-3 py-1 text-xs rounded-full bg-blue-100 text-blue-700">
                    {{ user.phone }}
                  </span>
                </td>

                <td class="px-4 py-3 text-center">
                  <span
                    class="px-3 py-1 text-xs rounded-full font-semibold"
                    :class="
                      user.status === 'active'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    "
                  >
                    {{ user.status === 'active' ? 'Active' : 'Inactive' }}
                  </span>
                </td>

                <td class="px-4 py-3 text-center text-gray-600">
                  <span v-if="user.last_login_at">
                    {{ dayjs(user.last_login_at).format('DD MMM YYYY, hh:mm A') }}
                  </span>
                  <span v-else class="italic text-gray-400"> Not Logged In </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- ================= MOBILE CARD VIEW (sm) ================= -->
        <div class="md:hidden space-y-4">
          <div
            v-for="(user, index) in selectedRow.assign_users"
            :key="user.id"
            class="border rounded-xl p-4 shadow-sm bg-white"
          >
            <div class="flex justify-between items-center mb-2">
              <h3 class="font-semibold text-gray-800">{{ index + 1 }}. {{ user.name }}</h3>

              <span
                class="px-2 py-1 text-xs rounded-full font-semibold"
                :class="
                  user.status === 'active'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                "
              >
                {{ user.status === 'active' ? 'Active' : 'Inactive' }}
              </span>
            </div>

            <p class="text-sm text-gray-600"><strong>Username:</strong> {{ user.username }}</p>

            <p class="text-sm mt-1">
              <strong>Phone:</strong>
              <span class="text-blue-600 font-medium">{{ user.phone }}</span>
            </p>

            <p class="text-sm mt-1 text-gray-500">
              <strong>Last Login:</strong>
              <span v-if="user.last_login_at">
                {{ dayjs(user.last_login_at).format('DD MMM YYYY, hh:mm A') }}
              </span>
              <span v-else class="italic">Not Logged In</span>
            </p>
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
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useUserStore } from '../../stores/user/userStore'
import { storeToRefs } from 'pinia'
import { debounce } from 'lodash'
import UserFilterComponent from '@/components/filter/UserFilterComponent.vue'
import { User, Avatar, Message, Phone, Lock, CircleCheck, Edit, View, Download, Printer, Check } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const isActiveUser = ref(true)

// Modal Responsiveness logic
const windowWidth = ref(window.innerWidth)
const updateWidth = () => {
  windowWidth.value = window.innerWidth
}

onMounted(() => {
  window.addEventListener('resize', updateWidth)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateWidth)
})

const dialogWidth = computed(() => {
  if (windowWidth.value < 768) return '95%'
  if (windowWidth.value < 1024) return '85%'
  return '980px'
})

const toggleActiveUser = async () => {
  isActiveUser.value = !isActiveUser.value

  // ✅ merge filters (do NOT overwrite)
  store.filters = {
    ...store.filters,
    status: isActiveUser.value == 1 ? 'active' : 'inactive',
  }

  // remove null values (optional but recommended)
  Object.keys(store.filters).forEach(
    (key) => store.filters[key] === null && delete store.filters[key],
  )

  await store.fetchUsers(1)
}

// modal state
const selectedRow = ref(null)
const thanaModal = ref(false)
const userModal = ref(false)

const filterComponentRef = ref(null)


const openUserModal = (row) => {
  selectedRow.value = row
  userModal.value = true
}

const title = 'Users'

// Function to generate label for each user
function getUserLabel(user) {
  if (!user.assign_thanas || user.assign_thanas.length === 0) {
    return `${user.name} → No Thana`
  }
  const thanas = user.assign_thanas.map((t) => t.name || 'No Name').join(', ')
  return `${user.name} → ${thanas}`
}

const onSelectedItem = async ({ category, id }) => {
  if (category && id) {
    // console.log("Fetching users for:", category, id);

    // Set filters dynamically
    store.filters = { [category]: id }
    store.filters = {
      ...store.filters,
      status: isActiveUser.value == 1 ? 'active' : 'inactive',
    }

    // Fetch users
    await store.fetchUsers(1)
  } else {
    console.log('No category or id selected, fetching all users.')

    // Clear filters
    store.filters = {}

    // Fetch all users
    await store.fetchUsers(1)
  }

  // console.log("Selected Item:", category, id);
}

const user = JSON.parse(localStorage.getItem('user')) || null
const store = useUserStore()
const { users, filterUsers, pagination, filters, loading, error } = storeToRefs(store)

const showFilter = ref(0) // controls visibility of filter div
const userShowFilter = ref(0) // controls visibility of filter div
const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const errors = ref({})
const formRef = ref(null)

const form = ref({
  id: null,
  username: '',
  name: '',
  email: '',
  phone: '',
  password: '',
  assign_user_id: '',
  assign_thana_id: '',
  is_assign_user_id: false,
  is_assign_thana_id: false,
  is_active: 1,
})

// Loading & Progress
const isLoading = ref(false)
const progress = ref(0)
// const loading = ref(false);



function downloadExcel() {
  if (!users.value || users.value.length === 0) return

  // Define Headers
  const baseHeaders = ['Serial No', 'User Name', 'User Emp Id', 'Phone', 'Assign Role']
  const headerRow = baseHeaders.join(',')

  // Map Data
  const rows = users.value.map((item, index) => {
    const serial = index + 1 + (pagination.value.current_page - 1) * pagination.value.per_page
    return [
      serial,
      `"${item.name ?? ''}"`,
      `"${item.username ?? ''}"`,
      `"${item.phone ?? ''}"`,
      `"${item.map?.roles?.[0]?.name ?? ''}"`, // safe optional chaining
    ].join(',')
  })

  // Combine headers and rows
  const csvContent = '\uFEFF' + [headerRow, ...rows].join('\r\n')

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.setAttribute('download', 'users.csv')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// =======================
// Print / PDF
// =======================
function printPdf() {
  window.print()
}

// =======================
// Data Fetching
// =======================
async function refreshData() {
  loading.value = true
  try {
    // Clear filters

    // 🔹 Reset filter component UI
    if (filterComponentRef.value) {
      filterComponentRef.value.reset()
    }
    store.filters = {
      ...store.filters,
      status: isActiveUser.value == 1 ? 'active' : 'inactive',
    }

    await store.fetchUsers(1)
    console.log('users fetched successfully')
  } catch (err) {
    console.error('Error fetching oters:', err)
  } finally {
    loading.value = false
  }
}

// Table columns
const tableFields = [
  { key: 'username', label: 'User Name' },
  { key: 'name', label: 'Name' },
  { key: 'roles', label: 'Assign Role' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'is_active', label: 'Status' },
  { key: 'user_map', label: 'User Comapany' },
  { key: 'last_login_at', label: 'Last Login' },
]

function openModal(item = null) {
  resetForm()
  // Always load base filters
  store.fetchUserFilter()

  if (item) {
    // console.log('🟢 Edit mode item:', item);

    isEdit.value = true
    form.value = {
      ...item,
      id: item.id,
    }
    // Assume `item` is the user map record from API
    form.value.is_active = item.is_active

    form.value.is_assign_thana = !!item.map?.is_assign_thana
    form.value.is_assign_user = !!item.map?.is_assign_user
    showFilter.value = item.map?.is_assign_thana == 1 ? 1 : 0 // ensure number 1 or 0
    userShowFilter.value = item.map?.is_assign_user == 1 ? 1 : 0 // ensure number 1 or 0

    // Usage
    preloadCascadingSelects(item)
  } else {
    console.log('🆕 Create mode')
    isEdit.value = false
  }

  isModalOpen.value = true
}

async function preloadCascadingSelects(item) {
  // Division → Region
  if (item.map.assign_thana_id) {
    form.value.assign_thana_id = item.map.assign_thana_id // store ID
  }
  if (item.map.assign_user_id) {
    form.value.assign_user_id = item.map.assign_user_id // store ID
  }
}

// ✅ 5. form reset
const resetForm = () => {
  form.value = {
    id: null,
    name: '',
    password: '',
    phone: '',
    assign_user_id: '',
    assign_thana_id: '',
    email: '',
    is_assign_thana: false,
    is_assign_user: false,
  }
}

const rules = {
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  username: [{ required: true, message: 'User Name is required', trigger: ['blur', 'change'] }],
  phone: [{ pattern: /^\d{11}$/, message: 'Phone must be exactly 11 digits', trigger: 'blur' }],
  password: [
    { required: true, message: 'Password is required', trigger: 'blur' },
    { min: 6, message: 'Password must be at least 6 characters', trigger: 'blur' },
  ],
  confirm_password: [
    { required: true, message: 'Confirm Password is required', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== form.value.password) {
          callback(new Error('Passwords do not match'))
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
}

// ✅ 6. main save function
async function saveUser() {
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    // reset previous errors
    store.clearErrors()

    saving.value = true
    // assifn is_assign_thana based on showFilter
    form.value.is_assign_thana = showFilter.value
    form.value.is_assign_user = userShowFilter.value
    try {
      if (isEdit.value) {
        // Update existing user
        await store.updateUser(form.value.id, form.value)
        console.log('User updated successfully')
        isModalOpen.value = false
      } else {
        // Create new user
        await store.createUser(form.value)
        console.log('User created successfully')
        isModalOpen.value = false
      }
      await store.fetchUsers(this.pagination.current_page)
      isModalOpen.value = false
    } catch (error) {
      console.error('Error saving user:', error)
      errors.value = error.response?.data?.errors || {}
    } finally {
      saving.value = false
    }
  })
}

onMounted(async () => {
  // 🔹 Reset filter component UI
  if (filterComponentRef.value) {
    filterComponentRef.value.reset()
  }
  store.filters = {
    ...store.filters,
    status: isActiveUser.value == 1 ? 'active' : 'inactive',
  }
  await store.fetchUsers(1)
})
</script>

<style scoped>
.th {
  border: 1px solid #1e40af;
  padding: 0.5rem 1rem;
  text-align: left;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
}

.td {
  border: 1px solid #d1d5db;
  padding: 0.5rem 1rem;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
}

.page-btn {
  padding: 0.25rem 0.75rem;
  background: #e5e7eb;
  border-radius: 0.375rem;
  font-weight: 600;
  cursor: pointer;
}

/* Global Print Styles */
@media print {
  /* Hide everything by default */
  body * {
    visibility: hidden;
  }

  /* But show the mob container and its children */
  .mob,
  .mob * {
    visibility: visible;
  }

  /* Position the print area */
  .mob {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    margin: 0;
    padding: 0;
  }

  /* Hide specific elements inside .mob that we don't want */
  .mob button,
  .mob .el-button,
  .mob .bg-white.rounded-2xl,
  /* Filter section container */
  .mob .bg-secondary,
  /* Although we want the header, maybe change its color? */
  .mob .el-pagination,
  .mob .no-print {
    display: none !important;
  }

  /* Ensure table headers are visible and styled for print */
  .mob thead {
    background-color: #f3f4f6 !important;
    /* Light gray for print */
    color: #000 !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .mob thead tr {
    background-color: #f3f4f6 !important;
  }

  /* Adjust table layout for print */
  .mob .overflow-y-auto {
    overflow: visible !important;
    max-height: none !important;
  }

  .mob table {
    width: 100%;
    border-collapse: collapse;
    font-size: 10pt;
  }
}
</style>
