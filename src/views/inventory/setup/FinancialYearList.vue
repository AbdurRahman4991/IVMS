<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Financial Year Lists</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="financial-year-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input
              v-model="store.filters.SearchTerm"
              placeholder="Name / Start Date / End Date"
              clearable
              class="!w-56"
            />
          </el-form-item>

          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-44">
              <el-option label="Name" value="name" />
              <el-option label="Start Date" value="startDate" />
              <el-option label="End Date" value="endDate" />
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
        <SetupPdfDownloadButton entity-name="financialYear" :title="title" />
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold px-3" size="small" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button
            v-can:add="'financialYearToolStripMenuItem'"
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold px-3"
            size="small"
            @click="openModal()"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table Section (Desktop) -->
    <div v-loading="store.loading" class="financial-year-table-shell hidden md:block mt-2">
      <table class="financial-year-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[80px] text-center border-gray-100">SL</th>
            <th v-for="f in financialYearFields" :key="f.key" class="th border-gray-100">
              {{ f.label }}
            </th>
            <th class="th w-[130px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredFinancialYears" :key="row.id ?? index" class="financial-year-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="f in financialYearFields" :key="f.key" class="td">
              <template v-if="f.key === 'status'">
                <span
                  class="financial-year-table-chip px-3 py-1 rounded-full font-semibold"
                  :class="isActiveStatus(row?.status) ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                >
                  {{ isActiveStatus(row?.status) ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <template v-else-if="f.key === 'name'">
                <span class="font-semibold text-slate-800">{{ getFinancialYearName(row) }}</span>
              </template>

              <template v-else-if="f.key === 'moduleId'">
                <span class="font-semibold text-slate-600">{{ getModuleName(row?.moduleId) }}</span>
              </template>

              <template v-else-if="f.key === 'startDate'">
                {{ getStartDate(row) }}
              </template>

              <template v-else-if="f.key === 'endDate'">
                {{ getEndDate(row) }}
              </template>

              <template v-else>
                {{ row?.[f.key] ?? 'N/A' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <SetupRecordViewButton entity-name="financialYear" :record-id="row.id ?? row.Id" :title="title" />
                <el-tooltip content="Edit Financial Year" placement="top">
                  <el-button
                    v-can:edit="'financialYearToolStripMenuItem'"
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Financial Year" placement="top">
                  <el-button
                    v-can:delete="'financialYearToolStripMenuItem'"
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredFinancialYears.length === 0">
            <td :colspan="financialYearFields.length + 2" class="td text-center text-gray-500 py-6">
              No financial years found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in filteredFinancialYears" :key="'card-'+(row.id ?? index)"
        class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</span>
          <span :class="isActiveStatus(row?.status) ? 'px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700' : 'px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700'">
            {{ isActiveStatus(row?.status) ? 'Active' : 'Inactive' }}
          </span>
        </div>

        <div class="flex flex-col">
          <div class="flex justify-between items-center">
            <h3 class="font-bold text-gray-800 text-lg uppercase italic tracking-tight leading-tight">{{ getFinancialYearName(row) }}</h3>
            <span class="text-[10px] font-extrabold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded border border-indigo-100 uppercase">{{ getModuleName(row?.moduleId) }}</span>
          </div>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1 italic">{{ getStartDate(row) }} - {{ getEndDate(row) }}</p>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <SetupRecordViewButton entity-name="financialYear" :record-id="row.id ?? row.Id" :title="title" />
          <el-button
            v-can:edit="'financialYearToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
            @click="openModal(row)"
          >
            Edit
          </el-button>
          <el-button
            v-can:delete="'financialYearToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
            @click="handleDelete(row.id)"
          >
            Delete
          </el-button>
        </div>
      </div>

      <div v-if="!store.loading && filteredFinancialYears.length === 0" class="text-center text-gray-500 py-6">
        No financial years found.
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

    <!-- Mobile FAB -->
    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can:add="'financialYearToolStripMenuItem'">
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
      :title="isEdit ? 'Edit Financial Year' : 'Add Financial Year'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '760px' }"
      class="financial-year-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        label-position="top"
        class="financial-year-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :span="24">
              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Financial Year 2026" clearable />
              </el-form-item>
              <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1">{{ firstError(store.errors.name) }}</p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Module" prop="moduleId">
                <el-select v-model="form.moduleId" placeholder="Select module" clearable class="w-full">
                  <el-option
                    v-for="mod in modulesList"
                    :key="mod.id"
                    :label="mod.displayName || mod.moduleName"
                    :value="mod.id"
                  />
                </el-select>
              </el-form-item>
              <p v-if="store.errors?.moduleId" class="text-xs text-red-500 mt-1">{{ firstError(store.errors.moduleId) }}</p>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Start Date" prop="startDate">
                <el-date-picker
                  v-model="form.startDate"
                  type="date"
                  class="w-full"
                  placeholder="Select start date"
                  format="DD/MM/YYYY"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
              <p v-if="store.errors?.startDate || store.errors?.start_date" class="text-xs text-red-500 mt-1">
                {{ firstError(store.errors.startDate || store.errors.start_date) }}
              </p>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="End Date" prop="endDate">
                <el-date-picker
                  v-model="form.endDate"
                  type="date"
                  class="w-full"
                  placeholder="Select end date"
                  format="DD/MM/YYYY"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
              <p v-if="store.errors?.endDate || store.errors?.end_date" class="text-xs text-red-500 mt-1">
                {{ firstError(store.errors.endDate || store.errors.end_date) }}
              </p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Status" prop="active">
                <div class="flex items-center gap-3">
                  <el-switch
                    v-model="form.active"
                    inline-prompt
                    active-text="ON"
                    inactive-text="OFF"
                    style="--el-switch-on-color: var(--save-btn-bg); --el-switch-off-color: var(--danger-btn-bg)"
                  />
                  <p class="font-semibold text-slate-800">{{ form.active ? 'Active Financial Year' : 'Inactive Financial Year' }}</p>
                </div>
              </el-form-item>
              <p v-if="store.errors?.status" class="text-xs text-red-500 mt-1">{{ firstError(store.errors.status) }}</p>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Financial Year' : 'Save Financial Year'" placement="top">
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveFinancialYear" :loading="saving">
            {{ isEdit ? 'Update' : 'Save' }}
          </el-button>
        </el-tooltip>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import SetupPdfDownloadButton from '@/components/inventory/setup/SetupPdfDownloadButton.vue'
import SetupRecordViewButton from '@/components/inventory/setup/SetupRecordViewButton.vue'
import { ref, reactive, onMounted, onBeforeUnmount, watch, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { useFinancialYearStore } from '@/stores/inventory/setup/financialYearStore'
import { useModuleStore } from '@/stores/user/setup/moduleStore'
import { showApiError } from '@/utils/errorHandler'

const store = useFinancialYearStore()
const moduleStore = useModuleStore()
const title = 'Financial Year'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
let liveSearchTimer = null
let suppressNextFilterFetch = false

const form = reactive({
  id: null,
  name: '',
  startDate: '',
  endDate: '',
  moduleId: '',
  active: true,
})

const rules = {
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  startDate: [{ required: true, message: 'Start Date is required', trigger: 'change' }],
  endDate: [{ required: true, message: 'End Date is required', trigger: 'change' }],
  moduleId: [{ required: true, message: 'Module is required', trigger: 'change' }],
}

const financialYearFields = [
  { key: 'name', label: 'Name' },
  { key: 'moduleId', label: 'Module' },
  { key: 'startDate', label: 'Start Date' },
  { key: 'endDate', label: 'End Date' },
  { key: 'status', label: 'Status' },
]

const filteredFinancialYears = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()

  let rows = [...(store.financialYears || [])]

  if (search) {
    rows = rows.filter((row) => {
      return [
        getFinancialYearName(row),
        getModuleName(row?.moduleId),
        getStartDate(row),
        getEndDate(row),
        isActiveStatus(row?.status) ? 'active' : 'inactive',
      ].some((value) => String(value ?? '').toLowerCase().includes(search))
    })
  }

  if (sortColumn && sortDirection) {
    rows.sort((a, b) => {
      const aValue = getSortableValue(a, sortColumn)
      const bValue = getSortableValue(b, sortColumn)
      const result = String(aValue ?? '').localeCompare(String(bValue ?? ''), undefined, {
        numeric: true,
        sensitivity: 'base',
      })

      return sortDirection === 'desc' ? -result : result
    })
  }

  return rows
})

function getSortableValue(row, key) {
  if (key === 'name') return getFinancialYearName(row)
  if (key === 'moduleId') return getModuleName(row?.moduleId)
  if (key === 'startDate') return getStartDate(row)
  if (key === 'endDate') return getEndDate(row)
  if (key === 'status') return isActiveStatus(row?.status) ? 'active' : 'inactive'
  return row?.[key]
}

function firstError(error) {
  return Array.isArray(error) ? error[0] : error
}

const modulesList = computed(() => {
  if (moduleStore.modules && moduleStore.modules.length > 0) {
    return moduleStore.modules
  }
  return [
    { id: 'IIS', displayName: 'Inventory Issue', moduleName: 'Inventory Issue' },
    { id: 'SR', displayName: 'Store Requisition', moduleName: 'Store Requisition' },
    { id: 'PR', displayName: 'Purchase Requisition', moduleName: 'Purchase Requisition' },
    { id: 'PO', displayName: 'Purchase Order', moduleName: 'Purchase Order' },
    { id: 'MMR', displayName: 'Material Receive', moduleName: 'Material Receive' },
  ]
})

function getModuleName(moduleId) {
  const mod = modulesList.value.find(x => x.id === moduleId)
  return mod ? (mod.displayName || mod.moduleName) : (moduleId || 'N/A')
}

function getFinancialYearName(row) {
  return row?.name || row?.yearName || row?.financialYearName || row?.transactionalYearName || 'N/A'
}

function formatDate(value) {
  if (!value) return 'N/A'
  const date = new Date(value)
  if (isNaN(date.getTime())) return 'N/A'
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

function getStartDate(row) {
  const val = row?.openingDate || row?.OpeningDate || row?.startDate || row?.start_date || row?.fromDate
  return formatDate(val)
}

function getEndDate(row) {
  const val = row?.closingDate || row?.ClosingDate || row?.endDate || row?.end_date || row?.toDate
  return formatDate(val)
}

function getRawStartDate(row) {
  return row?.openingDate || row?.OpeningDate || row?.startDate || row?.start_date || row?.fromDate || ''
}

function getRawEndDate(row) {
  return row?.closingDate || row?.ClosingDate || row?.endDate || row?.end_date || row?.toDate || ''
}

function isActiveStatus(status) {
  return String(status ?? true) === '1' || status === true || String(status).toLowerCase() === 'true'
}

function activeToStatus(active) {
  return active === true
}

function statusToActive(status) {
  return isActiveStatus(status)
}

function resetForm() {
  form.id = null
  form.name = ''
  form.startDate = ''
  form.endDate = ''
  form.moduleId = ''
  form.active = true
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
    form.name = getFinancialYearName(item) === 'N/A' ? '' : getFinancialYearName(item)
    form.startDate = getRawStartDate(item)
    form.endDate = getRawEndDate(item)
    form.moduleId = item.moduleId ?? item.ModuleId ?? ''
    form.active = statusToActive(item.status)
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchFinancialYears(page)
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  onPageChange(1)
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await store.fetchFinancialYears(1)
}

async function saveFinancialYear() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  if (form.startDate && form.endDate && form.endDate < form.startDate) {
    ElMessage.error('End Date cannot be earlier than Start Date!')
    return
  }

  saving.value = true
  try {
    const payload = {
      name: form.name,
      openingDate: form.startDate,
      closingDate: form.endDate,
      moduleId: form.moduleId,
      status: activeToStatus(form.active),
    }

    if (isEdit.value) {
      await store.updateFinancialYear({ ...payload, id: form.id })
      ElMessage.success('Financial Year updated successfully!')
    } else {
      await store.addFinancialYear(payload)
      ElMessage.success('Financial Year added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchFinancialYears(store.pagination?.current_page ?? 1)
  } catch (e) {
    showApiError(e)
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this financial year?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteFinancialYear(id)
    ElMessage.success('Financial year deleted successfully!')
    store.fetchFinancialYears(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      showApiError(error, 'Delete failed')
    }
  }
}

onMounted(async () => {
  await store.fetchFinancialYears(1)
  moduleStore.pagination.per_page = 100
  await moduleStore.fetchModules(1).catch(() => {})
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
      store.fetchFinancialYears(1)
    }, 350)
  },
  { deep: true }
)
</script>

<style scoped>
.financial-year-table-shell {
  width: 100%;
  max-height: calc(100vh - 11em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.financial-year-list-table {
  width: 100%;
  min-width: 900px;
  font-size: 12px;
  line-height: 1.4;
}

.financial-year-list-table .th,
.financial-year-list-table .td,
.financial-year-list-table .financial-year-table-chip,
.financial-year-list-table :deep(.el-button),
.financial-year-list-table :deep(.el-icon) {
  font-size: 12px;
  line-height: 1.4;
}

.financial-year-filter-form :deep(.el-form-item) {
  margin-right: 8px;
}

.financial-year-filter-form :deep(.el-form-item__label) {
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

.financial-year-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.financial-year-table-row:hover .td {
  background-color: #eff6ff;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.financial-year-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.financial-year-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.financial-year-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>
