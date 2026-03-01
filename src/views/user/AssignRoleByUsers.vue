<template>
    <div class="role-page">
        <div class="page-header">
            <div>
                <h1><i class="ri-shield-line mr-2"></i>Role Wise users</h1>
                <p>Control roles & permissions & Users across the system</p>
            </div>


        </div>

        <!-- <div class="stats">

            <div class="stat-card">
                <div class="icon-wrapper bg-blue-100 text-blue-600">
                    <i class="ri-group-line"></i>
                </div>
                <div>
                    <h3>{{ store.pagination.total }}</h3>
                    <span>Total Roles</span>
                </div>
            </div>

            <div class="stat-card">
                <div class="icon-wrapper bg-green-100 text-green-600">
                    <i class="ri-check-shield-line"></i>
                </div>
                <div>
                    <h3>0</h3>
                    <span>Total Users</span>
                </div>
            </div>

        </div> -->

        <div class="card">
            <div class="card-header flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <h2 class="flex items-center gap-2">
                    <i class="ri-list-check"></i> Assign User By Role List
                </h2>

                <div class="flex items-center gap-2">

                    <!-- <el-button v-can="'role-create'" type="primary" @click="openModal(null)">
                        <i class="ri-add-line mr-1"></i> New Assign User By Role
                    </el-button> -->
                </div>
            </div>

            <el-table :data="store.roles" stripe class="light-table" :cell-style="{ padding: '12px 0' }"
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
                                <el-button v-can="'assign-user-permission'" circle type="success" plain size="small"
                                    icon="ri-user-add-line" @click="openModal(row, 'users')" />
                            </el-tooltip>
                        </div>
                    </template>


                </el-table-column>
            </el-table>

            <el-pagination v-if="store.pagination.total" class="pagination" background layout="prev, pager, next"
                :total="store.pagination.total" :page-size="store.pagination.per_page"
                :current-page="store.pagination.current_page || 1" @current-change="store.goToPage" />
        </div>

        <div v-if="currentModalType === 'users'">
            <el-dialog :class="xxl" v-model="isModalOpen" destroy-on-close class="light-modal">

                <!-- Header -->
                <template #header>
                    <h3 class="flex items-center">
                        <i :class="isEdit ? 'ri-pencil-line' : 'ri-add-line'" class="mr-2"></i>
                        {{ isEdit ? ' Update User Assign' : 'New Assign' }}
                    </h3>
                    <p class="modal-subtitle">
                        Assign users By role.
                    </p>
                </template>

                <!-- Form -->
                <el-form ref="formRef" :model="form" :rules="assignRules" label-position="top">

                    <!-- Role Selection -->
                    <el-form-item label="Role Name" prop="role_id">
                        <el-select v-model="form.role_id" placeholder="Select Role" disabled="true">
                            <el-option v-for="role in store.roles" :key="role.id" :label="role.name" :value="role.id" />
                        </el-select>
                    </el-form-item>

                    <!-- Username Search -->
                    <el-form-item label="Search User">
                        <el-input v-model="searchQuery" placeholder="Search by username..." clearable>
                            <template #prefix>
                                <i class="ri-search-line"></i>
                            </template>
                        </el-input>
                    </el-form-item>

                    <!-- Assign Users 3 Column -->
                    <el-form-item label="Assign Users" prop="users">

                        <div class="user-column-grid">
                            <div v-for="(column, colIndex) in userColumns" :key="colIndex" class="user-column">
                                <div class="column-title">Column {{ colIndex + 1 }}</div>

                                <el-checkbox v-for="(user, index) in column" :key="user.id" v-model="form.users"
                                    :label="user.id" class="user-checkbox">
                                    {{
                                        (currentPage - 1) * pageSize +
                                        colIndex * Math.ceil(paginatedUsers.length / totalColumns) +
                                        index +
                                        1
                                    }}.
                                    {{ user.username }} - {{ user.name }} - {{ user.phone }}
                                </el-checkbox>
                            </div>
                        </div>

                        <!-- Pagination -->
                        <el-pagination class="mt-4" background layout="prev, pager, next" :total="filteredUsers.length"
                            :page-size="pageSize" v-model:current-page="currentPage" />
                    </el-form-item>

                </el-form>

                <!-- Footer -->
                <template #footer>
                    <el-button @click="isModalOpen=false">Cancel</el-button>
                    <el-button type="primary" :loading="saving" @click="saveAssignRole">
                        <i :class="isEdit ? 'ri-save-line' : 'ri-check-line'" class="mr-1"></i>
                        {{ isEdit ? 'Update Assign User' : 'Assign User' }}
                    </el-button>
                </template>

            </el-dialog>
        </div>

        <!-- uswer view modal  -->
        <el-dialog v-model="usersModalVisible" title="Assigned Users" width="600px" destroy-on-close>
            <el-table :data="selectedRoleUsers" border size="small">
                <el-table-column prop="name" label="Name" />
                <el-table-column prop="username" label="Username" />
                <el-table-column prop="phone" label="Phone" />
            </el-table>

            <template #footer>
                <el-button @click="usersModalVisible = false">
                    Close
                </el-button>
            </template>
        </el-dialog>


    </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { debounce } from 'lodash'
// Assumed path
import { assignRoleByUsersStore } from '@/stores/assignRoleByUsersStore'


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

// Username search
// const searchQuery = ref('')

// Filter users by username
const filteredUsers = computed(() => {
    if (!searchQuery.value) return store.allUsers
    return store.allUsers.filter(user =>
        user.username?.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
})

// Reset page on search change
watch(searchQuery, () => {
    currentPage.value = 1
})


// Paginate filtered users
const paginatedUsers = computed(() => {
    const start = (currentPage.value - 1) * pageSize.value
    const end = start + pageSize.value
    return filteredUsers.value.slice(start, end)
})

// store.assignUsers
// Split paginated users into 3 columns
const userColumns = computed(() => {
    // store.assignUsers
    const users = paginatedUsers.value
    const perColumn = Math.ceil(users.length / totalColumns)
    return Array.from({ length: totalColumns }, (_, i) =>
        users.slice(i * perColumn, i * perColumn + perColumn)
    )
})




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
    @apply rounded-2xl w-[95%] sm:w-[90%] md:w-[900px];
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
    width: 1000px !important;
    /* auto width based on content */
    min-width: 400px;
    /* optional: minimum width */
    max-width: 90vw;
    /* optional: maximum width (viewport) */
}
</style>