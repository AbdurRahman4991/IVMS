<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Vehical Lists</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="vehical-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input
              v-model="store.filters.SearchTerm"
              placeholder="Vehicle / Registration / Department / Driver"
              clearable
              class="!w-72"
            />
          </el-form-item>

          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-44">
              <el-option label="Vehical No" value="vehical_no" />
              <el-option label="Registration" value="vehical_reg_no" />
              <el-option label="Department" value="department" />
              <el-option label="Employee" value="employee" />
              <el-option label="Driver" value="name_of_driver" />
              <el-option label="Status" value="is_active" />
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
                class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-4"
                @click="resetFilters"
              >
                Reset
              </el-button>
            </el-tooltip>
          </el-form-item>
        </el-form>
      </div>

      <!-- Actions Button -->
      <div class="inventory-setup-header-actions flex flex-wrap items-center gap-2">
        <SetupPdfDownloadButton entity-name="vehical" :title="title" />
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button
            v-can:add="'styleDetailToolStripMenuItem'"
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex"
            @click="openModal()"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <div v-loading="store.loading" class="vehical-table-shell hidden md:block mt-2">
      <table class="vehical-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center border-gray-100">SL</th>
            <th v-for="f in vehicalFields" :key="f.key" class="th border-gray-100">
              {{ f.label }}
            </th>
            <th class="th w-[130px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredVehicals" :key="row.id ?? index" class="vehical-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ rowSerial(index) }}
            </td>

            <td v-for="f in vehicalFields" :key="f.key" class="td">
              <template v-if="f.key === 'is_active'">
                <span
                  class="vehical-table-chip px-3 py-1 rounded-full font-semibold"
                  :class="row?.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                >
                  {{ row?.is_active ? 'Active' : 'Inactive' }}
                </span>
              </template>
              <template v-else>
                {{ row?.[f.key] || 'N/A' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <SetupRecordViewButton entity-name="vehical" :record-id="row.id ?? row.Id" :title="title" />
                <el-tooltip content="Edit Vehical" placement="top">
                  <el-button
                    v-can:edit="'styleDetailToolStripMenuItem'"
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Vehical" placement="top">
                  <el-button
                    v-can:delete="'styleDetailToolStripMenuItem'"
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredVehicals.length === 0">
            <td :colspan="vehicalFields.length + 2" class="td text-center text-gray-500 py-6">
              No vehicals found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in filteredVehicals" :key="'card-'+(row.id ?? index)"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ rowSerial(index) }}</span>
          <span :class="row?.is_active ? 'px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-green-100 text-green-700' : 'px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-red-100 text-red-700'">
            {{ row?.is_active ? 'Active' : 'Inactive' }}
          </span>
        </div>

        <div class="flex flex-col">
          <h3 class="font-bold text-gray-800 text-lg uppercase italic tracking-tight">{{ row.vehical_no || 'N/A' }}</h3>
          <p class="text-xs text-gray-500 font-medium italic mb-1">{{ row.vehical_reg_no || 'No registration' }}</p>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1 italic">{{ row.department || row.division || 'N/A' }}</p>
        </div>

        <div class="grid grid-cols-2 gap-2 text-xs text-gray-600">
          <div>
            <span class="font-bold text-gray-400 uppercase">Employee</span>
            <p class="font-semibold">{{ row.employee || 'N/A' }}</p>
          </div>
          <div>
            <span class="font-bold text-gray-400 uppercase">Driver</span>
            <p class="font-semibold">{{ row.name_of_driver || 'N/A' }}</p>
          </div>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <SetupRecordViewButton entity-name="vehical" :record-id="row.id ?? row.Id" :title="title" />
          <el-button
            v-can:edit="'styleDetailToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
            @click="openModal(row)"
          >
            Edit
          </el-button>
          <el-button
            v-can:delete="'styleDetailToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
            @click="handleDelete(row.id)"
          >
            Delete
          </el-button>
        </div>
      </div>

      <div v-if="!store.loading && filteredVehicals.length === 0" class="text-center text-gray-500 py-6">
        No vehicals found.
      </div>
    </div>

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

    <el-dialog
      :title="isEdit ? 'Edit Vehical' : 'Add Vehical'"
      v-model="isModalOpen"
      width="860px"
      class="vehical-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="150px"
        class="vehical-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="12">
              <el-form-item label="Vehical No" prop="vehical_no">
                <el-input
                  v-model="form.vehical_no"
                  maxlength="30"
                  show-word-limit
                  placeholder="Enter vehical no"
                  @input="onVehicalNoInput"
                />
              </el-form-item>
              <p v-if="store.errors?.vehicalNo || store.errors?.VehicalNo || store.errors?.vehical_no" class="text-xs text-red-500 mt-1">{{ firstError(store.errors.vehicalNo || store.errors.VehicalNo || store.errors.vehical_no) }}</p>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Registration No" prop="vehical_reg_no">
                <el-input v-model="form.vehical_reg_no" maxlength="50" show-word-limit placeholder="Enter registration no" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Department" prop="department">
                <el-input v-model="form.department" maxlength="30" placeholder="Enter department" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Employee" prop="employee">
                <el-input v-model="form.employee" maxlength="30" placeholder="Enter employee" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Working Unit" prop="working_unit">
                <el-input v-model="form.working_unit" maxlength="50" placeholder="Enter working unit" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Division" prop="division">
                <el-input v-model="form.division" maxlength="50" placeholder="Enter division" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Driver Name" prop="name_of_driver">
                <el-input v-model="form.name_of_driver" maxlength="50" placeholder="Enter driver name" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Employee ID" prop="employee_id">
                <el-input v-model="form.employee_id" maxlength="50" placeholder="Enter employee ID" />
              </el-form-item>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Status" prop="is_active">
                <el-checkbox v-model="form.is_active"> Active ?</el-checkbox>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Vehical' : 'Save Vehical'" placement="top">
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveVehical" :loading="saving || store.submitting">
            {{ isEdit ? 'Update' : 'Save' }}
          </el-button>
        </el-tooltip>
      </template>
    </el-dialog>

    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can:add="'styleDetailToolStripMenuItem'">
      <button
        @click="openModal()"
        class="w-14 h-14 rounded-full shadow-2xl flex items-center justify-center text-white transition-transform active:scale-90 hover:scale-105"
        style="background-color: var(--add-btn-bg) !important;"
      >
        <el-icon class="text-xl font-black text-[var(--add-btn-color)]"><Plus /></el-icon>
      </button>
    </div>
  </div>
</template>

<script setup>
import SetupPdfDownloadButton from '@/components/inventory/setup/SetupPdfDownloadButton.vue'
import SetupRecordViewButton from '@/components/inventory/setup/SetupRecordViewButton.vue'
import { computed, ref, reactive, onBeforeUnmount, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit, Delete, Plus } from '@element-plus/icons-vue'
import { useVehicalStore } from '@/stores/inventory/setup/vehicalStore'
import { showApiError } from '@/utils/errorHandler'

const store = useVehicalStore()
const title = 'Vehical'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
let liveSearchTimer = null
let suppressNextFilterFetch = false

const form = reactive({
  id: null,
  vehical_no: '',
  vehical_reg_no: '',
  department: '',
  employee: '',
  working_unit: '',
  division: '',
  name_of_driver: '',
  employee_id: '',
  is_active: true,
})

const rules = {
  vehical_no: [{ required: true, validator: validateVehicalNo, trigger: 'blur' }],
  vehical_reg_no: [{ required: true, message: 'Registration No is required', trigger: 'blur' }],
}

const vehicalFields = [
  { key: 'vehical_no', label: 'Vehical No' },
  { key: 'vehical_reg_no', label: 'Registration No' },
  { key: 'department', label: 'Department' },
  { key: 'employee', label: 'Employee' },
  { key: 'working_unit', label: 'Working Unit' },
  { key: 'division', label: 'Division' },
  { key: 'name_of_driver', label: 'Driver' },
  { key: 'employee_id', label: 'Employee ID' },
  { key: 'is_active', label: 'Status' },
]

const filteredVehicals = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()
  let rows = [...(store.vehicals || [])]

  if (search) {
    rows = rows.filter((row) => [
      row?.vehical_no,
      row?.vehical_reg_no,
      row?.department,
      row?.employee,
      row?.working_unit,
      row?.division,
      row?.name_of_driver,
      row?.employee_id,
      row?.is_active ? 'active' : 'inactive',
    ].some((value) => String(value ?? '').toLowerCase().includes(search)))
  }

  if (sortColumn && sortDirection) {
    rows.sort((a, b) => {
      const result = String(getSortableValue(a, sortColumn) ?? '').localeCompare(
        String(getSortableValue(b, sortColumn) ?? ''),
        undefined,
        { numeric: true, sensitivity: 'base' },
      )

      return sortDirection === 'desc' ? -result : result
    })
  }

  return rows
})

function getSortableValue(row, key) {
  if (key === 'is_active') return row?.is_active ? 'active' : 'inactive'
  return row?.[key]
}

function rowSerial(index) {
  return (store.pagination.current_page - 1) * store.pagination.per_page + index + 1
}

function firstError(error) {
  return Array.isArray(error) ? error[0] : error
}

function normalizeVehicalNo(value) {
  return String(value ?? '').toUpperCase()
}

async function validateVehicalNo(_rule, value, callback) {
  const vehicalNo = normalizeVehicalNo(value).trim()
  if (!vehicalNo) {
    callback(new Error('Vehical No is required'))
    return
  }

  try {
    const exists = await store.vehicalNoExists(vehicalNo, isEdit.value ? form.id : null)
    if (exists) callback(new Error('Vehical No already exists'))
    else callback()
  } catch (error) {
    console.warn('Vehical no validation failed; allowing save to continue.', error)
    callback()
  }
}

function onVehicalNoInput(value) {
  form.vehical_no = normalizeVehicalNo(value)
}

function resetForm() {
  form.id = null
  form.vehical_no = ''
  form.vehical_reg_no = ''
  form.department = ''
  form.employee = ''
  form.working_unit = ''
  form.division = ''
  form.name_of_driver = ''
  form.employee_id = ''
  form.is_active = true
  store.clearErrors()
  formRef.value?.clearValidate?.()
}

function handleDialogClose() {
  resetForm()
  isEdit.value = false
}

async function openModal(item = null) {
  resetForm()
  if (item) {
    isEdit.value = true
    try {
      const details = await store.fetchVehical(item.id)
      form.id = details.id ?? item.id ?? null
      form.vehical_no = normalizeVehicalNo(details.vehical_no)
      form.vehical_reg_no = details.vehical_reg_no ?? ''
      form.department = details.department ?? ''
      form.employee = details.employee ?? ''
      form.working_unit = details.working_unit ?? ''
      form.division = details.division ?? ''
      form.name_of_driver = details.name_of_driver ?? ''
      form.employee_id = details.employee_id ?? ''
      form.is_active = Boolean(details.is_active)
    } catch (error) {
      showApiError(error, 'Failed to load vehical')
      return
    }
  } else {
    isEdit.value = false
  }
  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchVehicals(page).catch((error) => showApiError(error, 'Failed to load vehicals'))
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  onPageChange(1)
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await store.fetchVehicals(1).catch((error) => showApiError(error, 'Failed to load vehicals'))
}

async function saveVehical() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      VehicalNo: normalizeVehicalNo(form.vehical_no),
      VehicalRegNo: form.vehical_reg_no,
      Department: form.department,
      Employee: form.employee,
      WorkingUnit: form.working_unit,
      Division: form.division,
      NameOfDriver: form.name_of_driver,
      EmployeeId: form.employee_id,
      IsActive: form.is_active,
    }

    if (isEdit.value) {
      await store.updateVehical(payload)
      ElMessage.success('Vehical updated successfully!')
    } else {
      await store.addVehical(payload)
      ElMessage.success('Vehical added successfully!')
    }

    isModalOpen.value = false
    await store.fetchVehicals(store.pagination?.current_page ?? 1)
  } catch (e) {
    showApiError(e)
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this vehical?', 'Warning', {
      type: 'warning',
    })
    await store.deleteVehical(id)
    ElMessage.success('Vehical deleted successfully!')
    const currentPage = Number(store.pagination?.current_page || 1)
    const shouldGoPrevious = filteredVehicals.value.length <= 1 && currentPage > 1
    store.fetchVehicals(shouldGoPrevious ? currentPage - 1 : currentPage).catch((error) => showApiError(error, 'Failed to load vehicals'))
  } catch (e) {
    if (e !== 'cancel') showApiError(e, 'Delete failed')
  }
}

onMounted(async () => {
  await store.fetchVehicals(1).catch((error) => showApiError(error, 'Failed to load vehicals'))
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
      store.fetchVehicals(1).catch((error) => showApiError(error, 'Failed to load vehicals'))
    }, 350)
  },
  { deep: true },
)
</script>

<style scoped>
.vehical-table-shell {
  width: 100%;
  max-height: calc(100vh - 15em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.vehical-list-table {
  width: 100%;
  min-width: 1180px;
  font-size: 12px;
  line-height: 1.4;
}

.vehical-list-table .th,
.vehical-list-table .td,
.vehical-list-table .vehical-table-chip,
.vehical-list-table :deep(.el-button),
.vehical-list-table :deep(.el-icon) {
  font-size: 12px;
  line-height: 1.4;
}

.vehical-filter-form :deep(.el-form-item) {
  margin-right: 8px;
}

.vehical-filter-form :deep(.el-form-item__label) {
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
  font-weight: 400;
  vertical-align: middle;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  line-height: 1.45;
}

.vehical-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.vehical-table-row:hover .td {
  background-color: #eff6ff;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.vehical-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.vehical-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.vehical-form :deep(.el-form-item__label) {
  font-weight: 600;
}

@media (max-width: 768px) {
  .vehical-dialog :deep(.el-dialog) {
    width: 96vw !important;
    max-width: 96vw;
    margin: 2vh auto !important;
    max-height: 96vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .vehical-dialog :deep(.el-dialog__header) {
    padding: 14px 14px 8px;
  }

  .vehical-dialog :deep(.el-dialog__body) {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 8px 14px 12px;
  }

  .vehical-dialog :deep(.el-dialog__footer) {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    padding: 10px 14px 14px;
  }

  .vehical-dialog :deep(.el-dialog__footer .el-button) {
    margin-left: 0;
  }

  .form-card {
    padding: 12px;
  }

  .vehical-form :deep(.el-form-item) {
    display: block;
    margin-bottom: 12px;
  }

  .vehical-form :deep(.el-form-item__label) {
    width: 100% !important;
    justify-content: flex-start;
    text-align: left;
    line-height: 20px;
    margin-bottom: 4px;
  }

  .vehical-form :deep(.el-form-item__content) {
    margin-left: 0 !important;
    width: 100%;
  }

  .vehical-form :deep(.el-input),
  .vehical-form :deep(.el-textarea),
  .vehical-form :deep(.el-select) {
    width: 100%;
  }
}
</style>
