<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Unit of Measurement (UoM) Lists</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="uom-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input
              v-model="store.filters.SearchTerm"
              placeholder="Name / Short Name / Base Unit"
              clearable
              class="!w-56"
            />
          </el-form-item>

          <el-form-item label="Company" class="!mb-0">
            <el-select v-model="store.filters.CompanyId" placeholder="All Companies" clearable class="!w-44">
              <el-option v-for="company in companyStore.companies" :key="company.id" :label="company.name" :value="company.id" />
            </el-select>
          </el-form-item>

          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-44">
              <el-option label="Name" value="name" />
              <el-option label="Short Name" value="short_name" />
              <el-option label="Conversion Value" value="conversion_value" />
              <el-option label="Base Unit" value="base_unit_name" />
              <el-option label="At Actual" value="is_at_actual" />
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
        <SetupPdfDownloadButton entity-name="itemUnit" :title="title" />
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold px-3" size="small" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button 
            v-can:add="'unitOfMeasurementToolStripMenuItem'" 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold px-3" 
            size="small"
            @click="openModal()"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table Section -->
    <div v-loading="store.loading" class="uom-table-shell hidden md:block mt-2">
      <table class="uom-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[80px] text-center border-gray-100">SL</th>
            <th v-for="f in uomFields" :key="f.key" class="th border-gray-100">
              {{ f.label }}
            </th>
            <th class="th w-[130px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredUoms" :key="row.id ?? index" class="uom-table-row">
            <td class="td text-center font-semibold">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="f in uomFields" :key="f.key" class="td">
              <!-- Status -->
              <template v-if="f.key === 'status'">
                <span
                  class="uom-table-chip px-3 py-1 rounded-full font-semibold"
                  :class="isActiveStatus(row?.status) ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                >
                  {{ isActiveStatus(row?.status) ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <!-- Is At Actual -->
              <template v-else-if="f.key === 'is_at_actual'">
                <span
                  class="uom-table-chip px-3 py-1 rounded-full font-semibold"
                  :class="row?.is_at_actual ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'"
                >
                  {{ row?.is_at_actual ? 'Yes' : 'No' }}
                </span>
              </template>

              <template v-else-if="f.key === 'name'">
                <span class="font-semibold text-slate-800">{{ row?.[f.key] || 'N/A' }}</span>
              </template>

              <!-- Other -->
              <template v-else>
                {{ row?.[f.key] || 'N/A' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <SetupRecordViewButton entity-name="itemUnit" :record-id="row.id ?? row.Id" :title="title" />
                <el-tooltip content="Edit UoM" placement="top">
                  <el-button 
                    v-can:edit="'unitOfMeasurementToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete UoM" placement="top">
                  <el-button 
                    v-can:delete="'unitOfMeasurementToolStripMenuItem'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredUoms.length === 0">
            <td :colspan="uomFields.length + 2" class="td text-center text-gray-500 py-6">
              No UoM found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div
        v-for="(row, index) in filteredUoms"
        :key="'card-' + (row.id ?? index)"
        class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3"
      >
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">
            #{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
          </span>
          <span
            :class="isActiveStatus(row?.status)
              ? 'px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700'
              : 'px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700'"
          >
            {{ isActiveStatus(row?.status) ? 'Active' : 'Inactive' }}
          </span>
        </div>

        <div class="flex flex-col">
          <h3 class="font-bold text-gray-800 text-lg uppercase italic tracking-tight leading-tight">
            {{ row.name || 'N/A' }}
          </h3>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1 italic">
            {{ row.short_name || 'N/A' }} / {{ row.conversion_value || '1.00' }}
          </p>
          <p v-if="row.base_unit_name" class="text-xs text-gray-500 font-medium italic mt-1">
            Base Unit: {{ row.base_unit_name }}
          </p>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <SetupRecordViewButton entity-name="itemUnit" :record-id="row.id ?? row.Id" :title="title" />
          <el-button
            v-can:edit="'unitOfMeasurementToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
            @click="openModal(row)"
          >
            Edit
          </el-button>
          <el-button
            v-can:delete="'unitOfMeasurementToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
            @click="handleDelete(row.id)"
          >
            Delete
          </el-button>
        </div>
      </div>

      <div v-if="!store.loading && filteredUoms.length === 0" class="text-center text-gray-500 py-6">
        No UoM found.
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
      :title="isEdit ? 'Edit UoM' : 'Add UoM'"
      v-model="isModalOpen"
      width="760px"
      class="uom-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        class="uom-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="24">
              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Liter" />
              </el-form-item>

              <el-form-item label="Short Name" prop="short_name">
                <el-input v-model="form.short_name" placeholder="Ltr" />
              </el-form-item>

              <el-form-item label="Conversion Value" prop="conversion_value">
                <el-input v-model="form.conversion_value" placeholder="1.00" />
              </el-form-item>

              <el-form-item label="Base Unit" prop="base_unit_id">
                <el-select
                  v-model="form.base_unit_id"
                  class="w-full"
                  placeholder="--Select--"
                  filterable
                  clearable
                >
                  <el-option
                    v-for="u in (store.uoms ?? [])"
                    :key="u.id"
                    :label="u.name"
                    :value="u.id"
                  />
                </el-select>
              </el-form-item>

              <el-form-item label="Active" prop="active">
                <el-checkbox v-model="form.active"> Active ?</el-checkbox>
              </el-form-item>

              <el-form-item label="Is At Actual" prop="is_at_actual">
                <el-checkbox v-model="form.is_at_actual"> Is At Actual ?</el-checkbox>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update UoM' : 'Save UoM'" placement="top">
          <el-button class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 font-bold" type="primary" @click="saveUom" :loading="saving || store.submitting">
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
import { computed, ref, reactive, onBeforeUnmount, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit, Delete } from '@element-plus/icons-vue'
import { useItemUnitStore } from '@/stores/inventory/setup/itemUnitStore'
import { useCompanyStore } from '@/stores/user/setup/companyStore'
import { showApiError } from '@/utils/errorHandler'

const store = useItemUnitStore()
const companyStore = useCompanyStore()
const title = 'UoM'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
let liveSearchTimer = null
let suppressNextFilterFetch = false

const form = reactive({
  id: null,
  name: '',
  short_name: '',
  conversion_value: '1.00',
  base_unit_id: null,
  active: true,
  is_at_actual: false,
})

function activeToStatus(active) {
  return active ? '1' : '0'
}
function statusToActive(status) {
  return isActiveStatus(status)
}

const rules = {
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  short_name: [{ required: true, message: 'Short Name is required', trigger: 'blur' }],
}

const uomFields = [
  { key: 'name', label: 'Name' },
  { key: 'short_name', label: 'Short Name' },
  { key: 'conversion_value', label: 'Conv. Value' },
  { key: 'base_unit_name', label: 'Base Unit' },
  { key: 'is_at_actual', label: 'At Actual' },
  { key: 'status', label: 'Status' },
]

const filteredUoms = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()
  let rows = [...(store.uoms || [])]

  if (search) {
    rows = rows.filter((row) => [
      row?.name,
      row?.short_name,
      row?.conversion_value,
      row?.base_unit_name,
      row?.is_at_actual ? 'yes' : 'no',
      isActiveStatus(row?.status) ? 'active' : 'inactive',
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

function isActiveStatus(status) {
  return String(status ?? '1') === '1' || status === true || String(status).toLowerCase() === 'true'
}

function getSortableValue(row, key) {
  if (key === 'status') return isActiveStatus(row?.status) ? 'active' : 'inactive'
  if (key === 'is_at_actual') return row?.is_at_actual ? 'yes' : 'no'
  return row?.[key]
}

function resetForm() {
  form.id = null
  form.name = ''
  form.short_name = ''
  form.conversion_value = '1.00'
  form.base_unit_id = null
  form.active = true
  form.is_at_actual = false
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
      const details = await store.fetchItemUnit(item.id)
      form.id = details.id ?? item.id ?? null
      form.name = details.name ?? ''
      form.short_name = details.short_name ?? ''
      form.conversion_value = String(details.conversion_value ?? '1.00')
      form.base_unit_id = details.base_unit_id ?? null
      form.is_at_actual = Boolean(details.is_at_actual ?? false)
      form.active = statusToActive(details.status)
    } catch (error) {
      showApiError(error, 'Failed to load UoM')
      return
    }
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchItemUnits(page)
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  onPageChange(1)
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await store.fetchItemUnits(1)
}

async function saveUom() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      name: form.name,
      short_name: form.short_name,
      conversion_value: form.conversion_value,
      base_unit_id: form.base_unit_id,
      is_at_actual: form.is_at_actual ? 1 : 0,
      status: activeToStatus(form.active),
    }

    if (isEdit.value) {
      await store.updateItemUom(payload)
      ElMessage.success('UoM updated successfully!')
    } else {
      await store.addItemUom(payload)
      ElMessage.success('UoM added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchItemUnits(store.pagination?.current_page ?? 1)
  } catch (e) {
    showApiError(e, 'Failed to save UoM')
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this UoM?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteItemUom(id)
    ElMessage.success('UoM deleted successfully!')
    store.fetchItemUnits(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      showApiError(error, 'Delete failed')
    }
  }
}

onMounted(async () => {
  companyStore.pagination.per_page = 1000
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const defaultCompanyId = Number(localStorage.getItem('companyId')) 
    || Number(localStorage.getItem('selectedCompanyId')) 
    || Number(user.companyId || user.CompanyId || user.cmnCompanyId)
  
  if (defaultCompanyId && defaultCompanyId > 0 && !store.filters.CompanyId) {
    store.filters.CompanyId = defaultCompanyId
  }

  await Promise.all([
    companyStore.fetchCompanies(1),
    store.fetchItemUnits(1),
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
      store.fetchItemUnits(1)
    }, 350)
  },
  { deep: true },
)
</script>

<style scoped>
.uom-table-shell {
  width: 100%;
  max-height: calc(100vh - 11em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.uom-list-table {
  width: 100%;
  min-width: 900px;
  font-size: 12px;
  line-height: 1.4;
}

.uom-list-table .th,
.uom-list-table .td,
.uom-list-table .uom-table-chip,
.uom-list-table :deep(.el-button),
.uom-list-table :deep(.el-icon) {
  font-size: 12px;
  line-height: 1.4;
}

.uom-filter-form :deep(.el-form-item) {
  margin-right: 8px;
}

.uom-filter-form :deep(.el-form-item__label) {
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

.uom-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.uom-table-row:hover .td {
  background-color: #eff6ff;
}

.uom-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.uom-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.uom-form :deep(.el-form-item__label) {
  font-weight: 600;
}

@media (max-width: 768px) {
  .mob > .flex.justify-between {
    align-items: flex-start;
    gap: 10px;
    flex-wrap: wrap;
  }

  .mob > .flex.justify-between h2 {
    width: 100%;
    font-size: 18px;
    line-height: 1.3;
  }

  .mob > .flex.justify-between > .flex {
    width: 100%;
    justify-content: flex-end;
    flex-wrap: wrap;
  }

  .uom-filter-form {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .uom-filter-form :deep(.el-form-item) {
    width: 100%;
    margin-right: 0;
    margin-bottom: 4px;
  }

  .uom-filter-form :deep(.el-form-item__label) {
    width: 100%;
    justify-content: flex-start;
    padding-right: 0;
    margin-bottom: 4px;
    line-height: 18px;
  }

  .uom-filter-form :deep(.el-form-item__content) {
    width: 100%;
  }

  .uom-filter-form :deep(.el-input),
  .uom-filter-form :deep(.el-select) {
    width: 100% !important;
  }

  .mob :deep(.el-pagination) {
    width: 100%;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 6px;
  }

  .uom-dialog :deep(.el-dialog) {
    width: 96vw !important;
    max-width: 96vw;
    margin: 2vh auto !important;
    max-height: 96vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .uom-dialog :deep(.el-dialog__header) {
    padding: 14px 14px 8px;
  }

  .uom-dialog :deep(.el-dialog__body) {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 8px 14px 12px;
  }

  .uom-dialog :deep(.el-dialog__footer) {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    padding: 10px 14px 14px;
  }

  .uom-dialog :deep(.el-dialog__footer .el-button) {
    margin-left: 0;
  }

  .form-card {
    padding: 12px;
  }

  .uom-form :deep(.el-form-item) {
    display: block;
    margin-bottom: 12px;
  }

  .uom-form :deep(.el-form-item__label) {
    width: 100% !important;
    justify-content: flex-start;
    text-align: left;
    line-height: 20px;
    margin-bottom: 4px;
  }

  .uom-form :deep(.el-form-item__content) {
    margin-left: 0 !important;
    width: 100%;
  }

  .uom-form :deep(.el-input),
  .uom-form :deep(.el-textarea),
  .uom-form :deep(.el-select) {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .mob > .flex.justify-between > .flex :deep(.el-button) {
    flex: 1 1 120px;
    min-width: 0;
  }

  .mob :deep(.el-pagination) {
    justify-content: center;
  }

  .mob :deep(.el-pagination .el-pagination__total),
  .mob :deep(.el-pagination .el-pagination__sizes) {
    width: 100%;
    justify-content: center;
    text-align: center;
  }

  .uom-dialog :deep(.el-dialog) {
    width: 98vw !important;
    max-width: 98vw;
    margin: 1vh auto !important;
    max-height: 98vh;
  }

  .uom-dialog :deep(.el-dialog__header) {
    padding: 12px 12px 6px;
  }

  .uom-dialog :deep(.el-dialog__body) {
    padding: 8px 10px 10px;
  }

  .uom-dialog :deep(.el-dialog__footer) {
    padding: 10px;
  }

  .uom-dialog :deep(.el-dialog__footer .el-button) {
    flex: 1 1 120px;
    min-width: 0;
  }

  .form-card {
    padding: 10px;
    border-radius: 8px;
  }
}
</style>
