<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Warehouse Type Lists</h2>

      <div class="flex gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button
            v-can:add="'warehouseTypeToolStripMenuItem'"
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex"
            @click="openModal()"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <div class="bg-white px-3 py-2 border border-gray-200 rounded shadow-sm mt-4 mb-4">
      <el-form :inline="true" :model="store.filters" size="small" class="warehouse-type-filter-form">
        <el-form-item label="Search" class="!mb-1">
          <el-input
            v-model="store.filters.SearchTerm"
            placeholder="Name / Account Code / Description"
            clearable
            class="!w-56"
          />
        </el-form-item>

        <el-form-item label="Sort By" class="!mb-1">
          <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-44">
            <el-option label="Warehouse Type" value="name" />
            <el-option label="Account Code" value="accountCode" />
            <el-option label="Description" value="description" />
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

    <!-- Table (Desktop) -->
    <div v-loading="store.loading" class="warehouse-type-table-shell hidden md:block mt-2">
      <table class="warehouse-type-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[80px] text-center border-gray-100">SL</th>
            <th v-for="f in warehouseTypeFields" :key="f.key" class="th border-gray-100">
              {{ f.label }}
            </th>
            <th class="th w-[130px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredWarehouseTypes" :key="row.id ?? index" class="warehouse-type-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="f in warehouseTypeFields" :key="f.key" class="td">
              <template v-if="f.key === 'status'">
                <span
                  class="warehouse-type-table-chip px-3 py-1 rounded-full font-semibold"
                  :class="String(row?.status) === '1' || row?.status === true
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'"
                >
                  {{ String(row?.status) === '1' || row?.status === true ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <template v-else-if="f.key === 'name'">
                <span class="font-semibold text-slate-800">{{ row?.[f.key] || 'N/A' }}</span>
              </template>

              <template v-else-if="f.key === 'accountCode'">
                {{ getAccountCode(row) || 'N/A' }}
              </template>

              <template v-else>
                {{ row?.[f.key] ?? 'N/A' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <el-tooltip content="Edit Warehouse Type" placement="top">
                  <el-button
                    v-can:edit="'warehouseTypeToolStripMenuItem'"
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Warehouse Type" placement="top">
                  <el-button
                    v-can:delete="'warehouseTypeToolStripMenuItem'"
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredWarehouseTypes.length === 0">
            <td :colspan="warehouseTypeFields.length + 2" class="td text-center text-gray-500 py-6">
              No warehouse types found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in filteredWarehouseTypes" :key="'card-'+(row.id ?? index)"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</span>
          <span :class="String(row?.status) === '1' || row?.status === true ? 'px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700' : 'px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700'">
            {{ String(row?.status) === '1' || row?.status === true ? 'Active' : 'Inactive' }}
          </span>
        </div>

        <div class="flex flex-col">
          <h3 class="font-bold text-gray-800 text-lg uppercase italic tracking-tight leading-tight">{{ row?.name }}</h3>
          <p v-if="getAccountCode(row)" class="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1 italic">{{ getAccountCode(row) }}</p>
          <p v-if="row?.description" class="text-xs text-gray-500 line-clamp-2 mt-1">{{ row.description }}</p>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <el-button
            v-can:edit="'warehouseTypeToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
            @click="openModal(row)"
          >
            Edit
          </el-button>
          <el-button
            v-can:delete="'warehouseTypeToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
            @click="handleDelete(row.id)"
          >
            Delete
          </el-button>
        </div>
      </div>
      <div v-if="!store.loading && filteredWarehouseTypes.length === 0" class="text-center text-gray-500 py-6">
        No warehouse types found.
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
      :title="isEdit ? 'Edit Warehouse Type' : 'Add Warehouse Type'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '500px' }"
      class="warehouse-type-dialog !rounded-xl"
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
        class="warehouse-type-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="24">
              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Enter warehouse type name" />
              </el-form-item>
              <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1"> {{ getStoreError('name') }} </p>

              <el-form-item label="Account Code" prop="accountCode">
                <el-input-number
                  v-model="form.accountCode"
                  :min="0"
                  :precision="0"
                  :controls="false"
                  class="!w-full"
                  placeholder="Enter account code"
                />
              </el-form-item>
              <p v-if="store.errors?.accountCode" class="text-xs text-red-500 mt-1"> {{ getStoreError('accountCode') }} </p>

              <el-form-item label="Description" prop="description">
                <el-input
                  type="textarea"
                  v-model="form.description"
                  placeholder="Enter description"
                  :rows="3"
                  resize="none"
                />
              </el-form-item>

              <el-form-item label="Status" prop="status">
                <div class="w-full rounded-xl border border-blue-100 bg-white px-4 py-2 flex items-center justify-between shadow-sm">
                  <div>
                    <p class="font-bold text-slate-800 text-sm">{{ form.status ? 'Active' : 'Inactive' }}</p>
                    <p class="text-[10px] text-slate-500">Enable or disable this warehouse type.</p>
                  </div>
                  <el-switch v-model="form.status" inline-prompt active-text="ON" inactive-text="OFF" />
                </div>
              </el-form-item>
              <p v-if="store.errors?.status" class="text-xs text-red-500 mt-1"> {{ getStoreError('status') }} </p>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <div class="flex justify-end gap-2">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="isModalOpen = false">Cancel</el-button>
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveWarehouseType" :loading="saving || store.submitting">
            {{ isEdit ? 'Update' : 'Save' }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- Mobile FAB for Add Warehouse Type -->
    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can:add="'warehouseTypeToolStripMenuItem'">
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
import { Edit, Delete } from '@element-plus/icons-vue'
import { useWarehouseTypeStore } from '@/stores/inventory/setup/warehouseTypeStore'

const store = useWarehouseTypeStore()
const title = 'Warehouse Type'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
const rules = {
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  accountCode: [
    { required: true, message: 'Account Code is required', trigger: 'change' },
    {
      validator: (_rule, value, callback) => {
        const numericValue = Number(value)
        if (value === null || value === undefined || value === '') callback(new Error('Account Code is required'))
        else if (!Number.isFinite(numericValue)) callback(new Error('Account Code must be a number'))
        else callback()
      },
      trigger: 'change',
    },
  ],
  status: [{
    validator: (_rule, value, callback) => {
      if (typeof value !== 'boolean') callback(new Error('Status must be true or false'))
      else callback()
    },
    trigger: 'change',
  }],
}
let liveSearchTimer = null
let suppressNextFilterFetch = false

const form = reactive({
  id: null,
  name: '',
  accountCode: null,
  description: '',
  status: true,
})

function statusToActive(status) {
  return String(status ?? '1') === '1' || status === true
}

function getAccountCode(row = {}) {
  return row.accountCode ?? row.AccountCode ?? row.account_code ?? row.code ?? ''
}

function getStoreError(key) {
  const error = store.errors?.[key]
  return Array.isArray(error) ? error[0] : error
}

const warehouseTypeFields = [
  { key: 'name', label: 'Warehouse Type' },
  { key: 'accountCode', label: 'Account Code' },
  { key: 'description', label: 'Description' },
  { key: 'status', label: 'Status' },
]

const filteredWarehouseTypes = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()

  let rows = [...(store.warehouseTypes || [])]

  if (search) {
    rows = rows.filter((row) => {
      const statusText = String(row?.status) === '1' || row?.status === true ? 'active' : 'inactive'
      return [
        row?.name,
        getAccountCode(row),
        row?.description,
        statusText,
      ].some((value) => String(value ?? '').toLowerCase().includes(search))
    })
  }

  if (sortColumn && sortDirection) {
    rows.sort((a, b) => {
      const aValue = sortColumn === 'status'
        ? (statusToActive(a?.status) ? 'active' : 'inactive')
        : sortColumn === 'accountCode' ? getAccountCode(a) : a?.[sortColumn]
      const bValue = sortColumn === 'status'
        ? (statusToActive(b?.status) ? 'active' : 'inactive')
        : sortColumn === 'accountCode' ? getAccountCode(b) : b?.[sortColumn]
      const result = String(aValue ?? '').localeCompare(String(bValue ?? ''), undefined, {
        numeric: true,
        sensitivity: 'base',
      })

      return sortDirection === 'desc' ? -result : result
    })
  }

  return rows
})

function resetForm() {
  form.id = null
  form.name = ''
  form.accountCode = null
  form.description = ''
  form.status = true
  formRef.value?.clearValidate?.()
  store.clearErrors()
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
    form.accountCode = getAccountCode(item) === '' ? null : Number(getAccountCode(item))
    form.description = item.description ?? ''
    form.status = statusToActive(item.status)
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchWarehouseTypes(page)
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  onPageChange(1)
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await store.fetchWarehouseTypes(1)
}

async function saveWarehouseType() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      name: form.name,
      accountCode: Number(form.accountCode),
      description: form.description,
      status: !!form.status,
    }

    if (isEdit.value) {
      await store.updateWarehouseType(form.id, payload)
      ElMessage.success('Warehouse Type updated successfully!')
    } else {
      await store.createWarehouseType(payload)
      ElMessage.success('Warehouse Type added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchWarehouseTypes(store.pagination?.current_page ?? 1)
  } catch (e) {
    ElMessage.error(e?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this warehouse type?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteWarehouseType(id)
    ElMessage.success('Warehouse Type deleted successfully!')
    store.fetchWarehouseTypes(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}

onMounted(async () => {
  await store.fetchWarehouseTypes(1)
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
      store.fetchWarehouseTypes(1)
    }, 350)
  },
  { deep: true }
)
</script>

<style scoped>
.warehouse-type-table-shell {
  width: 100%;
  max-height: calc(100vh - 15em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.warehouse-type-list-table {
  width: 100%;
  min-width: 900px;
  font-size: 12px;
  line-height: 1.4;
}

.warehouse-type-list-table .th,
.warehouse-type-list-table .td,
.warehouse-type-list-table .warehouse-type-table-chip,
.warehouse-type-list-table :deep(.el-button),
.warehouse-type-list-table :deep(.el-icon) {
  font-size: 12px;
  line-height: 1.4;
}

.warehouse-type-filter-form :deep(.el-form-item) {
  margin-right: 8px;
}

.warehouse-type-filter-form :deep(.el-form-item__label) {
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

.warehouse-type-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.warehouse-type-table-row:hover .td {
  background-color: #eff6ff;
}

.warehouse-type-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.warehouse-type-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.warehouse-type-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>
