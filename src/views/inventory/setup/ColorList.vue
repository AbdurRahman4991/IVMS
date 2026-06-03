<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Color Lists</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="color-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input v-model="store.filters.SearchTerm" placeholder="Code / Color / Color Code" clearable class="!w-56" />
          </el-form-item>

          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-44">
              <el-option label="Custom Code" value="customCode" />
              <el-option label="Color" value="color" />
              <el-option label="Color Code" value="colorCode" />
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
              <el-button class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-3" @click="resetFilters">
                Reset
              </el-button>
            </el-tooltip>
          </el-form-item>
        </el-form>
      </div>

      <!-- Actions Wrapper -->
      <div class="inventory-setup-header-actions flex flex-wrap items-center gap-2">
        <SetupPdfDownloadButton entity-name="color" :title="title" />
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold px-3" size="small" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button
            v-can:add="'colorToolStripMenuItem'"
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
    <div v-loading="store.loading" class="color-table-shell hidden md:block mt-2">
      <table class="color-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[80px] text-center border-gray-100">SL</th>
            <th v-for="f in colorFields" :key="f.key" class="th border-gray-100">{{ f.label }}</th>
            <th class="th w-[130px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredColors" :key="row.id ?? index" class="color-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="f in colorFields" :key="f.key" class="td">
              <template v-if="f.key === 'status'">
                <span
                  class="color-table-chip px-3 py-1 rounded-full font-semibold"
                  :class="isActiveColor(row) ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                >
                  {{ isActiveColor(row) ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <template v-else-if="f.key === 'color'">
                <span class="font-semibold text-slate-800">{{ getColorName(row) }}</span>
              </template>

              <template v-else-if="f.key === 'colorCode'">
                <div class="flex items-center gap-2">
                  <span class="inline-block h-4 w-4 rounded border border-gray-200" :style="{ backgroundColor: getColorCode(row) }"></span>
                  <span>{{ getColorCode(row) }}</span>
                </div>
              </template>

              <template v-else-if="f.key === 'customCode'">
                {{ getCustomCode(row) }}
              </template>

              <template v-else>
                {{ row?.[f.key] ?? 'N/A' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <SetupRecordViewButton entity-name="color" :record-id="row.id ?? row.Id" :title="title" />
                <el-tooltip content="Edit Color" placement="top">
                  <el-button v-can:edit="'colorToolStripMenuItem'" size="small" :icon="Edit" class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" @click="openModal(row)" />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Color" placement="top">
                  <el-button v-can:delete="'colorToolStripMenuItem'" size="small" :icon="Delete" class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" @click="handleDelete(row.id)" />
                </el-tooltip> -->
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredColors.length === 0">
            <td :colspan="colorFields.length + 2" class="td text-center text-gray-500 py-6">No colors found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in filteredColors" :key="'card-'+(row.id ?? index)" class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</span>
          <span :class="isActiveColor(row) ? 'px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700' : 'px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700'">
            {{ isActiveColor(row) ? 'Active' : 'Inactive' }}
          </span>
        </div>

        <div class="flex flex-col">
          <div class="flex items-center gap-2">
            <span class="inline-block h-6 w-6 rounded border border-gray-200" :style="{ backgroundColor: getColorCode(row) }"></span>
            <h3 class="font-bold text-gray-800 text-lg uppercase italic tracking-tight leading-tight">{{ getColorName(row) }}</h3>
          </div>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1 italic">{{ getCustomCode(row) }} / {{ getColorCode(row) }}</p>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <SetupRecordViewButton entity-name="color" :record-id="row.id ?? row.Id" :title="title" />
          <el-button v-can:edit="'colorToolStripMenuItem'" size="small" class="border-none font-bold shadow-sm" style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;" @click="openModal(row)">Edit</el-button>
          <!-- <el-button v-can:delete="'colorToolStripMenuItem'" size="small" class="border-none font-bold shadow-sm" style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;" @click="handleDelete(row.id)">Delete</el-button> -->
        </div>
      </div>

      <div v-if="!store.loading && filteredColors.length === 0" class="text-center text-gray-500 py-6">No colors found.</div>
    </div>

    <!-- Pagination -->
    <div v-if="(store.pagination?.total ?? 0) > 0" class="mt-4 flex justify-end">
      <el-pagination background layout="total, sizes, prev, pager, next" :current-page="store.pagination.current_page" 
        :page-size="store.pagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        @size-change="onPageSizeChange" :total="store.pagination.total" @current-change="onPageChange" />
    </div>

    <!-- Mobile FAB -->
    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can:add="'colorToolStripMenuItem'">
      <button @click="openModal()" class="w-14 h-14 rounded-full shadow-2xl flex items-center justify-center text-white transition-transform active:scale-90 hover:scale-105" style="background-color: var(--add-btn-bg) !important;">
        <el-icon class="text-xl font-black text-[var(--add-btn-color)]"><Plus /></el-icon>
      </button>
    </div>

    <!-- MODAL -->
    <el-dialog :title="isEdit ? 'Edit Color' : 'Add Color'" v-model="isModalOpen" width="95%" :style="{ maxWidth: '760px' }" class="color-dialog" :close-on-click-modal="false" @close="handleDialogClose">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="140px" label-position="top" class="color-form">
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="12">
              <el-form-item label="Custom Code" prop="customCode">
                <el-input v-model="form.customCode" placeholder="Enter custom code" clearable />
              </el-form-item>
              <p v-if="store.errors?.customCode || store.errors?.custom_code" class="text-xs text-red-500 mt-1">{{ firstError(store.errors.customCode || store.errors.custom_code) }}</p>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Color Code" prop="colorCode">
                <el-input v-model="form.colorCode" placeholder="#FF0000 or red" clearable />
              </el-form-item>
              <p v-if="store.errors?.colorCode || store.errors?.color_code" class="text-xs text-red-500 mt-1">{{ firstError(store.errors.colorCode || store.errors.color_code) }}</p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Color Name" prop="color">
                <el-input v-model="form.color" placeholder="Enter color name" clearable />
              </el-form-item>
              <p v-if="store.errors?.color || store.errors?.name || store.errors?.ColorName || store.errors?.colorName" class="text-xs text-red-500 mt-1">
                {{ firstError(store.errors.color || store.errors.name || store.errors.ColorName || store.errors.colorName) }}
              </p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Status" prop="active">
                <div class="flex items-center gap-3">
                  <el-switch v-model="form.active" inline-prompt active-text="ON" inactive-text="OFF" style="--el-switch-on-color: var(--save-btn-bg); --el-switch-off-color: var(--danger-btn-bg)" />
                  <p class="font-semibold text-slate-800">{{ form.active ? 'Active Color' : 'Inactive Color' }}</p>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Color' : 'Save Color'" placement="top">
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveColor" :loading="saving || store.submitting">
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
import { Edit, Delete, Plus } from '@element-plus/icons-vue'
import { useColorStore } from '@/stores/inventory/setup/colorStore'
import { showApiError } from '@/utils/errorHandler'

const store = useColorStore()
const title = 'Color'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
let liveSearchTimer = null
let suppressNextFilterFetch = false

const form = reactive({
  id: null,
  customCode: '',
  color: '',
  colorCode: '',
  active: true,
})

const rules = {
  customCode: [{ required: true, message: 'Custom Code is required', trigger: 'blur' }],
  color: [{ required: true, validator: validateColorName, trigger: 'blur' }],
}

const colorFields = [
  { key: 'customCode', label: 'Custom Code' },
  { key: 'color', label: 'Color' },
  { key: 'colorCode', label: 'Color Code' },
  { key: 'status', label: 'Status' },
]

const filteredColors = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()
  let rows = [...(store.colors || [])]

  if (search) {
    rows = rows.filter((row) => [
      getCustomCode(row),
      getColorName(row),
      getColorCode(row),
      isActiveColor(row) ? 'active' : 'inactive',
    ].some((value) => String(value ?? '').toLowerCase().includes(search)))
  }

  if (sortColumn && sortDirection) {
    rows.sort((a, b) => {
      const result = String(getSortableValue(a, sortColumn) ?? '').localeCompare(String(getSortableValue(b, sortColumn) ?? ''), undefined, {
        numeric: true,
        sensitivity: 'base',
      })
      return sortDirection === 'desc' ? -result : result
    })
  }

  return rows
})

function getSortableValue(row, key) {
  if (key === 'customCode') return getCustomCode(row)
  if (key === 'color') return getColorName(row)
  if (key === 'colorCode') return getColorCode(row)
  if (key === 'status') return isActiveColor(row) ? 'active' : 'inactive'
  return row?.[key]
}

function firstError(error) {
  return Array.isArray(error) ? error[0] : error
}

async function validateColorName(_rule, value, callback) {
  const name = String(value ?? '').trim()
  if (!name) {
    callback(new Error('Color name is required'))
    return
  }

  try {
    const exists = await store.colorNameExists(name, isEdit.value ? form.id : null)
    if (exists) callback(new Error('Color name already exists'))
    else callback()
  } catch (error) {
    console.warn('Color name validation failed; allowing save to continue.', error)
    callback()
  }
}

function getCustomCode(row) {
  return row?.customCode || row?.custom_code || row?.code || 'N/A'
}

function getColorName(row) {
  return row?.color || row?.name || row?.colorName || 'N/A'
}

function getColorCode(row) {
  return row?.colorCode || row?.color_code || row?.hexCode || 'N/A'
}

function getStatusValue(row) {
  return row?.status ?? row?.Status ?? row?.isActive ?? row?.IsActive ?? row?.active ?? row?.Active
}

function isActiveStatus(status) {
  return String(status ?? true) === '1' || status === true || String(status).toLowerCase() === 'true'
}

function isActiveColor(row) {
  return isActiveStatus(getStatusValue(row))
}

function activeToStatus(active) {
  return active === true
}

function statusToActive(status) {
  return isActiveStatus(status)
}

function resetForm() {
  form.id = null
  form.customCode = ''
  form.color = ''
  form.colorCode = ''
  form.active = true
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
      const details = await store.fetchColor(item.id)
      form.id = details.id ?? item.id ?? null
      form.customCode = getCustomCode(details) === 'N/A' ? '' : getCustomCode(details)
      form.color = getColorName(details) === 'N/A' ? '' : getColorName(details)
      form.colorCode = getColorCode(details) === 'N/A' ? '' : getColorCode(details)
      form.active = statusToActive(getStatusValue(details))
    } catch (error) {
      showApiError(error, 'Failed to load color')
      return
    }
  } else {
    isEdit.value = false
  }
  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchColors(page)
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  onPageChange(1)
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await store.fetchColors(1)
}

async function saveColor() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      CustomCode: form.customCode,
      ColorName: form.color,
      ColorCode: form.colorCode,
      IsActive: activeToStatus(form.active),
    }

    if (isEdit.value) {
      await store.updateColor({ ...payload, id: form.id })
      ElMessage.success('Color updated successfully!')
    } else {
      await store.addColor(payload)
      ElMessage.success('Color added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchColors(store.pagination?.current_page ?? 1)
  } catch (e) {
    showApiError(e)
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this color?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteColor(id)
    ElMessage.success('Color deleted successfully!')
    store.fetchColors(store.pagination?.current_page ?? 1)
  } catch (e) {
    if (e !== 'cancel') ElMessage.error(e.message || 'Delete failed')
  }
}

onMounted(async () => {
  await store.fetchColors(1)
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
      store.fetchColors(1)
    }, 350)
  },
  { deep: true }
)
</script>

<style scoped>
.color-table-shell {
  width: 100%;
  max-height: calc(100vh - 11em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.color-list-table {
  width: 100%;
  min-width: 900px;
  font-size: 12px;
  line-height: 1.4;
}

.color-list-table .th,
.color-list-table .td,
.color-list-table .color-table-chip,
.color-list-table :deep(.el-button),
.color-list-table :deep(.el-icon) {
  font-size: 12px;
  line-height: 1.4;
}

.color-filter-form :deep(.el-form-item) {
  margin-right: 8px;
}

.color-filter-form :deep(.el-form-item__label) {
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

.color-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.color-table-row:hover .td {
  background-color: #eff6ff;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.color-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.color-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.color-form :deep(.el-form-item__label) {
  font-weight: 600;
}

@media (max-width: 768px) {
  .color-dialog :deep(.el-dialog) {
    width: 96vw !important;
    max-width: 96vw !important;
    margin: 2vh auto !important;
    max-height: 96vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .color-dialog :deep(.el-dialog__header) {
    padding: 14px 14px 8px;
  }

  .color-dialog :deep(.el-dialog__body) {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 8px 14px 12px;
  }

  .color-dialog :deep(.el-dialog__footer) {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    padding: 10px 14px 14px;
  }

  .color-dialog :deep(.el-dialog__footer .el-button) {
    margin-left: 0;
  }

  .form-card {
    padding: 12px;
  }

  .color-form :deep(.el-form-item) {
    display: block;
    margin-bottom: 12px;
  }

  .color-form :deep(.el-form-item__label) {
    width: 100% !important;
    justify-content: flex-start;
    text-align: left;
    line-height: 20px;
    margin-bottom: 4px;
  }

  .color-form :deep(.el-form-item__content) {
    margin-left: 0 !important;
    width: 100%;
  }

  .color-form :deep(.el-input),
  .color-form :deep(.el-textarea),
  .color-form :deep(.el-select) {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .color-dialog :deep(.el-dialog) {
    width: 98vw !important;
    max-width: 98vw !important;
    margin: 1vh auto !important;
    max-height: 98vh;
  }

  .color-dialog :deep(.el-dialog__header) {
    padding: 12px 12px 6px;
  }

  .color-dialog :deep(.el-dialog__body) {
    padding: 8px 10px 10px;
  }

  .color-dialog :deep(.el-dialog__footer) {
    padding: 10px;
  }

  .color-dialog :deep(.el-dialog__footer .el-button) {
    flex: 1 1 120px;
    min-width: 0;
  }

  .form-card {
    padding: 10px;
    border-radius: 8px;
  }
}
</style>
