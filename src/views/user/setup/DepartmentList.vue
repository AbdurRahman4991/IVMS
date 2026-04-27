<template>
  <div class="mob">
    <!-- Header -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Department Lists</h2>
      <div class="flex gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip content="Add New Department" placement="top">
          <el-button
            v-can="'userInfoToolStripMenuItem'"
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex"
            @click="openModal()"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Filter -->
    <div class="bg-white px-3 py-2 border border-gray-200 rounded shadow-sm mt-4 mb-4">
      <el-form :inline="true" :model="store.filters" size="small" class="department-filter-form">
        <el-form-item label="Search" class="!mb-1">
          <el-input
            v-model="store.filters.SearchTerm"
            placeholder="Name / Description"
            clearable
            class="!w-56"
          />
        </el-form-item>

        <el-form-item label="Sort By" class="!mb-1">
          <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-44">
            <el-option label="Name" value="name" />
            <el-option label="Short Name" value="shortName" />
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

    <!-- Table -->
    <!-- Table Desktop -->
    <div v-loading="store.loading" class="department-table-shell hidden md:block mt-2">
      <table class="department-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center border-gray-100">SL</th>
            <th v-for="f in departmentFields" :key="f.key" class="th border-gray-100" :class="f.width ? `w-[${f.width}px]` : ''">{{ f.label }}</th>
            <th class="th w-[130px] text-center border-gray-100">Company Count</th>
            <th class="th w-[240px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredDepartments" :key="row.id" class="department-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="f in departmentFields" :key="f.key" class="td whitespace-normal break-words leading-snug">
              <!-- Status -->
              <template v-if="f.key === 'status'">
                <span
                  class="department-table-chip px-3 py-1 rounded-full font-semibold"
                  :class="String(row?.status) === '1'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'"
                >
                  {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <!-- Other -->
              <template v-else>
                {{ row?.[f.key] ?? '' }}
              </template>
            </td>

            <td class="td text-center">
              <span class="font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                {{ row.companyCount || row.companies?.length || 0 }}
              </span>
            </td>

            <td class="td text-center space-x-2">
              <el-tooltip content="Assign Companies to this Department" placement="top">
                <el-button 
                  size="small" 
                  class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] !border-none font-bold" 
                  @click="openAssignModal(row)"
                >
                  Assign Company
                </el-button>
              </el-tooltip>
              
              <el-tooltip content="Edit Department" placement="top">
                <el-button 
                  size="small" 
                  class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none font-bold" 
                  @click="openModal(row)"
                >
                  Edit
                </el-button>
              </el-tooltip>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredDepartments.length === 0">
            <td colspan="5" class="td text-center text-gray-500 py-10 italic">
              No departments found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in filteredDepartments" :key="'card-'+row.id"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</span>
          <div class="flex gap-2">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700">
              {{ row.companyCount || 0 }} Cos
            </span>
            <span :class="String(row?.status) === '1' ? 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700' : 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700'">
              {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
            </span>
          </div>
        </div>
        
        <div class="flex flex-col">
            <h3 class="font-bold text-gray-800 text-lg leading-tight">{{ row?.name }}</h3>
            <span class="text-xs font-mono text-gray-500">Short Name: {{ row?.shortName || 'N/A' }}</span>
        </div>

        <div class="mt-2 flex justify-end gap-2">
          <el-button 
            size="small"
            class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none font-bold shadow-sm"
            @click="openAssignModal(row)"
          >
            Assign
          </el-button>
          <el-button 
            size="small"
            class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] border-none font-bold shadow-sm"
            @click="openModal(row)"
          >
            Edit
          </el-button>
        </div>
      </div>
      <div v-if="!store.loading && filteredDepartments.length === 0" class="text-center text-gray-500 py-10 italic">
        No departments found.
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="(store.pagination?.total ?? 0) > 0" class="mt-4 flex justify-end pb-4">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        :current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        @size-change="onPageSizeChange"
        :total="store.pagination.total"
        @current-change="onPageChange"
      />
    </div>

    <!-- MAIN MODAL (Add/Edit) -->
    <el-dialog
      :title="isEdit ? 'Edit Department' : 'Add Department'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '900px' }"
      class="department-dialog !rounded-xl"
      :close-on-click-modal="false"
      destroy-on-close
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        label-position="top"
        class="department-form"
      >
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="form-card">
            <el-form-item label="Name" prop="name">
              <el-input v-model="form.name" placeholder="Enter department name" />
            </el-form-item>
            <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1"> {{ store.errors.name[0] }} </p>

            <el-form-item label="Short Name" prop="shortName">
              <el-input v-model="form.shortName" placeholder="e.g. DPT" />
            </el-form-item>
          </div>

          <div class="form-card">
            <div class="flex items-center justify-between mb-2">
              <h3 class="text-sm font-bold text-gray-800">Assign Companies</h3>
              <span class="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                Selected: {{ selectedCompanyIds.length }}
              </span>
            </div>

            <el-input
              v-model="companySearch"
              placeholder="Search companies..."
              clearable
              size="small"
              class="mb-2"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>

            <div class="bg-white rounded border border-blue-100 overflow-hidden">
              <div class="max-h-[300px] overflow-y-auto">
                <table class="mapping-list-table min-w-full table-fixed border-collapse">
                  <thead class="bg-gray-50 text-gray-700 uppercase font-bold sticky top-0 z-20 text-[10px]">
                    <tr>
                      <th class="th-small w-[40px] text-center border-gray-100">
                        <el-checkbox v-model="isAllSelected" class="!h-auto" />
                      </th>
                      <th class="th-small border-gray-100">Company Name</th>
                      <th class="th-small w-[60px] text-center border-gray-100">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="company in filteredCompanies" :key="company.id" class="mapping-table-row text-[11px]" :class="!company.isActive ? 'opacity-60 bg-gray-50' : ''">
                      <td class="td-small text-center">
                        <el-checkbox 
                          :model-value="selectedCompanyIds.includes(company.id)" 
                          @change="(val) => toggleSelection(company.id, val)"
                          class="!h-auto !mr-0"
                          :disabled="!company.isActive"
                        />
                      </td>
                      <td class="td-small font-medium text-gray-700">{{ company.name }}</td>
                      <td class="td-small text-center">
                        <span :class="company.isActive ? 'text-green-600' : 'text-red-500'" class="text-[9px] font-bold uppercase">
                          {{ company.isActive ? 'Act' : 'Inact' }}
                        </span>
                      </td>
                    </tr>
                    <tr v-if="filteredCompanies.length === 0">
                      <td colspan="3" class="td-small text-center py-4 text-gray-400 italic">
                        No matches.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </el-form>

      <template #footer>
        <div class="flex justify-end gap-2">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6 shadow-sm" @click="isModalOpen = false">Cancel</el-button>
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveDepartment" :loading="saving">
            {{ isEdit ? 'Update' : 'Save' }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- ASSIGN COMPANY MODAL -->
    <el-dialog
      v-model="assignModalOpen"
      width="95%"
      :style="{ maxWidth: '800px' }"
      class="item-dialog !rounded-xl"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <template #header>
        <div class="flex flex-col">
          <span class="text-lg font-bold text-gray-800">Assign Companies to Department: {{ selectedDepartment?.name }}</span>
          <span class="text-xs text-gray-500">Select the companies that belong to this department</span>
        </div>
      </template>

      <div v-loading="assignLoading">
        <div class="form-card">
          <!-- Search & Select All -->
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <el-input
              v-model="companySearch"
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
              <el-checkbox
                v-model="isAllSelected"
                label="Select All Active"
                class="!mr-0 font-bold"
              />
            </div>
          </div>

          <!-- Company Table -->
          <div class="bg-white rounded-lg border border-blue-100 overflow-hidden">
            <div class="max-h-[400px] overflow-y-auto">
              <table class="mapping-list-table min-w-full table-fixed border-collapse">
                <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black sticky top-0 z-20">
                  <tr>
                    <th class="th w-[50px] text-center border-gray-100">SL</th>
                    <th class="th w-[50px] text-center border-gray-100">
                      <el-checkbox v-model="isAllSelected" class="!h-auto" />
                    </th>
                    <th class="th border-gray-100">Company Name</th>
                    <th class="th w-[150px] text-center border-gray-100">Code</th>
                    <th class="th w-[100px] text-center border-gray-100">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(company, index) in filteredCompanies" :key="company.id" class="mapping-table-row" :class="!company.isActive ? 'opacity-60 bg-gray-50' : ''">
                    <td class="td text-center text-gray-500 font-semibold">{{ index + 1 }}</td>
                    <td class="td text-center">
                      <el-checkbox 
                        v-model="selectedCompanyIds" 
                        :label="company.id" 
                        class="!h-auto !mr-0"
                        :disabled="!company.isActive"
                      />
                    </td>
                    <td class="td font-medium text-gray-700" :class="!company.isActive ? 'italic' : ''">{{ company.name }}</td>
                    <td class="td text-center">
                      <span class="text-[10px] font-bold bg-gray-50 px-2 py-0.5 rounded border border-gray-100 text-gray-600">
                        {{ company.code || '-' }}
                      </span>
                    </td>
                    <td class="td text-center">
                      <span :class="company.isActive ? 'text-green-600' : 'text-red-500'" class="text-[10px] font-bold uppercase">
                        {{ company.isActive ? 'Active' : 'Inactive' }}
                      </span>
                    </td>
                  </tr>
                  <tr v-if="filteredCompanies.length === 0">
                    <td colspan="5" class="td text-center py-10 text-gray-400 italic">
                      No companies match your search.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="assignModalOpen = false">Cancel</el-button>
          <el-button
            :loading="store.submitting"
            @click="handleAssignSave"
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm"
          >
            Save Assignment
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- Mobile FAB for Add Department -->
    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can="'userInfoToolStripMenuItem'">
        <button
            @click="openModal()"
            class="w-14 h-14 rounded-full shadow-2xl flex items-center justify-center text-white transition-transform active:scale-90 hover:scale-105"
            style="background-color: var(--add-btn-bg) !important;"
        >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-[var(--add-btn-color)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 4v16m8-8H4" />
            </svg>
        </button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount, watch, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { useUserCompanyMappingStore } from '@/stores/user/setup/userCompanyMappingStore'
import { issueReturnRules } from '@/validation/Rules'
import { Search } from '@element-plus/icons-vue'

const store = useDepartmentStore()
const companyStore = useUserCompanyMappingStore()
const title = 'Department'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const rules = issueReturnRules
const formRef = ref()

// Assign Company States
const assignModalOpen = ref(false)
const selectedDepartment = ref(null)
const selectedCompanyIds = ref([])
const companySearch = ref('')
const assignLoading = ref(false)

let liveSearchTimer = null
let suppressNextFilterFetch = false

const form = reactive({
  id: null,
  name: '',
  shortName: '',
})

const departmentFields = [
  { key: 'name', label: 'Name' },
  { key: 'shortName', label: 'Short Name' },
]

const filteredDepartments = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()

  let rows = [...(store.departments || [])]

  if (search) {
    rows = rows.filter((row) => {
      return [
        row.name,
        row.shortName,
      ].some((value) => String(value ?? '').toLowerCase().includes(search))
    })
  }

  if (sortColumn && sortDirection) {
    rows.sort((a, b) => {
      const aValue = a?.[sortColumn]
      const bValue = b?.[sortColumn]
      const result = String(aValue ?? '').localeCompare(String(bValue ?? ''), undefined, {
        numeric: true,
        sensitivity: 'base',
      })
      return sortDirection === 'desc' ? -result : result
    })
  }

  return rows
})

// Company Filtering & Selection
const filteredCompanies = computed(() => {
  const all = companyStore.allCompanies || []
  if (!companySearch.value) return all
  const q = companySearch.value.toLowerCase()
  return all.filter(c => 
    c.name.toLowerCase().includes(q) || 
    (c.code && c.code.toLowerCase().includes(q))
  )
})

const isAllSelected = computed({
  get: () => {
    const active = filteredCompanies.value.filter(c => c.isActive)
    if (active.length === 0) return false
    return active.every(c => selectedCompanyIds.value.includes(c.id))
  },
  set: (val) => {
    const activeIds = filteredCompanies.value.filter(c => c.isActive).map(c => c.id)
    if (val) {
      const newIds = activeIds.filter(id => !selectedCompanyIds.value.includes(id))
      selectedCompanyIds.value = [...selectedCompanyIds.value, ...newIds]
    } else {
      selectedCompanyIds.value = selectedCompanyIds.value.filter(id => !activeIds.includes(id))
    }
  }
})

// Handlers
function resetForm() {
  form.id = null
  form.name = ''
  form.shortName  = ''
  formRef.value?.clearValidate?.()
}

function handleDialogClose() {
  resetForm()
  isEdit.value = false
}

async function openModal(item = null) {
  resetForm()
  selectedCompanyIds.value = []
  companySearch.value = ''
  
  if (item) {
    isEdit.value = true
    form.id = item.id ?? null
    form.name = item.name ?? ''
    form.shortName = item.shortName ?? ''
    
    // Fetch assigned companies
    try {
      if (companyStore.allCompanies.length === 0) {
        await companyStore.fetchAllCompanies()
      }
      const assignedIds = await store.getAssignedCompanyIds(item.id)
      selectedCompanyIds.value = assignedIds || []
    } catch (e) {
      console.error("Failed to load company assignments", e)
    }
  } else {
    isEdit.value = false
    if (companyStore.allCompanies.length === 0) {
      companyStore.fetchAllCompanies()
    }
  }
  isModalOpen.value = true
}

async function openAssignModal(dept) {
  selectedDepartment.value = dept
  companySearch.value = ''
  assignLoading.value = true
  assignModalOpen.value = true
  
  try {
    if (companyStore.allCompanies.length === 0) {
      await companyStore.fetchAllCompanies()
    }
    const assignedIds = await store.getAssignedCompanyIds(dept.id)
    selectedCompanyIds.value = assignedIds || []
  } finally {
    assignLoading.value = false
  }
}

async function handleAssignSave() {
  if (!selectedDepartment.value) return

  if (selectedCompanyIds.value.length === 0) {
    try {
      await ElMessageBox.confirm(
        'No companies selected. This will remove all existing company assignments for this department. Continue?',
        'Warning',
        { confirmButtonText: 'Yes, Save Empty', cancelButtonText: 'Cancel', type: 'warning' }
      )
    } catch { return }
  }

  const payload = {
    departmentId: selectedDepartment.value.id,
    companyIds: selectedCompanyIds.value
  }

  const success = await store.syncDepartmentCompanies(payload)
  if (success) {
    assignModalOpen.value = false
  }
}

function toggleSelection(id, checked) {
  if (checked) {
    if (!selectedCompanyIds.value.includes(id)) {
      selectedCompanyIds.value.push(id)
    }
  } else {
    selectedCompanyIds.value = selectedCompanyIds.value.filter(item => item !== id)
  }
}

function onPageChange(page) {
  store.fetchDepartments(page)
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  store.fetchDepartments(1)
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await store.fetchDepartments(1)
}

async function saveDepartment() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      name: form.name,
      shortName: form.shortName,
    }

    let departmentId = form.id
    if (isEdit.value) {
      await store.updateDepartment(payload)
      ElMessage.success('Department updated successfully!')
    } else {
      const newDept = await store.addDepartment(payload)
      departmentId = newDept.id
      ElMessage.success('Department added successfully!')
    }

    // Sync company assignments
    if (departmentId) {
      await store.syncDepartmentCompanies({
        departmentId: departmentId,
        companyIds: selectedCompanyIds.value
      })
    }

    isModalOpen.value = false
    resetForm()
    store.fetchDepartments(store.pagination?.current_page ?? 1)
  } catch (e) {
    ElMessage.error(e?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  store.fetchDepartments(1)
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
      store.fetchDepartments(1)
    }, 350)
  },
  { deep: true }
)
</script>

<style scoped>
.item-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
  padding-bottom: 20px;
}

.department-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
  padding-bottom: 12px;
}

.th-small {
  border: 1px solid #e2e8f0;
  padding: 4px 6px;
  background-color: #f8fafc;
  color: #475569;
  text-transform: uppercase;
  font-weight: 700;
  position: sticky;
  top: 0;
  z-index: 20;
}

.td-small {
  border: 1px solid #f1f5f9;
  padding: 4px 6px;
  vertical-align: middle;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 16px;
}

.department-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.department-form :deep(.el-form-item__label) {
  font-weight: 600;
  color: #2b3a55;
}

.department-table-shell {
  width: 100%;
  max-height: calc(100vh - 15em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.department-list-table {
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

.department-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.department-table-row:hover .td {
  background-color: #eff6ff;
}

.mapping-list-table {
  width: 100%;
  font-size: 12px;
}

.mapping-table-row:hover .td {
  background-color: #f0f7ff;
}

:deep(.el-checkbox__label) {
  color: #374151;
  font-weight: 500;
}
</style>
