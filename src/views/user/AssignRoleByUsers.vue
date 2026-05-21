<template>
    <div class="role-page">
        <div class="page-header">
            <div>
                <h1><el-icon class="mr-2"><Lock /></el-icon>Role Wise users</h1>
                <p>Control roles & permissions & Users across the system</p>
            </div>


        </div>
        <div class="card">
            <div class="card-header flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <h2 class="flex items-center gap-2">
                    <el-icon><List /></el-icon> Assign User By Role List
                </h2>

                <div class="flex items-center gap-2">

                    <!-- <el-button v-can="'role-create'" type="primary" @click="openModal(null)">
                        <i class="ri-add-line mr-1"></i> New Assign User By Role
                    </el-button> -->
                </div>
            </div>

            <el-table :data="store.roles" stripe class="light-table" :cell-style="{ padding: '12px 0', backgroundColor: 'var(--table-body-bg)', color: 'var(--table-body-color)' }" :header-cell-style="{ backgroundColor: 'var(--table-header-bg)', color: 'var(--table-header-color)' }"
                v-loading="store.loading">
                <el-table-column label="#" width="60">
                    <template #default="scope">
                        {{ ((store.pagination.current_page || 1) - 1) * (store.pagination.per_page || 10) + scope.$index
                            + 1 }}
                    </template>
                </el-table-column>

                <el-table-column label="Role">
                    <template #default="{ row }">
                        <div class="role-info">
                            <span class="role-pill"></span>
                            <span class="role-name">{{ row.name }}</span>
                        </div>
                    </template>
                </el-table-column>

                <el-table-column label="Users">
                    <template #default="{ row }">
                        <el-tag type="info" effect="light" round style="cursor: pointer" @click="openUsersModal(row)">
                            {{ row.assignUsers?.length || 0 }} Users
                        </el-tag>
                    </template>

                </el-table-column>

                <el-table-column label="Assign User Update" width="120" align="center">
                    <template #default="{ row }">
                        <div class="flex gap-2 justify-center">


                            <!-- Assign Users Button -->
                            <el-tooltip content="Assign Users" placement="top">
                                <el-button v-can="'assign-user-permission'" circle class="!bg-[var(--success-btn-bg)] !text-[var(--success-btn-color)] border-none hover:opacity-90 shadow-sm transition-all" size="small"
                                    @click="openModal(row, 'users')">
                                    <el-icon><UserFilled /></el-icon>
                                </el-button>
                            </el-tooltip>
                        </div>
                    </template>


                </el-table-column>
            </el-table>

            <el-pagination
                v-if="store.pagination.total"
                class="pagination"
                background
                layout="total, sizes, prev, pager, next"
                v-model:current-page="store.pagination.current_page"
                v-model:page-size="store.pagination.per_page"
                :page-sizes="[10, 25, 50, 100]"
                :total="store.pagination.total"
                @size-change="onPageSizeChange"
                @current-change="store.goToPage"
            />
        </div>

        <div v-if="currentModalType === 'users'">
            <el-dialog v-model="isModalOpen" width="95%" :style="{ maxWidth: '1000px' }" destroy-on-close class="light-modal split-pane-modal" :show-close="false">

                <!-- Header -->
                <template #header>
                    <div class="split-modal-header">
                       <div>
                          <h3 class="flex items-center text-xl text-gray-800 font-bold mb-1">
                              <el-icon class="mr-2 text-green-600">
                                  <component :is="isEdit ? Edit : UserFilled" />
                              </el-icon>
                              {{ isEdit ? 'Update Assigned Users' : 'Assign New Users' }}
                          </h3>
                          <p class="modal-subtitle text-gray-500 text-sm">
                              Assign users to the "{{ form.name }}" role automatically split by alphabetical groups.
                          </p>
                       </div>
                       <el-tooltip content="Close" placement="top">
                          <el-button circle class="hover:bg-gray-100 border-none" @click="isModalOpen = false">
                             <el-icon class="text-lg text-gray-600"><Close /></el-icon>
                          </el-button>
                       </el-tooltip>
                    </div>
                </template>

                <div class="split-pane-container" v-loading="saving" element-loading-text="Assigning Users..." element-loading-background="rgba(255,255,255,0.7)">
                   <!-- Top Form Row inside Container -->
                   <div class="role-name-row bg-white border-b border-gray-200 p-4">
                      <el-form ref="formRef" :model="form" :rules="assignRules" label-position="top" class="flex-1" @submit.prevent>
                       <el-form-item label="Selected Role:" prop="role_id" class="!mb-0 font-bold w-full md:w-1/2">
                         <el-select v-model="form.role_id" placeholder="Select Role" disabled class="w-full">
                             <el-option v-for="role in store.roles" :key="role.id" :label="role.name" :value="role.id" />
                         </el-select>
                       </el-form-item>
                      </el-form>
                   </div>

                   <!-- Panes -->
                   <div class="flex flex-col md:flex-row h-[700px] md:h-[550px] overflow-hidden bg-gray-50">
                     <!-- Left Pane: Alphabet Groups -->
                     <div class="w-full md:w-[320px] h-[250px] md:h-full shrink-0 bg-white border-b md:border-b-0 md:border-r border-gray-200 flex flex-col pointer-events-auto z-10">
                        <div class="p-3 border-b border-gray-200 bg-gray-50 flex flex-col gap-2">
                           <el-input v-model="searchQuery" placeholder="Search by name/username/phone..." clearable :prefix-icon="Search" />
                        </div>
                        <div class="flex-1 overflow-y-auto module-list nice-scroll">
                           <template v-for="(users, groupLetter) in alphabetGroups" :key="groupLetter">
                              <div 
                                 class="module-item transition-all" 
                                 :class="{'active-module': activeGroup === groupLetter}"
                                 @click="activeGroup = groupLetter"
                              >
                                 <div class="flex justify-between items-center w-full">
                                    <div class="flex items-center gap-2 flex-1">
                                       <div class="w-8 h-8 rounded bg-gray-100 flex items-center justify-center font-bold text-gray-600 border border-gray-200">
                                          {{ groupLetter }}
                                       </div>
                                       <span class="font-semibold text-sm truncate" :class="activeGroup === groupLetter ? 'text-green-700' : 'text-gray-700'">Users {{ groupLetter }}</span>
                                    </div>
                                    <el-tag size="small" :type="getGroupSelectionCount(groupLetter) === users.length ? 'success' : (getGroupSelectionCount(groupLetter) > 0 ? 'warning' : 'info')" effect="light" class="ml-2 font-mono">
                                      {{ getGroupSelectionCount(groupLetter) }}/{{ users.length }}
                                    </el-tag>
                                 </div>
                              </div>
                           </template>
                           <div v-if="Object.keys(alphabetGroups).length === 0" class="p-4 text-center text-gray-400 italic text-sm">
                              No users match your criteria
                           </div>
                        </div>
                     </div>

                     <!-- Right Pane: Users Grid -->
                     <div class="flex-1 flex flex-col bg-gray-50/50 relative overflow-hidden h-[450px] md:h-full">
                        <template v-if="activeGroup && alphabetGroups[activeGroup]">
                           <div class="p-4 border-b border-gray-200 bg-white flex flex-col sm:flex-row justify-between sm:items-center sticky top-0 z-10 shadow-sm gap-2">
                              <div class="flex items-center gap-3">
                                 <div class="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center font-bold text-green-700 border border-green-200 shadow-sm text-lg shrink-0">
                                    {{ activeGroup }}
                                 </div>
                                 <h4 class="text-lg font-bold text-gray-800">Assign Users</h4>
                              </div>
                              <el-switch
                                 v-model="isCurrentGroupAllSelected"
                                 active-text="Select All in Group"
                                 inactive-text="Select All"
                                 class="custom-state-switch"
                                 :style="`--el-switch-on-color: var(--success-btn-bg, #10b981); --el-switch-off-color: #000000;`"
                                 @change="toggleCurrentGroup"
                              />
                           </div>
                           
                           <div class="flex-1 overflow-y-auto p-4 nice-scroll">
                              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                                 <div v-for="user in alphabetGroups[activeGroup]" :key="user.id" 
                                    class="perm-row flex items-center p-3 rounded-xl border border-gray-200 bg-white hover:border-green-300 transition-colors shadow-sm cursor-pointer"
                                    @click.self="toggleUser(user.id)"
                                 >
                                    <div class="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 font-bold mr-3 shrink-0 pointer-events-none">
                                       {{ user.name?.charAt(0).toUpperCase() || user.username?.charAt(0).toUpperCase() || '?' }}
                                    </div>
                                    <div class="flex flex-col select-none pointer-events-none flex-1 truncate pr-2">
                                       <span class="font-bold text-gray-800 truncate" :class="{'text-green-700': form.users.includes(user.id)}">{{ user.name || user.username }}</span>
                                       <div class="flex items-center text-xs text-gray-500 font-mono mt-0.5 gap-2">
                                          <span class="truncate"><el-icon class="mr-0.5"><User /></el-icon>{{ user.username }}</span>
                                          <span v-if="user.phone" class="truncate"><el-icon class="mr-0.5"><Phone /></el-icon>{{ user.phone }}</span>
                                       </div>
                                    </div>
                                     <el-switch
                                        :model-value="form.users.includes(user.id)"
                                        @change="toggleUser(user.id)"
                                        class="custom-state-switch"
                                        :style="`--el-switch-on-color: var(--success-btn-bg, #10b981); --el-switch-off-color: #000000;`"
                                     />
                                 </div>
                              </div>
                           </div>
                        </template>
                        <template v-else>
                           <div class="flex-1 flex flex-col items-center justify-center text-gray-400">
                              <el-icon class="text-6xl mb-4 opacity-50"><Avatar /></el-icon>
                              <p class="text-lg font-medium">Select a group from the left panel</p>
                              <p class="text-sm mt-1 opacity-70">to assign users exactly</p>
                           </div>
                        </template>
                     </div>
                   </div>
                </div>

                <!-- Footer -->
                <template #footer>
                   <div class="flex flex-col sm:flex-row justify-between items-center w-full px-2 gap-3">
                      <div class="text-sm font-semibold text-gray-600 bg-green-50 px-3 py-1.5 rounded text-green-800 border border-green-100 w-full sm:w-auto text-center">
                         Total Users Assigned to {{ form.name }}: <span class="font-black font-mono text-green-900 ml-1">{{ form.users.length }}</span> / {{ filteredUsers.length }}
                      </div>
                      <div class="flex gap-2 w-full sm:w-auto justify-end">
                         <el-tooltip content="Discard and Close" placement="top">
                            <el-button class="border-none hover:opacity-90 font-bold px-4 sm:px-6 shadow-sm" style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;" @click="isModalOpen=false">Cancel</el-button>
                         </el-tooltip>
                         <el-tooltip :content="isEdit ? 'Update Assigned Users' : 'Assign Users to Role'" placement="top">
                            <el-button class="border-none hover:opacity-90 font-bold px-4 sm:px-8 shadow-sm flex-1 sm:flex-none" style="background-color: var(--save-btn-bg) !important; color: var(--save-btn-color) !important;" :loading="saving" @click="saveAssignRole">
                                <el-icon class="mr-1"><component :is="isEdit ? Check : Plus" /></el-icon>
                                {{ isEdit ? 'Update Assigned Users' : 'Assign Users' }}
                            </el-button>
                         </el-tooltip>
                      </div>
                   </div>
                </template>

            </el-dialog>
        </div>

        <!-- uswer view modal  -->
        <el-dialog v-model="usersModalVisible" title="Assigned Users" width="95%" :style="{ maxWidth: '600px' }" destroy-on-close>
            <el-table :data="selectedRoleUsers" border size="small">
                <el-table-column prop="name" label="Name" />
                <el-table-column prop="username" label="Username" />
                <el-table-column prop="phone" label="Phone" />
            </el-table>

            <template #footer>
                <el-tooltip content="Close List" placement="top">
                    <el-button class="border-none hover:opacity-90 font-bold px-6" style="background-color: var(--info-btn-bg) !important; color: var(--info-btn-color) !important;" @click="usersModalVisible = false">
                        Close
                    </el-button>
                </el-tooltip>
            </template>
        </el-dialog>


    </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Lock, List, UserFilled, Edit, Close, Search, User, Phone, Avatar, Check, Plus } from '@element-plus/icons-vue'
import { debounce } from 'lodash'
// Assumed path
import { assignRoleByUsersStore } from '@/stores/user/setup/assignRoleByUsersStore'


const usersModalVisible = ref(false)
const selectedRoleUsers = ref([])

const openUsersModal = (row) => {
    selectedRoleUsers.value = row.assignUsers || []
    usersModalVisible.value = true
}
const store = assignRoleByUsersStore()
const searchQuery = ref('')

const formRef = ref(null)
const isModalOpen = ref(false)
const isEdit = ref(false)
const currentModalType = ref('permissions') // 'permissions' or 'users'
const saving = ref(false)

const assignUsers = ref([]);

const form = ref({
    id: null,
    name: '',
    role_id: '',
    users: [],
})

const assignRules = ref({
    role_id: [
        { required: true, message: 'Select a role', trigger: 'change' }
    ],
    users: [
        {
            validator: (rule, value) => {
                if (!value || !Array.isArray(value) || value.length < 1) {
                    return new Error('Select at least one user');
                }
                return true;
            },
            trigger: 'change'
        }
    ]
});
// Pagination + Columns
const currentPage = ref(1)
const pageSize = ref(100) // 3 columns × 30 users
const totalColumns = 2

// Filter users globally based on query
const filteredUsers = computed(() => {
    if (!searchQuery.value) return store.allUsers || []
    const q = searchQuery.value.toLowerCase()
    return (store.allUsers || []).filter(user =>
        (user.username && user.username.toLowerCase().includes(q)) ||
        (user.name && user.name.toLowerCase().includes(q)) ||
        (user.phone && String(user.phone).toLowerCase().includes(q))
    )
})

const activeGroup = ref('')

// Dynamically group filtered users by the first letter of their Name/Username
const alphabetGroups = computed(() => {
   const groups = {}
   filteredUsers.value.forEach(user => {
      let char = (user.name?.trim().charAt(0) || user.username?.trim().charAt(0) || '#').toUpperCase()
      if (!/[A-Z]/.test(char)) {
         char = '#'
      }
      
      if (!groups[char]) {
         groups[char] = []
      }
      groups[char].push(user)
   })
   
   // Sort keys alphabetically, keeping '#' at the end
   const sortedKeys = Object.keys(groups).sort((a, b) => {
      if (a === '#') return 1;
      if (b === '#') return -1;
      return a.localeCompare(b);
   });
   
   const sortedGroups = {}
   sortedKeys.forEach(k => {
      sortedGroups[k] = groups[k]
   })
   
   return sortedGroups
})

// Auto-select first group letter
watch(() => Object.keys(alphabetGroups.value), (keys) => {
   if (keys.length > 0 && (!activeGroup.value || !keys.includes(activeGroup.value))) {
      activeGroup.value = keys[0]
   }
}, { immediate: true })

const getGroupSelectionCount = (charKey) => {
   if(!alphabetGroups.value[charKey]) return 0;
   const uArr = alphabetGroups.value[charKey].map(u => u.id);
   return form.value.users.filter(id => uArr.includes(id)).length;
}

const isCurrentGroupAllSelected = computed({
   get() {
      if(!activeGroup.value || !alphabetGroups.value[activeGroup.value]) return false;
      const total = alphabetGroups.value[activeGroup.value].length;
      if (total === 0) return false;
      return getGroupSelectionCount(activeGroup.value) === total;
   },
   set(val) {
      toggleCurrentGroup(val);
   }
})

const toggleCurrentGroup = (forceSet = null) => {
   if(!activeGroup.value || !alphabetGroups.value[activeGroup.value]) return;
   
   const uArr = alphabetGroups.value[activeGroup.value].map(u => u.id);
   const currentCount = getGroupSelectionCount(activeGroup.value);
   const shouldSelectAll = forceSet !== null ? forceSet : (currentCount !== uArr.length);
   
   if (shouldSelectAll) {
      // Add missing users to array
      const toAdd = uArr.filter(id => !form.value.users.includes(id));
      form.value.users.push(...toAdd);
   } else {
      // Remove all for this group
      form.value.users = form.value.users.filter(id => !uArr.includes(id));
   }
}

const toggleUser = (id) => {
  const i = form.value.users.indexOf(id)
  if (i === -1) {
    form.value.users.push(id)
  } else {
    form.value.users.splice(i, 1)
  }
}




const handleSearch = debounce(() => {
    store.searchRoles(searchQuery.value)
}, 300)

const openModal = async (item = null, type = 'permissions') => {

    if (!isModalOpen.value) {
        resetForm()
    }
    if (searchQuery.value) {
        searchQuery.value = ''
    }

    currentModalType.value = type

    if (item) {
        isEdit.value = true

        // fetch assigned users ONLY for user modal
        if (type === 'users') {
            await store.fetchAssignUsers(item.id)
        }

        form.value = {
            id: item.id,
            name: item.name,
            role_id: item.id,
            users: type === 'users'
                ? [...store.assignUsers]
                : []
        }

    } else {
        isEdit.value = false

        form.value = {
            id: null,
            name: '',
            role_id: null,
            users: []
        }
    }

    isModalOpen.value = true
}




const saveAssignRole = async () => {
    if (!formRef.value) return

    // Validate the form before attempting to save
    await formRef.value.validate(async valid => {
        if (!valid) return

        saving.value = true
        try {
            isEdit.value
                ? await store.updateAssignUserRole(form.value)
                : await store.addAssignUserRole(form.value)

            ElMessage.success(`Assign Role ${isEdit.value ? 'updated' : 'created'} successfully`)
            isModalOpen.value = false
            // Reset form after successful save and close
            resetForm()
        } catch (error) {
            // Handle error, assuming store methods show a message on error
            ElMessage.error(`Operation failed: ${error.message || 'An unknown error occurred.'}`)
        } finally {
            saving.value = false
        }
    })
}
const deleteAssignUserRole = async (id) => {
    try {
        await ElMessageBox.confirm(
            'Are you sure you want to remove this role assignment?',
            'Confirm Delete',
            {
                confirmButtonText: 'Delete',
                cancelButtonText: 'Cancel',
                type: 'warning',
            }
        )

        saving.value = true

        await store.deleteAssignUserRole(id)

        ElMessage.success('User role assignment deleted successfully')
        resetForm()

    } catch (error) {
        // User cancelled or error occurred
        if (error !== 'cancel') {
            ElMessage.error(`Delete failed: ${error.message || 'An unknown error occurred'}`)
        }
    } finally {
        saving.value = false
    }
}

const resetForm = () => {
    // Reset form to initial state
    form.value = { id: null, name: '', users: [] }
    // Clear validation state
    if (formRef.value) {
        formRef.value.resetFields();
    }
}

function onPageSizeChange(size) {
    store.pagination.per_page = size
    store.fetchAssignUserRole(1)
}

// Fetches roles when the component is mounted
onMounted(() => store.fetchAssignUserRole(1))
</script>

<style scoped>
/* All CSS is left as is, as it's structurally sound and uses modern Tailwind CSS utilities */
/* =================================== */
/* GLOBAL STYLES & LAYOUT */
/* =================================== */

.role-page {
    @apply min-h-screen bg-gray-50 p-4 md:p-24 lg:p-12;
}

/* Header */
.page-header {
    @apply flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8;
}

.page-header h1 {
    @apply text-2xl md:text-3xl font-bold text-gray-900 flex items-center;
}

.page-header p {
    @apply text-base text-gray-500;
}

/* =================================== */
/* STATS CARDS */
/* =================================== */

.stats {
    @apply grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8;
}

.stat-card {
    @apply bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex items-center gap-4;
}

.icon-wrapper {
    @apply w-12 h-12 rounded-full flex items-center justify-center text-xl;
}

.stat-card h3 {
    @apply text-xl md:text-2xl font-bold text-gray-800;
}

.stat-card span {
    @apply text-sm text-gray-500;
}

/* =================================== */
/* MAIN CARD & TABLE */
/* =================================== */

.card {
    @apply bg-white border border-gray-200 rounded-2xl p-5 shadow-lg;
}

.card-header {
    @apply flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4;
}

.card-header h2 {
    @apply text-lg md:text-xl font-semibold text-gray-800 flex items-center;
}

.search-input {
    @apply w-full sm:w-80;
}

/* Table */
.light-table {
    @apply text-sm w-full;
}

/* Hide less important columns on mobile */
/* This media query needs to target the column based on the Element Plus table structure */
/* @media (max-width: 640px) {
    .el-table__column:nth-child(3) {
        display: none;
    }
} */

/* Role info */
.role-info {
    @apply flex items-center gap-2;
}

.role-pill {
    @apply w-2 h-2 rounded-full bg-blue-500 flex-shrink-0;
}

.role-name {
    @apply font-semibold text-gray-900 text-base;
}

.role-id {
    @apply text-xs text-gray-400 ml-2;
}

/* Pagination */
.pagination {
    @apply mt-6 flex justify-center sm:justify-end;
}

/* =================================== */
/* MODAL & PERMISSIONS */
/* =================================== */

.light-modal :deep(.el-dialog) {
    @apply rounded-2xl w-[95%] sm:w-[90%] lg:w-[1000px] xl:w-[1000px] 2xl:w-[1000px];
}

.light-modal :deep(.el-dialog__header) {
    @apply pt-6 px-6;
}

.light-modal :deep(.el-dialog__body) {
    @apply max-h-[70vh] overflow-y-auto px-6 py-4;
}

.light-modal :deep(.el-dialog__footer) {
    @apply pb-6 px-6;
}


.modal-subtitle {
    @apply text-sm text-gray-500 mt-1;
}

/* Permission Box */
.permission-box {
    @apply mt-4 border border-gray-200 rounded-xl p-4 md:p-6 bg-gray-50;
}

.permission-header {
    @apply flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 pb-3 border-b border-gray-200;
}

.permission-header strong {
    @apply text-lg font-semibold text-gray-800;
}

.tools {
    @apply flex items-center gap-2 text-sm;
}

.permission-count {
    @apply text-gray-600 font-medium;
}

/* Permission Groups */
.permission-groups {
    @apply space-y-5 max-h-[300px] sm:max-h-[320px] overflow-y-auto pr-2;
}

.permission-module-title {
    @apply text-base font-semibold text-gray-700 mb-2 mt-4;
}

/* Chips */
.chips {
    @apply flex flex-wrap gap-2;
}

.chip {
    @apply px-2 py-1 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 cursor-pointer transition whitespace-nowrap;
    @apply shadow-sm;
}

.chip:hover {
    @apply bg-gray-100 border-gray-400;
}

.chip.active {
    @apply bg-blue-600 border-blue-600 text-white shadow-md;
}

/* Scrollbar for permissions */
.permission-groups::-webkit-scrollbar {
    width: 6px;
}

.permission-groups::-webkit-scrollbar-thumb {
    background-color: #9ca3af;
    border-radius: 10px;
}

.user-column-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1px;
}

.user-column {
    border: 1px solid #eee;
    padding-left: 5px;
    border-radius: 6px;
    background: #fafafa;
}

.column-title {
    font-weight: 700;
    text-align: center;
    margin-bottom: 10px;
}

.user-checkbox {
    display: block;
    margin-bottom: 6px;
    white-space: nowrap;
}

.light-modal .el-dialog {
    /* auto width based on content */
    min-width: 320px;
    /* optional: minimum width */
}

/* Split Pane Custom Styling */
.split-pane-modal :deep(.el-dialog__header) {
   padding: 0 !important;
}

.split-pane-modal :deep(.el-dialog__body) {
   padding: 0 !important;
}

.split-modal-header {
   @apply p-6 border-b border-gray-200 bg-gray-50 flex justify-between items-start;
}

.module-item {
   @apply p-3 cursor-pointer border-b border-gray-100 hover:bg-gray-100/50 flex items-center bg-white;
}

.module-item.active-module {
   @apply bg-green-50 border-l-4 border-l-green-600 border-b-green-100;
}

.nice-scroll::-webkit-scrollbar {
  width: 6px;
}

.nice-scroll::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 10px;
}

.nice-scroll::-webkit-scrollbar-track {
  background-color: transparent;
}

/* Custom state switch for AssignRoleByUsers */
.custom-state-switch :deep(.el-switch__label) {
  color: white !important;
  background-color: #000000;
  padding: 2px 10px;
  border-radius: 4px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.custom-state-switch.is-checked :deep(.el-switch__label) {
  background-color: var(--success-btn-bg, #10b981) !important;
}

.custom-state-switch :deep(.el-switch__core) {
  border: 1px solid rgba(255, 255, 255, 0.2);
}
</style>