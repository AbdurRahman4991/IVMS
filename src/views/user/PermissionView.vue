<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Permission Lists</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="permission-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input
              v-model="store.filters.SearchTerm"
              placeholder="Resource / Display / Tag"
              clearable
              class="!w-48"
              @keyup.enter="onSearch"
            />
          </el-form-item>

          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-36" @change="onSearch">
              <el-option label="Resource Name" value="rResourceName" />
              <el-option label="Display Name" value="rDisplayName" />
              <el-option label="Module" value="rmId" />
              <el-option label="Tag" value="rTag" />
              <el-option label="Status" value="rStatus" />
            </el-select>
          </el-form-item>

          <el-form-item label="Order" class="!mb-0">
            <el-select v-model="store.filters.SortDirection" placeholder="Order" clearable class="!w-28" @change="onSearch">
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

      <!-- Action Buttons -->
      <div class="flex items-center gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip content="Add New Permission" placement="top">
          <el-button 
            v-can="'usersPermissionToolStripMenuItem'" 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold" 
            @click="openModal()"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table Section (Desktop) -->
    <div v-loading="store.loading" class="permission-table-shell hidden md:block mt-2">
      <table class="permission-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center border-gray-100">SL</th>
            <th class="th border-gray-100">Resource Name</th>
            <th class="th border-gray-100">Display Name</th>
            <th class="th border-gray-100">Module</th>
            <th class="th border-gray-100 w-[150px]">Tag</th>
            <th class="th w-[120px] text-center border-gray-100">Status</th>
            <th class="th w-[120px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredResources" :key="row.rId || row.id" class="permission-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td class="td font-bold text-slate-800 whitespace-normal break-words leading-snug">
              {{ row.rResourceName || 'N/A' }}
            </td>
            
            <td class="td whitespace-normal break-words leading-snug">
              {{ row.rDisplayName || 'N/A' }}
            </td>

            <td class="td">
              <span class="permission-table-chip text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-100 text-[11px]">
                {{ getModuleName(getResourceValue(row, 'rmId')) }}
              </span>
            </td>

            <td class="td whitespace-normal break-words">
              <span class="text-gray-600 italic text-[11px]">{{ row.rTag || '-' }}</span>
            </td>

            <td class="td text-center">
              <span
                class="permission-table-chip px-3 py-1 rounded-full font-semibold text-[11px]"
                :class="row.rStatus ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
              >
                {{ row.rStatus ? 'Active' : 'Inactive' }}
              </span>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <el-tooltip content="Edit Permission" placement="top">
                  <el-button 
                    v-can="'usersPermissionToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="openModal(row, 'edit')"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Permission" placement="top">
                  <el-button 
                    v-can="'usersPermissionToolStripMenuItem'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="confirmDelete(row.rId || row.id)"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredResources.length === 0">
            <td colspan="7" class="td text-center text-gray-500 py-10 italic">
              No permissions found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in filteredResources" :key="'card-'+(row.rId || row.id)"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</span>
          <div class="flex gap-2">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700">
              {{ getModuleName(getResourceValue(row, 'rmId')) }}
            </span>
            <span :class="row.rStatus ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'" class="px-2 py-0.5 rounded-full text-[10px] font-bold">
              {{ row.rStatus ? 'Active' : 'Inactive' }}
            </span>
          </div>
        </div>
        
        <div class="flex flex-col">
            <h3 class="font-bold text-gray-800 text-lg tracking-tight leading-tight uppercase">{{ row.rDisplayName }}</h3>
            <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1">{{ row.rResourceName }}</p>
            <p v-if="row.rTag" class="text-[10px] text-gray-400 italic mt-1">Tag: {{ row.rTag }}</p>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
            <el-button 
                v-can="'usersPermissionToolStripMenuItem'"
                size="small"
                class="border-none font-bold shadow-sm"
                style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
                @click="openModal(row, 'edit')"
            >
                Edit
            </el-button>
            <el-button 
                v-can="'usersPermissionToolStripMenuItem'"
                size="small"
                class="border-none font-bold shadow-sm"
                style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
                @click="confirmDelete(row.rId || row.id)"
            >
                Delete
            </el-button>
        </div>
      </div>
      <div v-if="!store.loading && filteredResources.length === 0" class="text-center text-gray-500 py-10 italic">
        No permissions found.
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="(store.pagination?.total ?? 0) > 0" class="mt-4 flex justify-end pb-4">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        v-model:current-page="store.pagination.current_page"
        v-model:page-size="store.pagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        @size-change="onPageSizeChange"
        :total="store.pagination.total"
        @current-change="onPageChange"
      />
    </div>

    <!-- Mobile FAB -->
    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can="'usersPermissionToolStripMenuItem'">
        <button
            @click="openModal()"
            class="w-14 h-14 rounded-full shadow-2xl flex items-center justify-center text-white transition-transform active:scale-90 hover:scale-105"
            style="background-color: var(--add-btn-bg) !important;"
        >
            <el-icon class="text-xl font-black text-[var(--add-btn-color)]"><Plus /></el-icon>
        </button>
    </div>

    <!-- MODAL -->
    <el-dialog
      :title="isEdit ? 'Edit Permission' : 'Add Permission'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '500px' }"
      class="permission-dialog !rounded-xl"
      :close-on-click-modal="false"
      destroy-on-close
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        label-position="top"
        class="permission-form"
      >
        <div class="form-card">
           <el-row :gutter="16">
              
              <el-col :span="24">
                <el-form-item label="Resource Name" prop="rResourceName">
                  <el-input v-model="form.rResourceName" placeholder="e.g. user-create" />
                </el-form-item>
                <p v-if="store.errors.rResourceName" class="text-xs text-red-500 mt-1">{{ store.errors.rResourceName }}</p>
              </el-col>
              
              <el-col :span="24">
                <el-form-item label="Display Name" prop="rDisplayName">
                  <el-input v-model="form.rDisplayName" placeholder="e.g. User Create" />
                </el-form-item>
                <p v-if="store.errors.rDisplayName" class="text-xs text-red-500 mt-1">{{ store.errors.rDisplayName }}</p>
              </el-col>

              <el-col :span="24">
                <el-form-item label="Module" prop="rmId">
                    <el-select
                        v-model="form.rmId"
                        placeholder="Select Module"
                        class="w-full"
                        clearable
                        filterable
                    >
                        <el-option
                            v-for="mod in validModules"
                            :key="mod.id"
                            :label="mod.name"
                            :value="mod.id"
                        />
                    </el-select>
                </el-form-item>
                <p v-if="store.errors.rmId" class="text-xs text-red-500 mt-1">{{ store.errors.rmId }}</p>
              </el-col>

              <el-col :span="24">
                <el-form-item label="Tag" prop="rTag">
                  <el-input v-model="form.rTag" placeholder="Enter tag" />
                </el-form-item>
                <p v-if="store.errors.rTag" class="text-xs text-red-500 mt-1">{{ store.errors.rTag }}</p>
              </el-col>

              <el-col :span="24">
                <el-form-item label="Status" prop="rStatus">
                  <div class="w-full rounded-xl border border-blue-100 bg-white px-4 py-2 flex items-center justify-between shadow-sm">
                    <div>
                      <p class="font-bold text-slate-800 text-sm">{{ form.rStatus ? 'Active' : 'Inactive' }}</p>
                      <p class="text-[10px] text-slate-500">Enable or disable this resource.</p>
                    </div>
                    <el-switch v-model="form.rStatus" inline-prompt active-text="ON" inactive-text="OFF" />
                  </div>
                </el-form-item>
                <p v-if="store.errors.rStatus" class="text-xs text-red-500 mt-1">{{ store.errors.rStatus }}</p>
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
        </div>
      </el-form>

      <template #footer>
        <div class="flex justify-end gap-2">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="isModalOpen = false">Cancel</el-button>
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="savePermission" :loading="store.submitting">
            {{ isEdit ? 'Update' : 'Save' }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount, watch, computed } from 'vue'
import { usePermissionStore } from '@/stores/user/setup/permissionStore'
import { useModuleStore } from '@/stores/user/setup/moduleStore'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessageBox } from 'element-plus'
import { issueReturnRules } from '@/validation/Rules'

const store = usePermissionStore()
const moduleStore = useModuleStore()
const title = 'Permission'

const validateResourceNameUnique = (rule, value, callback) => {
  if (!value) {
    callback(new Error('Resource name is required'))
    return
  }
  
  const trimmedVal = String(value).trim().toLowerCase()
  
  const isDuplicate = (store.resources || []).some(r => {
    const rId = r.rId ?? r.id ?? r.RId ?? r.Id
    if (isEdit.value && rId !== undefined && rId !== null && String(rId) === String(form.rId)) {
      return false
    }
    const rName = r.rResourceName ?? r.RResourceName
    return rName && String(rName).trim().toLowerCase() === trimmedVal
  })
  
  if (isDuplicate) {
    callback(new Error(`Resource name '${value}' already exists.`))
  } else {
    callback()
  }
}

const rules = {
  ...issueReturnRules,
  rResourceName: [
    { required: true, message: 'Resource name is required', trigger: 'blur' },
    { validator: validateResourceNameUnique, trigger: 'blur' }
  ]
}

const isModalOpen = ref(false)
const isEdit = ref(false)
const formRef = ref()
let liveSearchTimer = null
let suppressNextFilterFetch = false

const form = reactive({
  rId: null,
  rmId: null,
  rDisplayName: '',
  rResourceName: '',
  rTag: '',
  rStatus: true
})

const getResourceValue = (row = {}, key) => {
  if (key === 'rmId') {
    return row.rmId
      ?? row.RmId
      ?? row.RMId
      ?? row.rMId
      ?? row.moduleId
      ?? row.ModuleId
      ?? row.sModuleId
      ?? row.SModuleId
      ?? null
  }

  const pascalKey = key.charAt(0).toUpperCase() + key.slice(1)
  return row[key] ?? row[pascalKey]
}

const validModules = computed(() => {
  return (moduleStore.modules || [])
    .map((mod) => {
      const rawId = mod.id ?? mod.Id ?? mod.smId ?? mod.SmId ?? mod.moduleId ?? mod.ModuleId
      const id = rawId !== undefined && rawId !== null ? String(rawId).trim() : ''
      const name = mod.moduleName
        ?? mod.ModuleName
        ?? mod.name
        ?? mod.Name
        ?? mod.displayName
        ?? mod.DisplayName
        ?? ''

      return { ...mod, id, name }
    })
    .filter((mod) => mod.id !== '' && mod.name)
})

const filteredResources = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()

  let rows = [...(store.resources || [])]

  if (search) {
    rows = rows.filter((row) => {
      const moduleName = getModuleName(getResourceValue(row, 'rmId'))
      const statusText = getResourceValue(row, 'rStatus') ? 'active' : 'inactive'

      return [
        getResourceValue(row, 'rResourceName'),
        getResourceValue(row, 'rDisplayName'),
        getResourceValue(row, 'rTag'),
        getResourceValue(row, 'rmId'),
        moduleName,
        statusText,
      ].some((value) => String(value ?? '').toLowerCase().includes(search))
    })
  }

  if (sortColumn && sortDirection) {
    rows.sort((a, b) => {
      const aValue = sortColumn === 'rmId'
        ? getModuleName(getResourceValue(a, 'rmId'))
        : getResourceValue(a, sortColumn)
      const bValue = sortColumn === 'rmId'
        ? getModuleName(getResourceValue(b, 'rmId'))
        : getResourceValue(b, sortColumn)

      const result = String(aValue ?? '').localeCompare(String(bValue ?? ''), undefined, {
        numeric: true,
        sensitivity: 'base',
      })
      return sortDirection === 'desc' ? -result : result
    })
  }

  return rows
})

function getModuleName(id) {
  if (id === null || id === undefined || id === '') return 'N/A'
  const mod = validModules.value.find(m => {
    if (m.id === undefined || m.id === null) return false
    // Direct string match
    if (String(m.id).trim() === String(id).trim()) return true
    // Numeric match (e.g. "02" vs "2")
    const mNum = Number(m.id)
    const idNum = Number(id)
    if (!isNaN(mNum) && !isNaN(idNum)) {
      return mNum === idNum
    }
    return false
  })
  return mod ? mod.name : id
}

function resetForm() {
  form.rId = null
  form.rmId = null
  form.rDisplayName = ''
  form.rResourceName = ''
  form.rTag = ''
  form.rStatus = true
  formRef.value?.clearValidate?.()
  store.clearErrors()
}

function handleDialogClose() {
  resetForm()
  isEdit.value = false
}

async function ensureModulesLoaded() {
  moduleStore.pagination.per_page = Math.max(Number(moduleStore.pagination?.per_page || 0), 1000)
  await moduleStore.fetchModules(1)
}

async function openModal(item = null, mode = 'create') {
  resetForm()
  await ensureModulesLoaded()

  if (item) {
    isEdit.value = mode === 'edit'
    form.rId = item.rId || item.id
    form.rmId = getResourceValue(item, 'rmId')
    form.rDisplayName = item.rDisplayName
    form.rResourceName = item.rResourceName
    form.rTag = item.rTag
    form.rStatus = item.rStatus === true || String(item.rStatus) === '1'
  } else {
    isEdit.value = false
  }
  isModalOpen.value = true
}

function onSearch() {
  store.fetchResources(1)
}

function onPageChange(page) {
  store.fetchResources(page)
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  onPageChange(1)
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await store.fetchResources(1)
}

function confirmDelete(id) {
    if (!id) return
    ElMessageBox.confirm(
        'Are you sure you want to delete this Permission?',
        'Warning',
        { confirmButtonText: 'OK', cancelButtonText: 'Cancel', type: 'warning' }
    ).then(async () => {
        await store.deleteResource(id)
    }).catch(() => {})
}

async function savePermission() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  store.clearErrors()
  try {
    const payload = {
      rResourceName: form.rResourceName,
      rDisplayName: form.rDisplayName,
      rmId: form.rmId,
      rStatus: !!form.rStatus,
      rTag: form.rTag
    }

    if (isEdit.value) {
      await store.updateResource(form.rId, payload)
    } else {
      await store.createResource(payload)
    }

    isModalOpen.value = false
  } catch (e) {
    console.error(e)
  }
}

onMounted(async () => {
  await Promise.all([
    store.fetchResources(1),
    ensureModulesLoaded(),
  ])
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
      store.fetchResources(1)
    }, 350)
  },
  { deep: true }
)
</script>

<style scoped>
.permission-table-shell {
  width: 100%;
  max-height: calc(100vh - 11em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.permission-list-table {
  width: 100%;
  min-width: 900px;
  font-size: 12px;
  line-height: 1.4;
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

.permission-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.permission-table-row:hover .td {
  background-color: #eff6ff;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 16px;
}

.permission-filter-form :deep(.el-form-item) {
  margin-right: 8px;
  margin-bottom: 0 !important;
}

.permission-filter-form :deep(.el-form-item__label) {
  font-weight: 600;
  font-size: 12px;
  padding-right: 4px;
}
</style>
