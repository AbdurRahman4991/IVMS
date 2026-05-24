<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Currency Lists</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="currency-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input
              v-model="store.filters.SearchTerm"
              placeholder="Name / Short Name / Symbol"
              clearable
              class="!w-56"
            />
          </el-form-item>

          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-44">
              <el-option label="Name" value="name" />
              <el-option label="Short Name" value="short_name" />
              <el-option label="Symbol" value="symbol" />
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
        <SetupPdfDownloadButton entity-name="currency" :title="title" />
        <el-tooltip content="Go Back to Previous Page" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold px-3" size="small" @click="$router.back()">
            <el-icon class="mr-1"><ArrowLeft /></el-icon> Back
          </el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button 
            v-can:add="'curToolStripMenuItem'" 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold px-3" 
            size="small"
            @click="openModal()"
          >
            <el-icon class="mr-1"><Plus /></el-icon> Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table (same design) -->
    <div v-loading="store.loading" class="currency-table-shell hidden md:block mt-2">
      <table class="currency-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[80px] text-center border-gray-100">SL</th>
            <th v-for="f in currencyFields" :key="f.key" class="th border-gray-100">
              {{ f.label }}
            </th>
            <th class="th w-[130px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredCurrencies" :key="row.id ?? index" class="currency-table-row">
            <td class="td text-center font-semibold">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="f in currencyFields" :key="f.key" class="td">
              <!-- Status -->
              <template v-if="f.key === 'status'">
                <span
                  class="currency-table-chip px-3 py-1 rounded-full font-semibold"
                  :class="isActiveStatus(row?.status) ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                >
                  {{ isActiveStatus(row?.status) ? 'Active' : 'Inactive' }}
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
                <SetupRecordViewButton entity-name="currency" :record-id="row.id ?? row.Id" :title="title" />
                <el-tooltip content="Edit Currency" placement="top">
                  <el-button
                    v-can:edit="'curToolStripMenuItem'"
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] font-bold border-none hover:opacity-90 transition-all shadow-sm"
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Currency" placement="top">
                  <el-button
                    v-can:delete="'curToolStripMenuItem'"
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] font-bold border-none hover:opacity-90 transition-all shadow-sm"
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredCurrencies.length === 0">
            <td :colspan="currencyFields.length + 2" class="td text-center text-gray-500 py-6">
              No currencies found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div
        v-for="(row, index) in filteredCurrencies"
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
            {{ row.short_name || 'N/A' }} / {{ row.symbol || 'N/A' }}
          </p>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <SetupRecordViewButton entity-name="currency" :record-id="row.id ?? row.Id" :title="title" />
          <el-button
            v-can:edit="'curToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
            @click="openModal(row)"
          >
            Edit
          </el-button>
          <el-button
            v-can:delete="'curToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
            @click="handleDelete(row.id)"
          >
            Delete
          </el-button>
        </div>
      </div>

      <div v-if="!store.loading && filteredCurrencies.length === 0" class="text-center text-gray-500 py-6">
        No currencies found.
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

    <!-- MODAL (same design, image-like fields) -->
    <el-dialog
      :title="isEdit ? 'Edit Currency' : 'Add Currency'"
      v-model="isModalOpen"
      width="760px"
      class="currency-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        class="currency-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="24">
              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Dollar" />
              </el-form-item>
              <p v-if="getStoreError('name') || getStoreError('Name')" class="text-xs text-red-500 mt-1">
                {{ getStoreError('name') || getStoreError('Name') }}
              </p>

              <el-form-item label="Short Name" prop="short_name">
                <el-input v-model="form.short_name" placeholder="USD" />
              </el-form-item>

              <el-form-item label="Symbol" prop="symbol">
                <el-input v-model="form.symbol" placeholder="$" />
              </el-form-item>

              <el-form-item label="Active" prop="status">
                <el-checkbox v-model="form.active"> </el-checkbox>
              </el-form-item>
              <p v-if="store.errors?.status" class="text-xs text-red-500 mt-1"> {{ store.errors.status[0] }} </p>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Discard Changes" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Currency' : 'Save Currency'" placement="top">
          <el-button class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 font-bold" @click="saveCurrency" :loading="saving || store.submitting">
            <el-icon class="mr-1"><Check /></el-icon>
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
import { Plus, Edit, ArrowLeft, Check, Delete } from '@element-plus/icons-vue'
import { useCurrencyStore } from '@/stores/inventory/setup/currencyStore'
import { showApiError } from '@/utils/errorHandler'

const store = useCurrencyStore()
const title = 'Currency'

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
  symbol: '',
  active: true, // UI checkbox -> status
})

function activeToStatus(active) {
  return active ? '1' : '0'
}
function statusToActive(status) {
  return isActiveStatus(status)
}

const rules = {
  name: [{ required: true, validator: validateCurrencyName, trigger: 'blur' }],
  short_name: [{ required: true, message: 'Short Name is required', trigger: 'blur' }],
  symbol: [{ required: true, message: 'Symbol is required', trigger: 'blur' }],
}

const currencyFields = [
  { key: 'name', label: 'Name' },
  { key: 'short_name', label: 'Short Name' },
  { key: 'symbol', label: 'Symbol' },
  { key: 'status', label: 'Status' },
]

const filteredCurrencies = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()
  let rows = [...(store.currencies || [])]

  if (search) {
    rows = rows.filter((row) => [
      row?.name,
      row?.short_name,
      row?.symbol,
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

function getStoreError(key) {
  const error = store.errors?.[key]
  return Array.isArray(error) ? error[0] : error
}

async function validateCurrencyName(_rule, value, callback) {
  const name = String(value ?? '').trim()
  if (!name) {
    callback(new Error('Name is required'))
    return
  }

  try {
    const exists = await store.currencyNameExists(name, isEdit.value ? form.id : null)
    if (exists) callback(new Error('Currency name already exists'))
    else callback()
  } catch (error) {
    console.warn('Currency name validation failed; allowing save to continue.', error)
    callback()
  }
}

function resetForm() {
  form.id = null
  form.name = ''
  form.short_name = ''
  form.symbol = ''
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
      const details = await store.fetchCurrency(item.id)
      form.id = details.id ?? item.id ?? null
      form.name = details.name ?? ''
      form.short_name = details.short_name ?? ''
      form.symbol = details.symbol ?? ''
      form.active = statusToActive(details.status)
    } catch (error) {
      showApiError(error, 'Failed to load currency')
      return
    }
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchCurrencies(page)
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  onPageChange(1)
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await store.fetchCurrencies(1)
}

async function saveCurrency() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      Name: form.name,
      ShortName: form.short_name,
      Symbol: form.symbol,
      Status: Boolean(form.active),
    }

    if (isEdit.value) {
      await store.updateCurrency(payload)
      ElMessage.success('Currency updated successfully!')
    } else {
      await store.addCurrency(payload)
      ElMessage.success('Currency added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchCurrencies(store.pagination?.current_page ?? 1)
  } catch (e) {
    showApiError(e)
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this currency?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteCurrency(id)
    ElMessage.success('Currency deleted successfully!')
    store.fetchCurrencies(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      showApiError(error, 'Delete failed')
    }
  }
}

onMounted(async () => {
  await store.fetchCurrencies(1)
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
      store.fetchCurrencies(1)
    }, 350)
  },
  { deep: true },
)
</script>

<style scoped>
.currency-table-shell {
  width: 100%;
  max-height: calc(100vh - 11em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.currency-list-table {
  width: 100%;
  min-width: 900px;
  font-size: 12px;
  line-height: 1.4;
}

.currency-list-table .th,
.currency-list-table .td,
.currency-list-table .currency-table-chip,
.currency-list-table :deep(.el-button),
.currency-list-table :deep(.el-icon) {
  font-size: 12px;
  line-height: 1.4;
}

.currency-filter-form :deep(.el-form-item) {
  margin-right: 8px;
}

.currency-filter-form :deep(.el-form-item__label) {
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

.currency-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.currency-table-row:hover .td {
  background-color: #eff6ff;
}

.currency-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.currency-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.currency-form :deep(.el-form-item__label) {
  font-weight: 600;
}

@media (max-width: 768px) {
  .currency-dialog :deep(.el-dialog) {
    width: 96vw !important;
    max-width: 96vw;
    margin: 2vh auto !important;
    max-height: 96vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .currency-dialog :deep(.el-dialog__header) {
    padding: 14px 14px 8px;
  }

  .currency-dialog :deep(.el-dialog__body) {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 8px 14px 12px;
  }

  .currency-dialog :deep(.el-dialog__footer) {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    padding: 10px 14px 14px;
  }

  .currency-dialog :deep(.el-dialog__footer .el-button) {
    margin-left: 0;
  }

  .form-card {
    padding: 12px;
  }

  .currency-form :deep(.el-form-item) {
    display: block;
    margin-bottom: 12px;
  }

  .currency-form :deep(.el-form-item__label) {
    width: 100% !important;
    justify-content: flex-start;
    text-align: left;
    line-height: 20px;
    margin-bottom: 4px;
  }

  .currency-form :deep(.el-form-item__content) {
    margin-left: 0 !important;
    width: 100%;
  }

  .currency-form :deep(.el-input),
  .currency-form :deep(.el-textarea),
  .currency-form :deep(.el-select) {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .currency-dialog :deep(.el-dialog) {
    width: 98vw !important;
    max-width: 98vw;
    margin: 1vh auto !important;
    max-height: 98vh;
  }

  .currency-dialog :deep(.el-dialog__header) {
    padding: 12px 12px 6px;
  }

  .currency-dialog :deep(.el-dialog__body) {
    padding: 8px 10px 10px;
  }

  .currency-dialog :deep(.el-dialog__footer) {
    padding: 10px;
  }

  .currency-dialog :deep(.el-dialog__footer .el-button) {
    flex: 1 1 120px;
    min-width: 0;
  }

  .form-card {
    padding: 10px;
    border-radius: 8px;
  }
}
</style>
