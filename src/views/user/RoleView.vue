<template>
  <div class="role-page">
    <div class="page-header">
      <div>
        <h1><el-icon class="mr-2"><Lock /></el-icon>Role Management</h1>
        <p>Control roles & permissions across the system</p>
      </div>
    </div>

    <div class="stats">
      <div class="stat-card">
        <div class="icon-wrapper bg-blue-100 text-blue-600">
          <el-icon><UserFilled /></el-icon>
        </div>
        <div>
          <h3>{{ store.pagination.total }}</h3>
          <span>Total Roles</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="icon-wrapper bg-green-100 text-green-600">
          <el-icon><CircleCheck /></el-icon>
        </div>
        <div>
          <h3>{{ allPermissionsFlat.length }}</h3>
          <span>Total Permissions</span>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <h2 class="flex items-center gap-2"><el-icon><List /></el-icon> Role List</h2>

        <div class="flex items-center gap-2"  >
          <el-tooltip content="Create a New System Role" placement="top">
            <el-button v-can="'costCenterToolStripMenuItem'" @click="openModal(null)" class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold">
              <el-icon class="mr-1"><Plus /></el-icon> New Role
            </el-button>
          </el-tooltip>
        </div>
      </div>

      <el-table
        :data="store.roles"
        stripe
        class="light-table"
        :cell-style="{ padding: '12px 0', backgroundColor: 'var(--table-body-bg)', color: 'var(--table-body-color)' }"
        :header-cell-style="{ backgroundColor: 'var(--table-header-bg)', color: 'var(--table-header-color)' }"
        v-loading="store.loading"
      >
        <el-table-column label="#" width="60">
          <template #default="scope">
            {{
              ((store.pagination.current_page || 1) - 1) * (store.pagination.per_page || 10) +
              scope.$index +
              1
            }}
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

        <el-table-column label="Permissions">
          <template #default="{ row }">
            <el-tag type="info" effect="light" round>
              {{ row.permissions?.length || 0 }} permissions
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="Assign Permissions" width="120" align="center">
          <template #default="{ row }">
            <div class="flex gap-2 justify-center">
              <!-- Assign Permissions Button -->
              <el-tooltip content="Assign Permissions" placement="top">
                <el-button
                  v-can="'role-edit'"
                  circle
                  class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 shadow-sm transition-all"
                  size="small"
                  @click="openModal(row, 'permissions')"
                >
                  <el-icon><Setting /></el-icon>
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
        layout="prev, pager, next"
        :total="store.pagination.total"
        :page-size="store.pagination.per_page"
        :current-page="store.pagination.current_page || 1"
        @current-change="store.goToPage"
      />
    </div>
    <div v-if="currentModalType === 'permissions'">
      <el-dialog v-model="isModalOpen" width="95%" :style="{ maxWidth: '1000px' }" destroy-on-close class="light-modal split-pane-modal" :show-close="false">
        <template #header>
          <div class="split-modal-header">
             <div>
                <h3 class="flex items-center text-xl text-gray-800 font-bold mb-1">
                  <el-icon class="mr-2 text-blue-600">
                    <component :is="isEdit ? Edit : Lock" />
                  </el-icon>
                  {{ isEdit ? 'Edit Role & Permissions' : 'Create Role & Permissions' }}
                </h3>
                <p class="modal-subtitle text-gray-500 text-sm">
                  Assign granular permissions by selecting modules from the left pane.
                </p>
             </div>
             <el-tooltip content="Close Window" placement="top">
               <el-button circle class="hover:bg-gray-100 border-none" @click="isModalOpen = false">
                  <el-icon class="text-lg text-gray-600"><Close /></el-icon>
               </el-button>
             </el-tooltip>
          </div>
        </template>
        
        <div class="split-pane-container" v-loading="saving" element-loading-text="Saving Role..." element-loading-background="rgba(255,255,255,0.7)">
          <!-- Top Form Row inside Container -->
          <div class="role-name-row bg-white border-b border-gray-200 p-4">
             <el-form ref="formRef" :model="form" :rules="rules" label-position="top" class="flex-1" @submit.prevent>
              <el-form-item label="Role Name:" prop="name" class="!mb-4 font-bold w-full md:w-1/2">
                <el-input
                  v-model="form.name"
                  placeholder="e.g. Administrator, Store Manager"
                />
              </el-form-item>
             </el-form>
          </div>

          <!-- Panes -->
          <div class="flex flex-col md:flex-row h-[700px] md:h-[550px] overflow-hidden bg-gray-50">
            <!-- Left Pane: Modules -->
            <div class="w-full md:w-[320px] h-[250px] md:h-full shrink-0 bg-white border-b md:border-b-0 md:border-r border-gray-200 flex flex-col pointer-events-auto z-10">
               <div class="p-3 border-b border-gray-200 bg-gray-50">
                  <el-input v-model="moduleSearch" placeholder="Search Modules..." clearable :prefix-icon="Search" />
               </div>
               <div class="flex-1 overflow-y-auto module-list nice-scroll">
                  <template v-for="(group, moduleStr) in filteredModules" :key="moduleStr">
                     <div 
                        class="module-item transition-all" 
                        :class="{'active-module': activeModule === moduleStr}"
                        @click="activeModule = moduleStr"
                     >
                        <div class="flex justify-between items-center w-full">
                           <span class="font-semibold text-sm truncate flex-1" :class="activeModule === moduleStr ? 'text-blue-700' : 'text-gray-700'">{{ moduleStr }}</span>
                           <el-tag size="small" :type="getModuleSelectionCount(moduleStr) === group.length ? 'success' : (getModuleSelectionCount(moduleStr) > 0 ? 'warning' : 'info')" effect="light" class="ml-2 font-mono">
                             {{ getModuleSelectionCount(moduleStr) }}/{{ group.length }}
                           </el-tag>
                        </div>
                     </div>
                  </template>
                  <div v-if="Object.keys(filteredModules).length === 0" class="p-4 text-center text-gray-400 italic text-sm">
                     No modules found
                  </div>
               </div>
            </div>

            <!-- Right Pane: Permissions Details -->
            <div class="flex-1 flex flex-col bg-gray-50/50 relative overflow-hidden h-[450px] md:h-full">
               <template v-if="activeModule && allPermissions[activeModule]">
                  <div class="p-4 border-b border-gray-200 bg-white flex flex-col sm:flex-row justify-between sm:items-center sticky top-0 z-10 shadow-sm gap-2">
                     <div>
                        <h4 class="text-lg font-bold text-gray-800">{{ activeModule }}</h4>
                        <p class="text-xs text-gray-500 font-medium tracking-wide uppercase mt-1">Granular Resource Permissions</p>
                     </div>
                     <div class="flex items-center gap-3">
                        <el-button 
                           class="!bg-[#000000] !text-white border-none hover:opacity-80 font-semibold px-3 py-1 shadow-sm !h-auto !min-h-[28px] rounded"
                           @click="resetCurrentModule"
                        >
                           Reset
                        </el-button>
                        <el-switch
                           v-model="isCurrentModuleAllSelected"
                           active-text="Select All"
                           inactive-text="Reset All"
                           class="custom-state-switch"
                           :style="`--el-switch-on-color: var(--success-btn-bg, #10b981); --el-switch-off-color: #000000;`"
                           @change="toggleCurrentModule"
                        />
                     </div>
                  </div>
                  
<div class="flex-1 overflow-y-auto p-0 nice-scroll bg-white">
                      <!-- Grid Header -->
                      <div class="grid grid-cols-12 bg-gray-100 border-b border-gray-200 sticky top-0 z-20 px-4 py-2 text-[10px] uppercase font-black tracking-wider text-gray-600">
                         <div class="col-span-4">Resource</div>
                         <div class="col-span-1 text-center"  >Add</div>
                         <div class="col-span-1 text-center">Edit</div>
                         <div class="col-span-1 text-center">Del</div>
                         <div class="col-span-1 text-center">Print</div>
                         <div class="col-span-1 text-center">Read</div>
                         <div class="col-span-1 text-center">Show</div>
                         <div class="col-span-2 text-right">All</div>
                      </div>

                      <div class="divide-y divide-gray-100">
                         <div v-for="resource in allPermissions[activeModule]" :key="resource.value" 
                            class="grid grid-cols-12 items-center px-4 py-2 hover:bg-blue-50/50 transition-colors"
                         >
                            <div class="col-span-4 flex flex-col">
                               <span class="font-bold text-gray-800 text-[13px]">{{ resource.label }} ??</span>
                               <span class="text-[9px] text-gray-400 font-mono">{{ resource.value }}</span>
                            </div>
                            
                            <!-- Action Checkboxes -->
                            <div class="col-span-1 flex justify-center">
                               <el-checkbox :model-value="getActionValue(resource.value, 'canAdd')" @change="v => setActionValue(resource.value, 'canAdd', v)" />
                            </div>
                            <div class="col-span-1 flex justify-center">
                               <el-checkbox :model-value="getActionValue(resource.value, 'canEdit')" @change="v => setActionValue(resource.value, 'canEdit', v)" />
                            </div>
                            <div class="col-span-1 flex justify-center">
                               <el-checkbox :model-value="getActionValue(resource.value, 'canDelete')" @change="v => setActionValue(resource.value, 'canDelete', v)" />
                            </div>
                            <div class="col-span-1 flex justify-center">
                               <el-checkbox :model-value="getActionValue(resource.value, 'canPrint')" @change="v => setActionValue(resource.value, 'canPrint', v)" />
                            </div>
                            <div class="col-span-1 flex justify-center">
                               <el-checkbox :model-value="getActionValue(resource.value, 'isReadOnly')" @change="v => setActionValue(resource.value, 'isReadOnly', v)" />
                            </div>
                            <div class="col-span-1 flex justify-center">
                               <el-checkbox :model-value="getActionValue(resource.value, 'show')" @change="v => setActionValue(resource.value, 'show', v)" />
                            </div>

                            <!-- Row Toggle -->
                            <div class="col-span-2 flex justify-end">
                               <el-button 
                                  size="small" 
                                  class="!h-6 !px-2 !bg-gray-100 !text-gray-600 border-none hover:!bg-blue-100 hover:!text-blue-700 font-bold text-[10px]"
                                  @click="toggleAllActionsForRow(resource.value)"
                               >
                                  {{ isRowAllSelected(resource.value) ? 'None' : 'All' }}
                                </el-button>
                            </div>
                         </div>
                      </div>
                   </div>
               </template>
               <template v-else>
                  <div class="flex-1 flex flex-col items-center justify-center text-gray-400">
                     <el-icon class="text-6xl mb-4 opacity-50"><List /></el-icon>
                     <p class="text-lg font-medium">Select a module from the left panel</p>
                     <p class="text-sm mt-1 opacity-70">to map explicit permissions</p>
                  </div>
               </template>
            </div>
          </div>
        </div>

        <template #footer>
          <div class="flex flex-col sm:flex-row justify-between items-center w-full px-2 gap-3">
             <div class="text-sm font-semibold text-gray-600 bg-blue-50 px-3 py-1.5 rounded text-blue-800 border border-blue-100 w-full sm:w-auto text-center">
                Total System Permissions Granted: <span class="font-black font-mono text-blue-900 ml-1">{{ form.permissions.length }}</span> / {{ allPermissionsFlat.length }}
             </div>
             <div class="flex gap-2 w-full sm:w-auto justify-end">
                <el-tooltip content="Discard Changes" placement="top">
                   <el-button 
                     class="border-none hover:opacity-90 font-bold px-4 sm:px-6 shadow-sm" 
                     style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
                     @click="isModalOpen = false">
                     Cancel
                   </el-button>
                </el-tooltip>
                <el-tooltip :content="isEdit ? 'Update Existing Role' : 'Save New Role'" placement="top">
                   <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-4 sm:px-8 shadow-sm flex-1 sm:flex-none" @click="saveRole" :disabled="saving">
                     <el-icon class="mr-1"><component :is="isEdit ? Edit : Check" /></el-icon>
                     {{ isEdit ? 'Update Role' : 'Create Role' }}
                   </el-button>
                </el-tooltip>
             </div>
          </div>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Setting, Close, Edit, Check, Lock, UserFilled, CircleCheck, List, Search } from '@element-plus/icons-vue'
import { debounce } from 'lodash'
// Assumed path
import { useRoleStore } from '@/stores/user/setup/roleStore'

const store = useRoleStore()
const searchQuery = ref('')

const formRef = ref(null)
const isModalOpen = ref(false)
const isEdit = ref(false)
const currentModalType = ref('permissions') // 'permissions' or 'users'
const saving = ref(false)

const form = ref({
  id: null,
  name: '',
  role_id: '',
  permissions: [],
})

// Pagination + Columns
const currentPage = ref(1)
const pageSize = ref(100) // 3 columns × 30 users
const totalColumns = 2

// Optionally watch store if using Vuex/Pinia
watch(
  () => store.roles.permissions,
  (newPermissions) => {
    form.value.permissions = [...newPermissions]
  },
)

// Permissions grouped by module (e.g., { 'Users': [...], 'Products': [...] })
const allPermissions = computed(() => store.allPermissions)

const activeModule = ref('')
const moduleSearch = ref('')

// Filter Modules for left pane
const filteredModules = computed(() => {
  if (!allPermissions.value) return {}
  if (!moduleSearch.value) return allPermissions.value
  
  const searchT = moduleSearch.value.toLowerCase()
  const result = {}
  Object.keys(allPermissions.value).forEach(mod => {
    if (mod.toLowerCase().includes(searchT)) {
       result[mod] = allPermissions.value[mod]
    }
  })
  return result
})

// Auto-select first module if none selected
watch(() => Object.keys(filteredModules.value), (keys) => {
   if (keys.length > 0 && (!activeModule.value || !keys.includes(activeModule.value))) {
      activeModule.value = keys[0]
   }
}, { immediate: true })

const getModuleSelectionCount = (moduleKey) => {
   if(!allPermissions.value[moduleKey]) return 0;
   const resourceNames = allPermissions.value[moduleKey].map(p => p.value);
   return form.value.permissions.filter(p => resourceNames.includes(p.resourceName) && (p.canAdd || p.canEdit || p.canDelete || p.canPrint || p.isReadOnly || p.show)).length;
}

const isCurrentModuleAllSelected = computed({
   get() {
      if(!activeModule.value || !allPermissions.value[activeModule.value]) return false;
      const resources = allPermissions.value[activeModule.value];
      if (resources.length === 0) return false;
      
      return resources.every(res => {
          const p = form.value.permissions.find(item => item.resourceName === res.value);
          return p && p.canAdd && p.canEdit && p.canDelete && p.canPrint && p.isReadOnly && p.show;
      });
   },
   set(val) {
      toggleCurrentModule(val);
   }
})

const toggleCurrentModule = (forceSet = null) => {
   if(!activeModule.value || !allPermissions.value[activeModule.value]) return;
   
   const resourceNames = allPermissions.value[activeModule.value].map(p => p.value);
   const isAllSelected = isCurrentModuleAllSelected.value;
   const targetState = forceSet !== null ? forceSet : !isAllSelected;
   
   if (targetState) {
      // Select everything for this module
      resourceNames.forEach(name => {
         let p = form.value.permissions.find(item => item.resourceName === name);
         if (!p) {
            p = { resourceName: name, canAdd: true, canEdit: true, canDelete: true, canPrint: true, isReadOnly: true, show: true };
            form.value.permissions.push(p);
         } else {
            Object.assign(p, { canAdd: true, canEdit: true, canDelete: true, canPrint: true, isReadOnly: true, show: true });
         }
      });
   } else {
      // Reset everything for this module (completely remove them or just set false)
      form.value.permissions = form.value.permissions.filter(p => !resourceNames.includes(p.resourceName));
   }
}

const resetCurrentModule = () => {
   if(!activeModule.value || !allPermissions.value[activeModule.value]) return;
   const resourceNames = allPermissions.value[activeModule.value].map(p => p.value);
   form.value.permissions = form.value.permissions.filter(p => !resourceNames.includes(p.resourceName));
}

// Flatten permissions for total count logic
const allPermissionsFlat = computed(() => {
  const flat = []
  for (const module in allPermissions.value) {
    if (Object.hasOwnProperty.call(allPermissions.value, module)) {
      flat.push(...allPermissions.value[module])
    }
  }
  return flat
})

const getActionValue = (resourceName, action) => {
   const p = form.value.permissions.find(item => item.resourceName === resourceName);
   return p ? p[action] === true : false;
}

const setActionValue = (resourceName, action, value) => {
   let p = form.value.permissions.find(item => item.resourceName === resourceName);
   if (!p) {
      if (value) {
         p = { resourceName, canAdd: false, canEdit: false, canDelete: false, canPrint: false, isReadOnly: false, show: false };
         p[action] = true;
         form.value.permissions.push(p);
      }
   } else {
      p[action] = value;
      // If all false, optionally remove the object
      const hasAny = p.canAdd || p.canEdit || p.canDelete || p.canPrint || p.isReadOnly || p.show;
      if (!hasAny) {
         form.value.permissions = form.value.permissions.filter(item => item.resourceName !== resourceName);
      }
   }
}

const isRowAllSelected = (resourceName) => {
   const p = form.value.permissions.find(item => item.resourceName === resourceName);
   return p && p.canAdd && p.canEdit && p.canDelete && p.canPrint && p.isReadOnly && p.show;
}

const toggleAllActionsForRow = (resourceName) => {
   const isAll = isRowAllSelected(resourceName);
   const target = !isAll;
   
   ['canAdd', 'canEdit', 'canDelete', 'canPrint', 'isReadOnly', 'show'].forEach(act => {
      setActionValue(resourceName, act, target);
   });
}

const rules = {
  name: [{ required: true, message: 'Role name required', trigger: 'blur' }],
  // Removed required for permissions. If it's an array and empty, it's still valid data.
  // permissions: [
  //     { type: 'array', required: true, message: 'Select permissions', trigger: 'change' }
  // ]
}

const handleSearch = debounce(() => {
  store.searchRoles(searchQuery.value)
}, 300)

const openModal = async (item = null, type = 'permissions') => {
  if (!isModalOpen.value) {
    resetForm()
  }

  currentModalType.value = type

  if (item) {
    isEdit.value = true

    form.value = {
      id: item.id,
      name: item.name,
      role_id: item.id,
      permissions: type === 'permissions' ? [...(item.permissions ?? [])] : [],
    }
  } else {
    isEdit.value = false

    form.value = {
      id: null,
      name: '',
      role_id: null,
      permissions: [],
    }
  }

  isModalOpen.value = true
}

const saveRole = async () => {
  if (!formRef.value) return

  // Validate the form before attempting to save
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    saving.value = true
    try {
      isEdit.value ? await store.updateRole(form.value) : await store.addRole(form.value)

      ElMessage.success(`Role ${isEdit.value ? 'updated' : 'created'} successfully`)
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

const resetForm = () => {
  // Reset form to initial state
  form.value = { id: null, name: '', permissions: [] }
  // Clear validation state
  if (formRef.value) {
    formRef.value.resetFields()
  }
}

// Fetches roles when the component is mounted
onMounted(() => store.fetchRoles(1))
</script>

<style scoped lang="postcss">
/* All CSS is left as is, as it's structurally sound and uses modern Tailwind CSS utilities */
/* =================================== */
/* GLOBAL STYLES & LAYOUT */
/* =================================== */

.role-page {
  @apply min-h-screen bg-gray-50 p-4 md:p-24 lg:p-12;
}

/* Header */
.page-header {
  @apply flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-2;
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
  @apply grid grid-cols-1 sm:grid-cols-2 gap-6 mb-2;
}

.stat-card {
  @apply bg-white border border-gray-200 rounded-2xl p-1 shadow-sm flex items-center gap-4;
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
  @apply flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-2;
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
  @apply text-base font-semibold text-gray-700 mb-2;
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
   @apply bg-blue-50 border-l-4 border-l-blue-600 border-b-blue-100;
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

/* Custom state switch for Select All */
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
