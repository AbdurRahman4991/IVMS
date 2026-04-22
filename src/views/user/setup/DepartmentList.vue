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
      <el-form :inline="true" :model="store.filters" size="small">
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
    <div v-loading="store.loading" class="hidden md:block mt-2">
      <table class="min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center">SL</th>
            <th v-for="f in departmentFields" :key="f.key" class="th">{{ f.label }}</th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredDepartments" :key="row.id" class="hover:bg-gray-50">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="f in departmentFields" :key="f.key" class="td">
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

            <td class="td text-center" v-can="'costCenterToolStripMenuItem'">
              <el-button size="small" class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none font-bold" @click="openModal(row)">Edit</el-button>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredDepartments.length === 0">
            <td :colspan="departmentFields.length + 2" class="td text-center text-gray-500 py-6">
              No departments found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in filteredDepartments" :key="'card-'+row.id"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</span>
          <span :class="String(row?.status) === '1' ? 'px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700' : 'px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700'">
            {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
          </span>
        </div>
        
        <div class="flex flex-col">
            <h3 class="font-bold text-gray-800 text-lg">{{ row?.name }}</h3>
            <span class="text-sm font-mono text-gray-500">Short Name: {{ row?.shortName || 'N/A' }}</span>
        </div>

        <div class="mt-2 flex justify-end" v-can="'user-edit'">
          <el-button 
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--primary-btn-bg) !important; color: var(--primary-btn-color) !important;"
            @click="openModal(row)"
          >
            Edit
          </el-button>
        </div>
      </div>
      <div v-if="!store.loading && filteredDepartments.length === 0" class="text-center text-gray-500 py-6">
        No departments found.
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="(store.pagination?.total ?? 0) > 0" class="mt-4 flex justify-end">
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

    <!-- MODAL -->
    <el-dialog
      :title="isEdit ? 'Edit Department' : 'Add Department'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '760px' }"
      class="department-dialog"
      :close-on-click-modal="false"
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
            <el-col :xs="24" :md="24">
              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Enter department name" />
              </el-form-item>
                <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1"> {{ store.errors.name[0] }} </p>

              <el-form-item label="Short Name" prop="shortName">
                <el-input v-model="form.shortName" placeholder="e.g. Short name" />
              </el-form-item>
<!-- 
              <el-form-item label="Status" prop="status">
                <el-select v-model="form.status" placeholder="Select status" class="w-full">
                  <el-option label="Active" value="1" />
                  <el-option label="Inactive" value="0" />
                </el-select>
              </el-form-item> -->
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-button class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] border-none hover:opacity-90 font-bold px-6 shadow-sm" @click="isModalOpen = false">Cancel</el-button>
        <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveDepartment" :loading="saving">
          {{ isEdit ? 'Update' : 'Save' }}
        </el-button>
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
import { ElMessage } from 'element-plus'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { issueReturnRules } from '@/validation/Rules'

const store = useDepartmentStore()
const title = 'Department'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const rules = issueReturnRules

const formRef = ref()
let liveSearchTimer = null
let suppressNextFilterFetch = false

const form = reactive({
  id: null,
  name: '',
  shortName: '',
 // status: '1',
})

// const rules = {
//   name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
// }

const departmentFields = [
  { key: 'name', label: 'Name' },
  { key: 'shortName', label: 'Short Name' },
  //{ key: 'status', label: 'Status' },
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
        String(row.status) === '1' ? 'active' : 'inactive',
      ].some((value) => String(value ?? '').toLowerCase().includes(search))
    })
  }

  if (sortColumn && sortDirection) {
    rows.sort((a, b) => {
      const aValue = sortColumn === 'sl' ? (a.id ?? '') : a?.[sortColumn]
      const bValue = sortColumn === 'sl' ? (b.id ?? '') : b?.[sortColumn]
      const result = String(aValue ?? '').localeCompare(String(bValue ?? ''), undefined, {
        numeric: true,
        sensitivity: 'base',
      })

      return sortDirection === 'desc' ? -result : result
    })
  }

  return rows
})

function isSorted(column) {
  return store.filters.SortColumn === column && !!store.filters.SortDirection
}

function getSortIcon(column) {
  if (store.filters.SortColumn !== column) return '↕'
  return store.filters.SortDirection === 'desc' ? '↓' : '↑'
}

function toggleSort(column) {
  if (store.filters.SortColumn !== column) {
    store.filters.SortColumn = column
    store.filters.SortDirection = 'asc'
    return
  }

  store.filters.SortDirection = store.filters.SortDirection === 'asc' ? 'desc' : 'asc'
}

function resetForm() {
  form.id = null
  form.name = ''
  form.shortName  = ''
 // form.status = '1'
  formRef.value?.clearValidate?.()
}

function handleDialogClose() {
  resetForm()
  isEdit.value = false
}

function openModal(item = null) {
  resetForm()

  if (item) {
    isEdit.value = true
    form.id = item.id ?? null
    form.name = item.name ?? ''
    form.shortName = item.shortName ?? ''
    //form.status = String(item.status ?? '1')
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
    const payload = {
      id: form.id,
      name: form.name,
      shortName: form.shortName,
      //status: form.status,
    }

    if (isEdit.value) {
      await store.updateDepartment(payload)
      ElMessage.success('Department updated successfully!')
    } else {
      await store.addDepartment(payload)
      ElMessage.success('Department added successfully!')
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
.department-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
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
  min-width: 760px;
  font-size: 12px;
  line-height: 1.4;
}

.department-list-table .th,
.department-list-table .td,
.department-list-table .department-table-chip,
.department-list-table :deep(.el-button),
.department-list-table :deep(.el-icon) {
  font-size: 12px;
  line-height: 1.4;
}

.department-filter-form :deep(.el-form-item) {
  margin-right: 8px;
}

.department-filter-form :deep(.el-form-item__label) {
  padding-right: 6px;
  font-size: 12px;
  font-weight: 600;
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
  padding: 4px 8px;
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

.sortable-th {
  cursor: pointer;
  user-select: none;
  transition: filter 0.15s ease, background-color 0.15s ease;
}

.sortable-th:hover,
.sorted-th {
  filter: brightness(1.06);
}

.sort-header {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.sort-icon {
  font-size: 11px;
  line-height: 1;
  opacity: 0.9;
}
</style>
