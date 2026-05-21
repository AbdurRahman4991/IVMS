<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Rack Type Lists</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="rack-type-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input
              v-model="store.filters.SearchTerm"
              placeholder="Name / Short Name / Remarks"
              clearable
              class="!w-56"
            />
          </el-form-item>

          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-44">
              <el-option label="Rack Type" value="name" />
              <el-option label="Short Name" value="shortName" />
              <el-option label="Remarks" value="remarks" />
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
        <SetupPdfDownloadButton entity-name="rackType" :title="title" />
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button
            v-can:add="'rackTypeToolStripMenuItem'"
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex"
            @click="openModal()"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table Section (Desktop) -->
    <div v-loading="store.loading" class="rack-type-table-shell hidden md:block mt-2">
      <table class="rack-type-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[80px] text-center border-gray-100">SL</th>
            <th v-for="f in rackTypeFields" :key="f.key" class="th border-gray-100">
              {{ f.label }}
            </th>
            <th class="th w-[130px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredRackTypes" :key="row.id ?? index" class="rack-type-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="f in rackTypeFields" :key="f.key" class="td">
              <template v-if="f.key === 'status'">
                <span
                  class="rack-type-table-chip px-3 py-1 rounded-full font-semibold"
                  :class="isActiveStatus(row?.status) ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                >
                  {{ isActiveStatus(row?.status) ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <template v-else-if="f.key === 'name'">
                <span class="font-semibold text-slate-800">{{ getRackTypeName(row) }}</span>
              </template>

              <template v-else-if="f.key === 'shortName'">
                {{ getRackTypeShortName(row) }}
              </template>

              <template v-else-if="f.key === 'remarks'">
                {{ getRackTypeRemarks(row) }}
              </template>

              <template v-else>
                {{ row?.[f.key] ?? 'N/A' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <SetupRecordViewButton entity-name="rackType" :record-id="row.id ?? row.Id" :title="title" />
                <el-tooltip content="Edit Rack Type" placement="top">
                  <el-button
                    v-can:edit="'rackTypeToolStripMenuItem'"
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Rack Type" placement="top">
                  <el-button
                    v-can:delete="'rackTypeToolStripMenuItem'"
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredRackTypes.length === 0">
            <td :colspan="rackTypeFields.length + 2" class="td text-center text-gray-500 py-6">
              No rack types found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in filteredRackTypes" :key="'card-'+(row.id ?? index)"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</span>
          <span :class="isActiveStatus(row?.status) ? 'px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700' : 'px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700'">
            {{ isActiveStatus(row?.status) ? 'Active' : 'Inactive' }}
          </span>
        </div>

        <div class="flex flex-col">
          <h3 class="font-bold text-gray-800 text-lg uppercase italic tracking-tight leading-tight">{{ getRackTypeName(row) }}</h3>
          <p v-if="getRackTypeShortName(row) !== 'N/A'" class="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1 italic">{{ getRackTypeShortName(row) }}</p>
          <p v-if="getRackTypeRemarks(row) !== 'N/A'" class="text-xs text-gray-500 line-clamp-2 mt-1">{{ getRackTypeRemarks(row) }}</p>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <SetupRecordViewButton entity-name="rackType" :record-id="row.id ?? row.Id" :title="title" />
          <el-button
            v-can:edit="'rackTypeToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
            @click="openModal(row)"
          >
            Edit
          </el-button>
          <el-button
            v-can:delete="'rackTypeToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
            @click="handleDelete(row.id)"
          >
            Delete
          </el-button>
        </div>
      </div>

      <div v-if="!store.loading && filteredRackTypes.length === 0" class="text-center text-gray-500 py-6">
        No rack types found.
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
    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can:add="'rackTypeToolStripMenuItem'">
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

    <!-- MODAL -->
    <el-dialog
      :title="isEdit ? 'Edit Rack Type' : 'Add Rack Type'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '760px' }"
      class="rack-type-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        label-position="top"
        class="rack-type-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="12">
              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Enter rack type name" />
              </el-form-item>
              <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1">{{ store.errors.name[0] }}</p>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Short Name" prop="shortName">
                <el-input v-model="form.shortName" placeholder="Enter short name" />
              </el-form-item>
              <p v-if="store.errors?.shortName" class="text-xs text-red-500 mt-1">{{ store.errors.shortName[0] }}</p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Remarks" prop="remarks">
                <el-input
                  v-model="form.remarks"
                  type="textarea"
                  :rows="3"
                  resize="none"
                  placeholder="Enter remarks"
                />
              </el-form-item>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Status" prop="active">
                <el-checkbox v-model="form.active">Active ?</el-checkbox>
              </el-form-item>
              <p v-if="store.errors?.status" class="text-xs text-red-500 mt-1">{{ store.errors.status[0] }}</p>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Rack Type' : 'Save Rack Type'" placement="top">
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveRackType" :loading="saving">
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
import { Edit, Delete } from '@element-plus/icons-vue'
import { useRackTypeStore } from '@/stores/inventory/setup/rackTypeStore'
import { showApiError } from '@/utils/errorHandler'

const store = useRackTypeStore()
const title = 'Rack Type'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
let liveSearchTimer = null
let suppressNextFilterFetch = false

const form = reactive({
  id: null,
  name: '',
  shortName: '',
  remarks: '',
  active: true,
})

const rules = {
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
}

const rackTypeFields = [
  { key: 'name', label: 'Rack Type' },
  { key: 'shortName', label: 'Short Name' },
  { key: 'remarks', label: 'Remarks' },
  { key: 'status', label: 'Status' },
]

const filteredRackTypes = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()

  let rows = [...(store.rackTypes || [])]

  if (search) {
    rows = rows.filter((row) => {
      return [
        getRackTypeName(row),
        getRackTypeShortName(row),
        getRackTypeRemarks(row),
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

function getRackTypeName(row) {
  return row?.name || row?.rackTypeName || 'N/A'
}

function getSortableValue(row, key) {
  if (key === 'name') return getRackTypeName(row)
  if (key === 'shortName') return getRackTypeShortName(row)
  if (key === 'remarks') return getRackTypeRemarks(row)
  if (key === 'status') return isActiveStatus(row?.status) ? 'active' : 'inactive'
  return row?.[key]
}

function getRackTypeShortName(row) {
  return row?.shortName || row?.short_name || row?.code || 'N/A'
}

function getRackTypeRemarks(row) {
  return row?.remarks || row?.description || 'N/A'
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
  form.shortName = ''
  form.remarks = ''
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
    form.name = getRackTypeName(item) === 'N/A' ? '' : getRackTypeName(item)
    form.shortName = getRackTypeShortName(item) === 'N/A' ? '' : getRackTypeShortName(item)
    form.remarks = getRackTypeRemarks(item) === 'N/A' ? '' : getRackTypeRemarks(item)
    form.active = statusToActive(item.status)
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchRackTypes(page)
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  onPageChange(1)
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await store.fetchRackTypes(1)
}

async function saveRackType() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      name: form.name,
      shortName: form.shortName,
      remarks: form.remarks,
      status: activeToStatus(form.active),
    }

    if (isEdit.value) {
      await store.updateRackType({ ...payload, id: form.id })
      ElMessage.success('Rack Type updated successfully!')
    } else {
      await store.addRackType(payload)
      ElMessage.success('Rack Type added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchRackTypes(store.pagination?.current_page ?? 1)
  } catch (e) {
    showApiError(e)
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this rack type?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteRackType(id)
    ElMessage.success('Rack Type deleted successfully!')
    store.fetchRackTypes(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      showApiError(error, 'Delete failed')
    }
  }
}

onMounted(async () => {
  await store.fetchRackTypes(1)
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
      store.fetchRackTypes(1)
    }, 350)
  },
  { deep: true }
)
</script>

<style scoped>
.rack-type-table-shell {
  width: 100%;
  max-height: calc(100vh - 15em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.rack-type-list-table {
  width: 100%;
  min-width: 900px;
  font-size: 12px;
  line-height: 1.4;
}

.rack-type-list-table .th,
.rack-type-list-table .td,
.rack-type-list-table .rack-type-table-chip,
.rack-type-list-table :deep(.el-button),
.rack-type-list-table :deep(.el-icon) {
  font-size: 12px;
  line-height: 1.4;
}

.rack-type-filter-form :deep(.el-form-item) {
  margin-right: 8px;
}

.rack-type-filter-form :deep(.el-form-item__label) {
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

.rack-type-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.rack-type-table-row:hover .td {
  background-color: #eff6ff;
}

.rack-type-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.rack-type-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.rack-type-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>
