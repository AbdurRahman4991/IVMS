<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Department Lists</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="department-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input
              v-model="store.filters.SearchTerm"
              placeholder="Name / Description"
              clearable
              class="!w-44"
            />
          </el-form-item>

          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-36">
              <el-option label="Name" value="name" />
              <el-option label="Short Name" value="shortName" />
              <el-option label="Status" value="status" />
            </el-select>
          </el-form-item>

          <el-form-item label="Order" class="!mb-0">
            <el-select v-model="store.filters.SortDirection" placeholder="Order" clearable class="!w-28">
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

      <!-- Actions Wrapper -->
      <div class="inventory-setup-header-actions flex flex-wrap items-center gap-2">
        <SetupPdfDownloadButton entity-name="department" :title="title" />
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold px-3" size="small" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip content="Add New Department" placement="top">
          <el-button
            v-can="'userInfoToolStripMenuItem'"
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex px-3"
            size="small"
            @click="openModal()"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table -->
    <!-- Table Desktop -->
    <div v-loading="store.loading" class="department-table-shell hidden md:block mt-2">
      <table class="department-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center border-gray-100">SL</th>
            <th class="th border-gray-100">Name</th>
            <th class="th border-gray-100">Short Name</th>
            <th class="th border-gray-100">Assigned Companies</th>
            <th class="th w-[130px] text-center border-gray-100">Company Count</th>
            <th class="th w-[190px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredDepartments" :key="row.id" class="department-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td class="td font-bold text-slate-800">{{ row.name }}</td>
            <td class="td">{{ row.shortName || '-' }}</td>
            <td class="td">{{ getCompanyNames(row) }}</td>

            <td class="td text-center">
              <el-tooltip content="View Assigned Companies" placement="top">
                <el-button 
                  size="small"
                  class="!bg-blue-50 !text-blue-700 !border-blue-200 hover:!bg-blue-100 font-bold px-3 rounded-full"
                  @click="openViewCompaniesModal(row)"
                >
                  {{ getCompanyCount(row) }} 
                </el-button>
              </el-tooltip>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <SetupRecordViewButton entity-name="department" :record-id="row.id ?? row.Id" :title="title" />
                <el-tooltip content="Assign Companies" placement="top">
                  <el-button
                    size="small"
                    class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] !border-none font-bold"
                    @click="openAssignCompanyModal(row)"
                  >
                    Assign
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
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredDepartments.length === 0">
            <td colspan="6" class="td text-center text-gray-500 py-10 italic">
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
          <div class="inventory-setup-header-actions flex flex-wrap items-center gap-2">
            <span 
              class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 cursor-pointer"
              @click="openViewCompaniesModal(row)"
            >
              {{ getCompanyCount(row) }} Cos
            </span>
            <span :class="String(row?.status) === '1' ? 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700' : 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700'">
              {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
            </span>
          </div>
        </div>
        
        <div class="flex flex-col">
            <h3 class="font-bold text-gray-800 text-lg leading-tight">{{ row?.name }}</h3>
            <span class="text-xs font-mono text-gray-500">Short Name: {{ row?.shortName || 'N/A' }}</span>
            <span class="text-xs text-gray-500">Assigned Companies: {{ getCompanyNames(row) }}</span>
        </div>

        <div class="mt-2 flex justify-end gap-2">
          <SetupRecordViewButton entity-name="department" :record-id="row.id ?? row.Id" :title="title" />
          <el-button
            size="small"
            class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none font-bold shadow-sm"
            @click="openAssignCompanyModal(row)"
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
      :style="{ maxWidth: '500px' }"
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
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :span="24">
              <el-form-item label="Assigned Companies" prop="companyIds">
                <el-select
                  v-model="form.companyIds"
                  placeholder="Select companies"
                  class="w-full"
                  filterable
                  multiple
                  collapse-tags
                  collapse-tags-tooltip
                >
                  <el-option
                    v-for="company in validCompanies"
                    :key="getCompanyValue(company)"
                    :label="company.name || company.companyName"
                    :value="getCompanyValue(company)"
                  />
                </el-select>
              </el-form-item>
              <p v-if="store.errors?.companyIds" class="text-xs text-red-500 mt-1"> {{ getStoreError('companyIds') }} </p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Enter department name" />
              </el-form-item>
              <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1"> {{ getStoreError('name') }} </p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Short Name" prop="shortName">
                <el-input v-model="form.shortName" placeholder="e.g. DPT" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <div class="flex justify-end gap-2">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6 shadow-sm" @click="isModalOpen = false">Cancel</el-button>
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveDepartment" :loading="saving || store.submitting">
            {{ isEdit ? 'Update' : 'Save' }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- VIEW ASSIGNED COMPANIES MODAL -->
    <el-dialog
      v-model="viewCompaniesModalOpen"
      title="Assigned Company List"
      width="95%"
      :style="{ maxWidth: '700px' }"
      class="!rounded-xl"
      destroy-on-close
    >
      <template #header>
        <div class="flex flex-col">
          <span class="text-lg font-bold text-gray-800">Assigned Companies</span>
          <span class="text-xs text-gray-500">List of companies assigned to department: {{ selectedRowForView?.name }}</span>
        </div>
      </template>

      <div class="bg-white rounded-lg border border-blue-100 overflow-hidden">
        <table class="mapping-list-table min-w-full table-fixed border-collapse">
          <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
            <tr>
              <th class="th w-[60px] text-center border-gray-100">SL</th>
              <th class="th border-gray-100">Company Name</th>
              <th class="th w-[120px] text-center border-gray-100">Code</th>
            </tr>
          </thead>
          <tbody class="text-xs">
            <tr v-for="(c, idx) in selectedCompaniesForView" :key="c.id || c.companyId || idx" class="mapping-table-row">
              <td class="td text-center font-semibold text-gray-500">{{ idx + 1 }}</td>
              <td class="td font-medium text-gray-700">{{ c.name || c.companyName || 'N/A' }}</td>
              <td class="td text-center">
                <span class="text-[10px] font-bold bg-gray-50 px-2 py-0.5 rounded border border-gray-100 text-gray-600">
                  {{ c.code || c.companyCode || '-' }}
                </span>
              </td>
            </tr>
            <tr v-if="selectedCompaniesForView.length === 0">
              <td colspan="3" class="td text-center py-10 text-gray-400 italic">No companies assigned</td>
            </tr>
          </tbody>
        </table>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="viewCompaniesModalOpen = false">Close</el-button>
          <el-button 
            class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm"
            @click="handleEditFromView"
          >
            Edit Department
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- ASSIGN COMPANIES MODAL -->
    <el-dialog
      v-model="assignCompanyModalOpen"
      width="95%"
      :style="{ maxWidth: '800px' }"
      class="item-dialog !rounded-xl"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <template #header>
        <div class="flex flex-col">
          <span class="text-lg font-bold text-gray-800">Assign Companies to {{ currentDepartment?.name }}</span>
          <span class="text-xs text-gray-500">Select the companies this department belongs to</span>
        </div>
      </template>

      <div v-loading="store.submitting || companyStore.loading">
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
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="assignCompanyModalOpen = false">Cancel</el-button>
          <el-button
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm"
            :loading="store.submitting"
            @click="saveCompanyAssignment"
          >
            Save Mapping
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
import SetupPdfDownloadButton from '@/components/inventory/setup/SetupPdfDownloadButton.vue'
import SetupRecordViewButton from '@/components/inventory/setup/SetupRecordViewButton.vue'
import { ref, reactive, onMounted, onBeforeUnmount, watch, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { useCompanyStore } from '@/stores/user/setup/companyStore'

const store = useDepartmentStore()
const companyStore = useCompanyStore()
const title = 'Department'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const viewCompaniesModalOpen = ref(false)
const selectedRowForView = ref(null)
const assignCompanyModalOpen = ref(false)
const currentDepartment = ref(null)
const companySearchQuery = ref('')
const selectedCompanyIds = ref([])
const assignCompanyError = ref('')
const rules = {
  companyIds: [{ type: 'array', required: true, min: 1, message: 'At least one company is required', trigger: 'change' }],
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  shortName: [{ required: true, message: 'Short Name is required', trigger: 'blur' }],
}
const formRef = ref()

let liveSearchTimer = null
let suppressNextFilterFetch = false

const form = reactive({
  id: null,
  companyIds: [],
  name: '',
  shortName: '',
})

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

function getCompanyCount(row = {}) {
  if (Array.isArray(row.companies)) return row.companies.length
  if (Number.isFinite(Number(row.companyCount))) return Number(row.companyCount)
  if (Array.isArray(row.companyIds)) return row.companyIds.length
  return 0
}

function getCompanyNames(row = {}) {
  const companies = Array.isArray(row.companies) ? row.companies : []
  const names = companies
    .map(company => company.name || company.companyName)
    .filter(Boolean)

  return names.length > 0 ? names.join(', ') : (row.companyName || '-')
}

const selectedCompaniesForView = computed(() => {
  const row = selectedRowForView.value || {}
  return Array.isArray(row.companies) ? row.companies : []
})

const validCompanies = computed(() => {
  return (companyStore.companies || []).filter(company => getCompanyValue(company) > 0)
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

function getCompanyValue(company = {}) {
  const nestedCompany = company.company ?? company.Company ?? company.cmnCompany ?? company.CmnCompany ?? {}
  return Number(
    company.id
    ?? company.Id
    ?? company.companyId
    ?? company.CompanyId
    ?? company.cmnCompanyId
    ?? company.CmnCompanyId
    ?? company.cId
    ?? nestedCompany.id
    ?? nestedCompany.Id
    ?? nestedCompany.companyId
    ?? nestedCompany.CompanyId
    ?? nestedCompany.cmnCompanyId
    ?? nestedCompany.CmnCompanyId
    ?? 0
  )
}

function getStoreError(key) {
  const error = store.errors?.[key]
  return Array.isArray(error) ? error[0] : error
}

// Handlers
function resetForm() {
  form.id = null
  form.companyIds = []
  form.name = ''
  form.shortName  = ''
  store.clearErrors()
  formRef.value?.clearValidate?.()
}

function handleDialogClose() {
  resetForm()
  isEdit.value = false
}

function openViewCompaniesModal(row) {
  selectedRowForView.value = row
  viewCompaniesModalOpen.value = true
}

function handleEditFromView() {
  const row = selectedRowForView.value
  viewCompaniesModalOpen.value = false
  openModal(row)
}

function getAssignedCompanyIds(row = {}) {
  const ids = []

  if (Array.isArray(row.companyIds)) ids.push(...row.companyIds)
  if (Array.isArray(row.CompanyIds)) ids.push(...row.CompanyIds)

  const assigned = row.companies || row.Companies || []
  if (Array.isArray(assigned)) {
    ids.push(...assigned.map(getCompanyValue))
  }

  return [...new Set(ids.map(Number).filter(id => Number.isFinite(id) && id > 0))]
}

async function openAssignCompanyModal(row) {
  currentDepartment.value = row
  assignCompanyError.value = ''
  companySearchQuery.value = ''
  selectedCompanyIds.value = getAssignedCompanyIds(row)

  const departmentId = row?.id
  if (departmentId) {
    const assignedIds = await store.getAssignedCompanyIds(departmentId)
    selectedCompanyIds.value = [...new Set((assignedIds || []).map(Number).filter(id => Number.isFinite(id) && id > 0))]
  }

  assignCompanyModalOpen.value = true
}

async function saveCompanyAssignment() {
  assignCompanyError.value = ''
  const departmentId = currentDepartment.value?.id

  if (!departmentId) {
    assignCompanyError.value = 'Department not found.'
    return
  }

  if (selectedCompanyIds.value.length === 0) {
    assignCompanyError.value = 'At least one company is required.'
    return
  }

  const success = await store.syncDepartmentCompanies({
    departmentId: Number(departmentId),
    companyIds: selectedCompanyIds.value.map(Number),
  })

  if (!success) return

  assignCompanyModalOpen.value = false
  await store.fetchDepartments(store.pagination?.current_page ?? 1)
}

async function openModal(item = null) {
  resetForm()
  
  if (item) {
    isEdit.value = true
    form.id = item.id ?? null
    form.companyIds = getAssignedCompanyIds(item)
    form.name = item.name ?? ''
    form.shortName = item.shortName ?? ''
  } else {
    isEdit.value = false
  }
  isModalOpen.value = true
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
    if (isEdit.value) {
      const payload = {
        companyIds: form.companyIds.map(Number),
        name: form.name,
        shortName: form.shortName
      }
      await store.updateDepartment(form.id, payload)
      ElMessage.success('Department updated successfully!')
    } else {
      const payload = {
        companyIds: form.companyIds.map(Number),
        name: form.name,
        shortName: form.shortName
      }
      await store.addDepartment(payload)
      ElMessage.success('Department added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchDepartments(store.pagination?.current_page ?? 1)
  } catch (e) {
    console.error("Save error:", e)
    // Error toast is already handled by store/interceptor
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  companyStore.pagination.per_page = 1000
  companyStore.fetchCompanies(1, { skipCompanyContext: true })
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
  max-height: calc(100vh - 11em);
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

.department-filter-form :deep(.el-form-item) {
  margin-right: 8px;
  margin-bottom: 0 !important;
}

.department-filter-form :deep(.el-form-item__label) {
  padding-right: 4px;
  font-size: 12px;
  font-weight: 600;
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
