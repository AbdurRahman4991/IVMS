<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Cost Centers</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="cost-center-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input v-model="store.filters.SearchTerm" placeholder="Code / Cost center name" clearable class="!w-60" />
          </el-form-item>
          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-44" @change="applyFilters">
              <el-option label="Code" value="code" />
              <el-option label="Name" value="name" />
            </el-select>
          </el-form-item>
          <el-form-item label="Order" class="!mb-0">
            <el-select v-model="store.filters.SortDirection" placeholder="Order" clearable class="!w-28" @change="applyFilters">
              <el-option label="Asc" value="asc" />
              <el-option label="Desc" value="desc" />
            </el-select>
          </el-form-item>
          <el-form-item class="!mb-0">
            <el-button class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-3" @click="resetFilters">
              Reset
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- Actions Wrapper -->
      <div class="inventory-setup-header-actions flex flex-wrap items-center gap-2">
        <SetupPdfDownloadButton entity-name="costCenter" :title="title" />
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold px-3" size="small" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button 
            v-can:add="'costCenterToolStripMenuItem'" 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold px-3" 
            size="small"
            @click="openModal()"
          >
            + Add New
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table Section (Desktop) -->
    <div v-loading="store.loading" class="cost-center-table-shell hidden md:block mt-2 bg-white text-gray-700">
      <table class="cost-center-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10 uppercase font-black">
          <tr>
            <th class="th w-[80px] text-center border-gray-100">SL</th>
            <th v-for="f in fields" :key="f.key" class="th border-gray-100">
              {{ f.label }}
            </th>
            <th class="th w-[130px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredCostCenters" :key="row.id ?? index" class="cost-center-table-row transition-colors">
            <td class="td text-center font-semibold text-gray-600 bg-gray-50/10">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="f in fields" :key="f.key" class="td">
              <template v-if="f.key === 'code'">
                  <span class="text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                    {{ row?.[f.key] || 'N/A' }}
                  </span>
              </template>
              <template v-else>
                <div class="cost-center-cell-text" :title="row?.[f.key]">
                  {{ row?.[f.key] ?? 'N/A' }}
                </div>
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <SetupRecordViewButton entity-name="costCenter" :record-id="row.id ?? row.Id" :title="title" />
                <el-tooltip content="Edit Cost Center" placement="top">
                  <el-button 
                    v-can:edit="'costCenterToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="openModal(row, 'edit')"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Cost Center" placement="top">
                  <el-button 
                    v-can:delete="'costCenterToolStripMenuItem'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="confirmDelete(row.id)"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredCostCenters.length === 0">
            <td :colspan="fields.length + 2" class="td text-center text-gray-500 py-6">
              No cost centers found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in filteredCostCenters" :key="'card-'+(row.id ?? index)"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</span>
          <span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
            Active
          </span>
        </div>
        
        <div class="flex flex-col">
            <h3 class="font-bold text-gray-800 text-lg uppercase italic tracking-tight leading-tight">{{ row.name }}</h3>
            <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1 italic">{{ row.code }}</p>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <SetupRecordViewButton entity-name="costCenter" :record-id="row.id ?? row.Id" :title="title" />
            <el-button 
                v-can:edit="'costCenterToolStripMenuItem'"
                size="small"
                class="border-none font-bold shadow-sm"
                style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
                @click="openModal(row, 'edit')"
            >
                Edit
            </el-button>
            <el-button 
                v-can:delete="'costCenterToolStripMenuItem'"
                size="small"
                class="border-none font-bold shadow-sm"
                style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
                @click="confirmDelete(row.id)"
            >
                Delete
            </el-button>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="costCenterPaginationTotal > 0" class="mt-4 flex justify-end">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        :current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        @size-change="onPageSizeChange"
        :total="costCenterPaginationTotal"
        @current-change="onPageChange"
      />
    </div>

    <!-- Mobile FAB -->
    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can:add="'costCenterToolStripMenuItem'">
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
      :title="isEdit ? 'Edit Cost Center' : 'Add Cost Center'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '600px' }"
      class="cost-center-dialog"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        label-position="top"
        class="cost-center-form"
        :disabled="isViewOnly"
      >
        <div class="form-card">
           <el-row :gutter="16">
              <el-col :span="24">
                <el-form-item label="Cost Center Name" prop="name">
                  <el-input v-model="form.name" placeholder="Enter name" />
                </el-form-item>
              </el-col>
              <p v-if="store.errors?.name || store.errors?.Name || store.errors?.costCenterName || store.errors?.CostCenterName" class="text-xs text-red-500 mt-1 mb-3">
                {{ firstError(store.errors.name || store.errors.Name || store.errors.costCenterName || store.errors.CostCenterName) }}
              </p>
              <el-col :span="24">
                <el-form-item label="Reference Code" prop="code">
                  <el-input v-model="form.code" placeholder="Enter cost code" class="font-mono" />
                </el-form-item>
              </el-col>
              <p v-if="store.errors?.code || store.errors?.Code || store.errors?.costCode || store.errors?.CostCode" class="text-xs text-red-500 mt-1 mb-3">
                {{ firstError(store.errors.code || store.errors.Code || store.errors.costCode || store.errors.CostCode) }}
              </p>
           </el-row>
        </div>
      </el-form>

      <template #footer v-if="!isViewOnly">
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Cost Center' : 'Save Cost Center'" placement="top">
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveCostCenter" :loading="store.submitting">
            {{ isEdit ? 'Update' : 'Save' }}
          </el-button>
        </el-tooltip>
      </template>
      <template #footer v-else>
          <el-button class="!bg-gray-800 !text-white border-none hover:opacity-90 font-bold px-8" @click="isModalOpen = false">Close</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import SetupPdfDownloadButton from '@/components/inventory/setup/SetupPdfDownloadButton.vue'
import SetupRecordViewButton from '@/components/inventory/setup/SetupRecordViewButton.vue'
import { ref, reactive, onMounted, onBeforeUnmount, watch, computed } from 'vue'
import { useCostCenterStore } from '@/stores/inventory/setup/costCenterStore'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { showApiError } from '@/utils/errorHandler'

const store = useCostCenterStore()
const title = 'Cost Center'

const isModalOpen = ref(false)
const isEdit = ref(false)
const isViewOnly = ref(false)
const formRef = ref()
let liveSearchTimer = null
let suppressNextFilterFetch = false

const rules = {
  name: [{ required: true, message: 'Cost Center Name is required', trigger: 'blur' }],
  code: [{ required: true, message: 'Reference Code is required', trigger: 'blur' }],
}

const filteredCostCenters = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()
  let rows = [...(store.costCenters || [])]

  if (search) {
    rows = rows.filter((row) => [
      getCostCenterCode(row),
      getCostCenterName(row),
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

const costCenterPaginationTotal = computed(() => {
  return String(store.filters.SearchTerm || '').trim()
    ? filteredCostCenters.value.length
    : Number(store.pagination?.total || 0) || filteredCostCenters.value.length || 0
})

const form = reactive({
  id: null,
  name: '',
  code: '',
})

// const rules = {
//   name: [{ required: true, message: 'Cost Center Name is required', trigger: 'blur' }],
//   code: [{ required: true, message: 'Cost Center Code is required', trigger: 'blur' }],
// }

const fields = [
  { key: 'code', label: 'Code' },
  { key: 'name', label: 'Cost Center Name' },
]

function firstError(error) {
  return Array.isArray(error) ? error[0] : error
}

function getCostCenterCode(row) {
  return row?.code ?? row?.Code ?? row?.costCode ?? row?.CostCode ?? row?.custom_code ?? ''
}

function getCostCenterName(row) {
  return row?.name ?? row?.Name ?? row?.costCenterName ?? row?.CostCenterName ?? ''
}

function getSortableValue(row, key) {
  if (key === 'code') return getCostCenterCode(row)
  if (key === 'name') return getCostCenterName(row)
  return row?.[key]
}

function resetForm() {
  form.id = null
  form.name = ''
  form.code = ''
  isViewOnly.value = false
  store.clearErrors()
  formRef.value?.clearValidate?.()
}

async function openModal(item = null, mode = 'create') {
  resetForm()
  if (item) {
    isEdit.value = mode === 'edit'
    isViewOnly.value = mode === 'view'
    const detail = item.id ? await store.fetchCostCenterById(item.id).catch(() => item) : item
    form.id = detail.id ?? item.id ?? item.Id ?? null
    form.name = getCostCenterName(detail)
    form.code = getCostCenterCode(detail)
  } else {
    isEdit.value = false
    isViewOnly.value = false
  }
  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchCostCenters(page)
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  onPageChange(1)
}

async function applyFilters() {
  await store.fetchCostCenters(1)
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await store.fetchCostCenters(1)
}

function confirmDelete(id) {
    ElMessageBox.confirm(
        'Are you sure you want to delete this Cost Center?',
        'Warning',
        {
            confirmButtonText: 'OK',
            cancelButtonText: 'Cancel',
            type: 'warning',
        }
    ).then(async () => {
        await store.deleteCostCenter(id)
    }).catch(() => {})
}

async function saveCostCenter() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  try {
    const payload = {
      id: form.id,
      anfCostCenterId: form.id,
      AnfCostCenterId: form.id,
      costCenterId: form.id,
      CostCenterId: form.id,
      code: form.code,
      Code: form.code,
      costCode: form.code,
      CostCode: form.code,
      custom_code: form.code,
      name: form.name,
      Name: form.name,
      costCenterName: form.name,
      CostCenterName: form.name,
      status: true,
      Status: true,
    }

    if (isEdit.value) {
      await store.updateCostCenter(form.id, payload)
      ElMessage.success('Cost Center updated successfully!')
    } else {
      await store.addCostCenter(payload)
      ElMessage.success('Cost Center added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchCostCenters(store.pagination?.current_page ?? 1)
  } catch (e) {
    showApiError(e, store.error || 'Failed to save cost center')
  }
}

onMounted(() => {
  store.fetchCostCenters(1)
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
      applyFilters()
    }, 350)
  },
  { deep: true }
)
</script>

<style scoped>
.th {
    border: 1px solid #e2e8f0;
    padding: 0.55rem 0.7rem;
    white-space: normal;
    background-color: var(--table-header-bg);
    color: var(--table-header-color);
    text-transform: uppercase;
    font-weight: 800;
    font-size: 12px;
    line-height: 1.25;
    letter-spacing: 0;
    word-break: break-word;
}

.td {
    border: 1px solid #f1f5f9;
    padding: 0.55rem 0.7rem;
    white-space: normal;
    background-color: var(--table-body-bg);
    color: var(--table-body-color);
    font-size: 12px;
    line-height: 1.35;
    word-break: break-word;
}

.cost-center-table-shell {
  width: 100%;
  max-height: calc(100vh - 11em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.cost-center-list-table {
  table-layout: fixed;
  width: 100%;
}

.cost-center-list-table .th,
.cost-center-list-table .td,
.cost-center-list-table :deep(.el-button),
.cost-center-list-table :deep(.el-icon) {
  font-size: 12px;
}

.cost-center-cell-text {
  max-width: 100%;
  white-space: normal;
  overflow-wrap: anywhere;
}

.cost-center-filter-form :deep(.el-form-item) {
  margin-right: 8px;
  margin-bottom: 0 !important;
}

.cost-center-filter-form :deep(.el-form-item__label) {
  padding-right: 4px;
  font-size: 12px;
  font-weight: 600;
}

.cost-center-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.cost-center-table-row:hover .td {
  background-color: #eff6ff;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.cost-center-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.cost-center-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.cost-center-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>
