<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Item Group Lists</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="item-group-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input
              v-model="store.filters.SearchTerm"
              placeholder="Code / Name / Remarks"
              clearable
              class="!w-56"
            />
          </el-form-item>

          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-44">
              <el-option label="Code" value="code" />
              <el-option label="Name" value="name" />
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
        <SetupPdfDownloadButton entity-name="itemGroup" :title="title" />
        <el-tooltip content="Go Back" placement="top">
          <el-button
            class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold px-3"
            size="small"
            @click="$router.back()"
          >
            Back
          </el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button
            v-can:add="'itemMasterToolStripMenuItem'"
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold px-3 hidden md:inline-flex"
            size="small"
            @click="openModal()"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <div
      v-loading="store.loading"
      class="item-group-table-shell hidden md:block mt-2"
    >
      <table class="item-group-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[80px] text-center border-gray-100">SL</th>
            <th v-for="field in groupFields" :key="field.key" class="th border-gray-100">
              {{ field.label }}
            </th>
            <th class="th w-[130px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(row, index) in filteredGroups"
            :key="row.id ?? index"
            class="item-group-table-row"
          >
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="field in groupFields" :key="field.key" class="td">
              <template v-if="field.key === 'status'">
                <span
                  class="item-group-table-chip px-3 py-1 rounded-full font-semibold"
                  :class="isActiveStatus(row?.status) ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                >
                  {{ isActiveStatus(row?.status) ? 'Active' : 'Inactive' }}
                </span>
              </template>
              <template v-else-if="field.key === 'name'">
                <span class="font-semibold text-slate-800">{{ row?.[field.key] || 'N/A' }}</span>
              </template>
              <template v-else>
                {{ row?.[field.key] || 'N/A' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <SetupRecordViewButton entity-name="itemGroup" :record-id="row.id ?? row.Id" :title="title" />
                <el-tooltip content="Edit Group" placement="top">
                  <el-button
                    v-can:edit="'itemMasterToolStripMenuItem'"
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Group" placement="top">
                  <el-button
                    v-can:delete="'itemMasterToolStripMenuItem'"
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredGroups.length === 0">
            <td :colspan="groupFields.length + 2" class="td text-center text-gray-500 py-6">
              No item groups found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div
        v-for="(row, index) in filteredGroups"
        :key="'card-' + (row.id ?? index)"
        class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3"
      >
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">
            #{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
          </span>
          <span
            :class="isActiveStatus(row?.status)
              ? 'px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-green-100 text-green-700'
              : 'px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-red-100 text-red-700'"
          >
            {{ isActiveStatus(row?.status) ? 'Active' : 'Inactive' }}
          </span>
        </div>

        <div class="flex flex-col">
          <p v-if="row.code" class="text-[10px] font-bold text-blue-500 uppercase tracking-widest">
            {{ row.code }}
          </p>
          <h3 class="font-bold text-gray-800 text-lg uppercase italic tracking-tight">
            {{ row.name || '-' }}
          </h3>
          <p v-if="row.remarks" class="text-xs text-gray-500 font-medium italic mb-1">
            {{ row.remarks }}
          </p>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <SetupRecordViewButton entity-name="itemGroup" :record-id="row.id ?? row.Id" :title="title" />
          <el-button
            v-can:edit="'itemMasterToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
            @click="openModal(row)"
          >
            Edit
          </el-button>
          <el-button
            v-can:delete="'itemMasterToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
            @click="handleDelete(row.id)"
          >
            Delete
          </el-button>
        </div>
      </div>

      <div v-if="!store.loading && filteredGroups.length === 0" class="text-center py-20 text-gray-400 italic">
        No records found.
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
      :title="isEdit ? 'Edit Item Group' : 'Add Item Group'"
      v-model="isModalOpen"
      width="760px"
      class="group-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        class="group-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="24">
              <el-form-item label="Code" prop="code">
                <el-input v-model="form.code" placeholder="Enter group code" />
              </el-form-item>
              <p v-if="store.errors?.code" class="text-xs text-red-500 mt-1 mb-3">
                {{ store.errors.code[0] || store.errors.code }}
              </p>

              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Enter group name" />
              </el-form-item>
              <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1 mb-3">
                {{ store.errors.name[0] || store.errors.name }}
              </p>

              <el-form-item label="Remarks" prop="remarks">
                <el-input
                  v-model="form.remarks"
                  type="textarea"
                  :rows="3"
                  resize="none"
                  placeholder="Enter remarks"
                />
              </el-form-item>

              <el-form-item label="Status" prop="active">
                <el-checkbox v-model="form.active">Active ?</el-checkbox>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button
            class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6"
            @click="isModalOpen = false"
          >
            Cancel
          </el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Group' : 'Save Group'" placement="top">
          <el-button
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm"
            @click="saveGroup"
            :loading="saving || store.submitting"
          >
            {{ isEdit ? 'Update' : 'Save' }}
          </el-button>
        </el-tooltip>
      </template>
    </el-dialog>

    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can:add="'itemMasterToolStripMenuItem'">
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
import { computed, reactive, ref, onBeforeUnmount, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Edit, Plus } from '@element-plus/icons-vue'
import { useItemGroupStore } from '@/stores/inventory/setup/itemGroupStore'
import { showApiError } from '@/utils/errorHandler'

const store = useItemGroupStore()
const title = 'Item Group'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
let liveSearchTimer = null
let suppressNextFilterFetch = false

const form = reactive({
  id: null,
  code: '',
  name: '',
  remarks: '',
  active: true,
})

const rules = {
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
}

const groupFields = [
  { key: 'code', label: 'Code' },
  { key: 'name', label: 'Name' },
  { key: 'remarks', label: 'Remarks' },
  { key: 'status', label: 'Status' },
]

const filteredGroups = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()
  let rows = [...(store.groups || [])]

  if (search) {
    rows = rows.filter((row) => [
      row?.code,
      row?.name,
      row?.remarks,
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
  return row?.[key]
}

function activeToStatus(active) {
  return active ? '1' : '0'
}

function statusToActive(status) {
  return isActiveStatus(status)
}

function resetForm() {
  Object.assign(form, {
    id: null,
    code: '',
    name: '',
    remarks: '',
    active: true,
  })
  store.clearErrors()
  formRef.value?.clearValidate?.()
}

function handleDialogClose() {
  resetForm()
  isEdit.value = false
}

async function openModal(item = null) {
  resetForm()

  if (item?.id) {
    isEdit.value = true
    try {
      const details = await store.getItemGroup(item.id)
      Object.assign(form, {
        id: details.id,
        code: details.code ?? '',
        name: details.name ?? '',
        remarks: details.remarks ?? '',
        active: statusToActive(details.status),
      })
    } catch {
      return
    }
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchItemGroups(page)
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  onPageChange(1)
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await store.fetchItemGroups(1)
}

async function saveGroup() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      name: form.name.trim(),
      status: activeToStatus(form.active),
    }

    if (form.code?.trim()) payload.code = form.code.trim()
    if (form.remarks?.trim()) payload.remarks = form.remarks.trim()

    if (isEdit.value) {
      await store.updateItemGroup(payload)
      ElMessage.success('Item Group updated successfully!')
    } else {
      await store.addItemGroup(payload)
      ElMessage.success('Item Group added successfully!')
    }

    isModalOpen.value = false

    const currentPage = store.pagination?.current_page ?? 1
    const targetPage = isEdit.value ? currentPage : 1
    await store.fetchItemGroups(targetPage)
    resetForm()
  } catch (error) {
    showApiError(error, 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

async function handleDelete(id) {
  try {
    await ElMessageBox.confirm('Are you sure to delete this item group?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })

    await store.deleteItemGroup(id)
    ElMessage.success('Item group deleted successfully!')

    const hasDataOnCurrentPage = store.groups.length > 0
    const currentPage = store.pagination?.current_page ?? 1
    const nextPage = hasDataOnCurrentPage ? currentPage : Math.max(currentPage - 1, 1)
    await store.fetchItemGroups(nextPage)
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      showApiError(error, 'Delete failed')
    }
  }
}

onMounted(async () => {
  try {
    await store.fetchItemGroups(1)
  } catch (error) {
    showApiError(error, 'Failed to load item groups')
  }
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
      store.fetchItemGroups(1)
    }, 350)
  },
  { deep: true },
)
</script>

<style scoped>
.item-group-table-shell {
  width: 100%;
  max-height: calc(100vh - 11em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.item-group-list-table {
  width: 100%;
  min-width: 900px;
  font-size: 12px;
  line-height: 1.4;
}

.item-group-list-table .th,
.item-group-list-table .td,
.item-group-list-table .item-group-table-chip,
.item-group-list-table :deep(.el-button),
.item-group-list-table :deep(.el-icon) {
  font-size: 12px;
  line-height: 1.4;
}

.item-group-filter-form :deep(.el-form-item) {
  margin-right: 8px;
}

.item-group-filter-form :deep(.el-form-item__label) {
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

.item-group-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.item-group-table-row:hover .td {
  background-color: #eff6ff;
}

.group-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.group-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.group-form :deep(.el-form-item__label) {
  font-weight: 600;
}

@media (max-width: 768px) {
  .group-dialog :deep(.el-dialog) {
    width: 96vw !important;
    max-width: 96vw;
    margin: 2vh auto !important;
    max-height: 96vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .group-dialog :deep(.el-dialog__header) {
    padding: 14px 14px 8px;
  }

  .group-dialog :deep(.el-dialog__body) {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 8px 14px 12px;
  }

  .group-dialog :deep(.el-dialog__footer) {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    padding: 10px 14px 14px;
  }

  .group-dialog :deep(.el-dialog__footer .el-button) {
    margin-left: 0;
  }

  .form-card {
    padding: 12px;
  }

  .group-form :deep(.el-form-item) {
    display: block;
    margin-bottom: 12px;
  }

  .group-form :deep(.el-form-item__label) {
    width: 100% !important;
    justify-content: flex-start;
    text-align: left;
    line-height: 20px;
    margin-bottom: 4px;
  }

  .group-form :deep(.el-form-item__content) {
    margin-left: 0 !important;
    width: 100%;
  }

  .group-form :deep(.el-input),
  .group-form :deep(.el-textarea),
  .group-form :deep(.el-select) {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .group-dialog :deep(.el-dialog) {
    width: 98vw !important;
    max-width: 98vw;
    margin: 1vh auto !important;
    max-height: 98vh;
  }

  .group-dialog :deep(.el-dialog__header) {
    padding: 12px 12px 6px;
  }

  .group-dialog :deep(.el-dialog__body) {
    padding: 8px 10px 10px;
  }

  .group-dialog :deep(.el-dialog__footer) {
    padding: 10px;
  }

  .group-dialog :deep(.el-dialog__footer .el-button) {
    flex: 1 1 120px;
    min-width: 0;
  }

  .form-card {
    padding: 10px;
    border-radius: 8px;
  }
}
</style>
