<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Supplier Lists</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="supplier-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input v-model="store.filters.SearchTerm" placeholder="Code / Name / Phone / Email" clearable class="!w-60" />
          </el-form-item>
          <el-form-item label="Type" class="!mb-0">
            <el-select
              v-model="store.filters.Type"
              placeholder="All types"
              clearable
              filterable
              class="!w-44"
              @change="applyFilters"
            >
              <el-option
                v-for="type in supplierTypeOptions"
                :key="type.id"
                :label="type.name"
                :value="type.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-44" @change="applyFilters">
              <el-option label="Code" value="code" />
              <el-option label="Name" value="name" />
              <el-option label="Type" value="type" />
              <el-option label="Country" value="country" />
              <el-option label="Status" value="status" />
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
        <SetupPdfDownloadButton entity-name="supplier" :title="title" />
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold px-3" size="small" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button 
            v-can:add="'supplierToolStripMenuItem'" 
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
    <div v-loading="store.loading" class="supplier-table-shell hidden md:block mt-2 bg-white">
      <table class="supplier-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10 uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center">SL</th>
            <th v-for="f in supplierFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th w-[130px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredSuppliers" :key="row.id ?? index" class="supplier-table-row transition-colors group">
            <td class="td text-center font-bold text-gray-400">
              {{ rowSerial(index) }}
            </td>

            <td v-for="f in supplierFields" :key="f.key" class="td">
              <!-- Status -->
              <template v-if="f.key === 'status'">
                <span
                   class="px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter"
                  :class="String(row?.status) === '1' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                >
                  {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <!-- Elisted -->
              <template v-else-if="f.key === 'is_elisted'">
                <span 
                    class="px-2 py-0.5 rounded text-[10px] font-bold"
                    :class="isSupplierElisted(row) ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'"
                >
                  {{ isSupplierElisted(row) ? 'Yes' : 'No' }}
                </span>
              </template>

              <template v-else-if="f.key === 'type'">
                <div class="supplier-cell-text" :title="getSupplierTypeLabel(row?.type)">
                    {{ getSupplierTypeLabel(row?.type) }}
                </div>
              </template>

              <template v-else-if="f.key === 'country'">
                <div class="supplier-cell-text" :title="getCountryLabel(row)">
                    {{ getCountryLabel(row) }}
                </div>
              </template>

              <!-- Other -->
              <template v-else>
                <div class="supplier-cell-text" :title="row?.[f.key]">
                    {{ row?.[f.key] ?? 'N/A' }}
                </div>
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-2">
                <SetupRecordViewButton entity-name="supplier" :record-id="row.id ?? row.Id" :title="title" />
                <el-tooltip content="Edit Supplier" placement="top">
                  <el-button
                    v-can:edit="'supplierToolStripMenuItem'"
                    size="small"
                    circle
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-md transition-all hover:scale-110"
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Supplier" placement="top">
                  <el-button
                    v-can:delete="'supplierToolStripMenuItem'"
                    size="small"
                    circle
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-md transition-all hover:scale-110"
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredSuppliers.length === 0">
            <td :colspan="supplierFields.length + 2" class="td text-center py-20 bg-gray-50">
              <div class="flex flex-col items-center">
                <el-icon class="text-5xl text-gray-200 mb-2"><UserFilled /></el-icon>
                <p class="text-gray-400 font-medium font-mono">No suppliers found.</p>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div class="md:hidden mt-4 space-y-4 pb-20">
      <div v-for="(row, index) in filteredSuppliers" :key="'card-'+(row.id ?? index)"
        class="bg-white rounded-2xl shadow-lg border border-gray-100 p-5 relative overflow-hidden active:scale-[0.98] transition-all">
        
        <!-- Background Accent -->
        <div class="absolute top-0 right-0 w-24 h-24 bg-orange-50 rounded-bl-[100px] -mr-8 -mt-8 opacity-40"></div>

        <div class="flex justify-between items-start mb-4 relative z-1">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center text-white shadow-lg shadow-orange-200 font-bold">
              {{ rowSerial(index) }}
            </div>
            <div>
              <h3 class="font-bold text-gray-800 text-lg leading-tight uppercase tracking-tight italic line-clamp-1">{{ row.name }}</h3>
              <p class="text-xs font-bold text-orange-500 uppercase tracking-widest mt-0.5">{{ row.code }}</p>
            </div>
          </div>
          <span
            class="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter"
            :class="String(row?.status) === '1' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
          >
            {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
          </span>
        </div>

        <div class="grid grid-cols-2 gap-y-4 gap-x-2 border-t border-gray-50 pt-4 px-1 relative z-1">
          <div class="flex flex-col">
            <span class="text-[10px] font-bold text-gray-400 uppercase">Type</span>
            <span class="text-sm font-semibold text-gray-700 truncate">{{ getSupplierTypeLabel(row.type) }}</span>
          </div>
          <div class="flex flex-col">
            <span class="text-[10px] font-bold text-gray-400 uppercase">Country</span>
            <span class="text-sm font-semibold text-gray-700 truncate">{{ getCountryLabel(row) }}</span>
          </div>
          <div class="flex flex-col">
            <span class="text-[10px] font-bold text-gray-400 uppercase">Phone</span>
            <span class="text-sm font-semibold text-gray-700 truncate">{{ row.phone ?? 'N/A' }}</span>
          </div>
          <div class="flex flex-col">
            <span class="text-[10px] font-bold text-gray-400 uppercase">Elisted</span>
            <span class="text-sm font-semibold text-blue-600">{{ isSupplierElisted(row) ? 'Yes' : 'No' }}</span>
          </div>
        </div>

        <div class="flex justify-end gap-3 mt-5 pt-3 border-t border-gray-50 relative z-1">
          <el-button 
            v-can:edit="'supplierToolStripMenuItem'"
            size="large" 
            class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-md font-bold rounded-xl flex-1 max-w-[120px]" 
            @click="openModal(row)"
          >
            <el-icon class="mr-1"><Edit /></el-icon> Edit
          </el-button>
          <el-button 
            v-can:delete="'supplierToolStripMenuItem'"
            size="large" 
            class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-md font-bold rounded-xl flex-1 max-w-[120px]" 
            @click="handleDelete(row.id)"
          >
            <el-icon class="mr-1"><Delete /></el-icon> Delete
          </el-button>
        </div>
      </div>

      <div v-if="!store.loading && filteredSuppliers.length === 0" class="text-center py-10">
        <el-icon class="text-6xl text-gray-100 mb-2"><UserFilled /></el-icon>
        <p class="text-gray-400 font-bold uppercase tracking-widest text-sm">No Suppliers Found</p>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="supplierPaginationTotal > 0" class="mt-4 flex justify-end">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        :current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        @size-change="onPageSizeChange"
        :total="supplierPaginationTotal"
        @current-change="onPageChange"
        :disabled="store.loading"
      />
    </div>

    <!-- Mobile FAB for Add Supplier -->
    <div class="md:hidden fixed bottom-6 right-6 z-[100]" v-can:add="'supplierToolStripMenuItem'">
      <button
        @click="openModal()"
        class="w-16 h-16 rounded-2xl shadow-2xl flex items-center justify-center text-white transition-all active:scale-95 hover:scale-105"
        style="background-color: var(--add-btn-bg) !important;"
      >
        <el-icon class="text-2xl font-black text-[var(--add-btn-color)]"><Plus /></el-icon>
      </button>
    </div>

    <!-- MODAL -->
    <el-dialog
      :title="isEdit ? 'Edit Supplier' : 'Add Supplier'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '760px' }"
      class="supplier-dialog !rounded-xl"
      :close-on-click-modal="false"
      destroy-on-close
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        class="supplier-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="12">
              <el-form-item label="Code" prop="code">
                <el-input
                  v-model="form.code"
                  class="!w-full"
                  :placeholder="codeGenerating ? 'Generating supplier code...' : 'Supplier code'"
                  :readonly="!isEdit || codeGenerating"
                />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Type" prop="type">
                <el-select v-model="form.type" class="w-full" placeholder="Select type" filterable clearable>
                  <el-option
                    v-for="type in supplierTypeOptions"
                    :key="type.id"
                    :label="type.name"
                    :value="type.id"
                  />
                </el-select>
              </el-form-item>
              <p v-if="store.errors?.type" class="text-xs text-red-500 mt-1"> {{ store.errors.type[0] }} </p>
            </el-col>

            <el-col :xs="24" :md="24">
              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" class="!w-full" placeholder="Enter supplier name" clearable />
              </el-form-item>
              <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1"> {{ store.errors.name[0] }} </p>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Country" prop="countryId">
                <el-select v-model="form.countryId" class="w-full" placeholder="Select country" filterable clearable>
                  <el-option
                    v-for="c in countryOptions"
                    :key="c.id"
                    :label="c.name"
                    :value="c.id"
                  />
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Phone" prop="phone">
                <el-input v-model="form.phone" placeholder="Enter phone number" clearable />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="24">
              <el-form-item label="Address" prop="address">
                <el-input
                  v-model="form.address"
                  type="textarea"
                  :rows="2"
                  resize="none"
                  placeholder="Enter address"
                  clearable
                />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Fax" prop="fax">
                <el-input v-model="form.fax" placeholder="Enter fax number" clearable />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Email" prop="email">
                <el-input v-model="form.email" placeholder="Enter email address" clearable />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Web" prop="web">
                <el-input v-model="form.web" placeholder="Enter website" clearable />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Contact Person" prop="contact_person">
                <el-input v-model="form.contact_person" placeholder="Enter contact person" clearable />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Contact Phone" prop="contact_person_phone">
                <el-input v-model="form.contact_person_phone" placeholder="Enter contact phone" clearable />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="24">
              <el-form-item label="Remarks" prop="remarks">
                <el-input
                  v-model="form.remarks"
                  type="textarea"
                  :rows="2"
                  resize="none"
                  placeholder="Enter remarks"
                  clearable
                />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Is Elisted" prop="is_elisted">
                <div class="w-full rounded-xl border border-blue-100 bg-white px-4 py-2 flex items-center justify-between shadow-sm">
                  <div>
                    <p class="font-bold text-slate-800 text-sm">{{ form.is_elisted ? 'Elisted Supplier' : 'Not Elisted' }}</p>
                    <p class="text-[10px] text-slate-500">Mark supplier as enlisted or not.</p>
                  </div>
                  <el-switch v-model="form.is_elisted" inline-prompt active-text="YES" inactive-text="NO" />
                </div>
              </el-form-item>
              <p v-if="store.errors?.is_elisted" class="text-xs text-red-500 mt-1"> {{ store.errors.is_elisted[0] }} </p>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Status" prop="active">
                <div class="w-full rounded-xl border border-blue-100 bg-white px-4 py-2 flex items-center justify-between shadow-sm">
                  <div>
                    <p class="font-bold text-slate-800 text-sm">{{ form.active ? 'Active Supplier' : 'Inactive Supplier' }}</p>
                    <p class="text-[10px] text-slate-500">Enable or disable this supplier.</p>
                  </div>
                  <el-switch v-model="form.active" inline-prompt active-text="ON" inactive-text="OFF" />
                </div>
              </el-form-item>
              <p v-if="store.errors?.status" class="text-xs text-red-500 mt-1"> {{ store.errors.status[0] }} </p>
            </el-col>
          </el-row>

          <div v-if="Object.keys(store.errors || {}).length > 0" class="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg">
            <p class="text-xs font-bold text-red-600 mb-1">Please correct the following errors:</p>
            <ul class="list-disc list-inside">
              <li v-for="(err, key) in store.errors" :key="key" class="text-[11px] text-red-500 font-medium capitalize">
                {{ key }}: {{ Array.isArray(err) ? err[0] : err }}
              </li>
            </ul>
          </div>
        </div>
      </el-form>

      <template #footer>
        <div class="flex justify-end gap-2">
          <el-tooltip content="Cancel and Close" placement="top">
            <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6 shadow-sm" @click="isModalOpen = false">Cancel</el-button>
          </el-tooltip>
          <el-tooltip :content="isEdit ? 'Update Supplier' : 'Save Supplier'" placement="top">
            <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveSupplier" :loading="saving || store.submitting">
              {{ isEdit ? 'Update' : 'Save' }}
            </el-button>
          </el-tooltip>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import SetupPdfDownloadButton from '@/components/inventory/setup/SetupPdfDownloadButton.vue'
import SetupRecordViewButton from '@/components/inventory/setup/SetupRecordViewButton.vue'
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete, UserFilled } from '@element-plus/icons-vue'
import { useSupplierStore } from '@/stores/inventory/setup/supplierStore'
import { showApiError } from '@/utils/errorHandler'

const store = useSupplierStore()
const title = 'Supplier'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const codeGenerating = ref(false)
const formRef = ref(null)
const rules = {
  code: [{ required: true, message: 'Code is required', trigger: 'blur' }],
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  type: [{ required: true, message: 'Type is required', trigger: 'change' }],
  countryId: [{ required: true, message: 'Country is required', trigger: 'change' }],
  email: [{ type: 'email', message: 'Invalid email', trigger: 'blur' }],
}

const filteredSuppliers = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const supplierType = store.filters.Type
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()
  let rows = [...(store.suppliers || [])]

  if (search) {
    rows = rows.filter((row) => [
      row.code,
      row.name,
      getSupplierTypeLabel(row.type),
      getCountryLabel(row),
      row.phone,
      row.email,
      row.status === '1' ? 'active' : 'inactive',
      isSupplierElisted(row) ? 'yes' : 'no',
    ].some((value) => String(value ?? '').toLowerCase().includes(search)))
  }

  if (supplierType) {
    rows = rows.filter((row) => String(toSupplierTypeId(row.type) ?? '') === String(supplierType))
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
const supplierPaginationTotal = computed(() => {
  return Number(store.pagination?.total || 0) || filteredSuppliers.value.length || 0
})
const supplierTypeOptions = computed(() => store.supplierTypes || [])
const countryOptions = computed(() => store.countries || [])

const form = reactive({
  id: null,
  code: '',
  name: '',
  type: null,
  address: '',
  countryId: null,
  phone: '',
  fax: '',
  email: '',
  web: '',
  contact_person: '',
  contact_person_phone: '',
  remarks: '',
  is_elisted: false,
  active: true, // UI checkbox -> status
})

function activeToStatus(active) {
  return active ? '1' : '0'
}
function statusToActive(status) {
  return String(status ?? '1') === '1'
}

function normalizeBoolean(value, fallback = false) {
  if (value === undefined || value === null || value === '') return fallback
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') return value === 1

  const normalized = String(value).trim().toLowerCase()
  if (['1', 'true', 'yes', 'y', 'active'].includes(normalized)) return true
  if (['0', 'false', 'no', 'n', 'inactive'].includes(normalized)) return false

  return Boolean(value)
}

function firstDefined(...values) {
  return values.find((value) => value !== undefined)
}

function isSupplierElisted(row = {}) {
  return normalizeBoolean(firstDefined(
    row.is_elisted,
    row.isElisted,
    row.IsElisted,
    row.is_enlisted,
    row.isEnlisted,
    row.IsEnlisted,
    row.enlisted,
    row.Enlisted,
  ))
}

function getDefaultSupplierTypeId() {
  return supplierTypeOptions.value[0]?.id ?? null
}

function toSupplierTypeId(value) {
  const numericValue = Number(value)
  return Number.isFinite(numericValue) && numericValue > 0 ? numericValue : null
}

function getSupplierTypeLabel(value) {
  const typeId = toSupplierTypeId(value)
  return supplierTypeOptions.value.find((type) => Number(type.id) === typeId)?.name ?? value ?? 'N/A'
}

function getCountryLabel(row) {
  if (!row?.countryId) return 'N/A'
  return countryOptions.value.find(c => String(c.id) === String(row.countryId))?.name ?? 'N/A'
}

async function resolveNextSupplierCode() {
  return store.getNextSupplierCode()
}

function getSortableValue(row, key) {
  if (key === 'status') return row?.status === '1' ? 'active' : 'inactive'
  if (key === 'is_elisted') return isSupplierElisted(row) ? 'yes' : 'no'
  if (key === 'type') return getSupplierTypeLabel(row?.type)
  if (key === 'country') return getCountryLabel(row)
  return row?.[key]
}

function rowSerial(index) {
  const page = Number(store.pagination?.current_page || 1)
  const perPage = Number(store.pagination?.per_page || filteredSuppliers.value.length || 10)
  return ((page - 1) * perPage) + index + 1
}

const supplierFields = [
  { key: 'code', label: 'Code' },
  { key: 'name', label: 'Name' },
  { key: 'type', label: 'Type' },
  { key: 'country', label: 'Country' },
  { key: 'phone', label: 'Phone' },
  { key: 'is_elisted', label: 'Elisted' },
  { key: 'status', label: 'Status' },
]

function resetForm() {
  form.id = null
  form.code = ''
  form.name = ''
  form.type = getDefaultSupplierTypeId()
  form.address = ''
  form.countryId = null
  form.phone = ''
  form.fax = ''
  form.email = ''
  form.web = ''
  form.contact_person = ''
  form.contact_person_phone = ''
  form.remarks = ''
  form.is_elisted = false
  form.active = true
  formRef.value?.clearValidate?.()
}

function handleDialogClose() {
  resetForm()
  isEdit.value = false
}

async function openModal(item = null) {
  if (!store.supplierTypes.length) {
    await store.fetchSupplierTypes().catch((error) => showApiError(error, 'Failed to load Supplier Types'))
  }
  resetForm()
  isModalOpen.value = true

  if (item) {
    isEdit.value = true
    const detail = item.id ? await store.fetchSupplier(item.id).catch((error) => {
      showApiError(error, 'Failed to load Supplier details')
      return item
    }) : item
    form.id = detail.id ?? null
    form.code = detail.code ?? ''
    form.name = detail.name ?? ''
    form.type = toSupplierTypeId(detail.type) ?? getDefaultSupplierTypeId()
    form.address = detail.address ?? ''
    form.countryId = detail.countryId ?? null
    form.phone = detail.phone ?? ''
    form.fax = detail.fax ?? ''
    form.email = detail.email ?? ''
    form.web = detail.web ?? ''
    form.contact_person = detail.contact_person ?? ''
    form.contact_person_phone = detail.contact_person_phone ?? ''
    form.remarks = detail.remarks ?? ''
    form.is_elisted = isSupplierElisted(detail)
    form.active = statusToActive(detail.status)
  } else {
    isEdit.value = false
    codeGenerating.value = true
    try {
      form.code = await resolveNextSupplierCode()
    } catch (error) {
      showApiError(error, 'Failed to generate Supplier code')
    } finally {
      codeGenerating.value = false
    }
  }
}

function onPageChange(page) {
  store.fetchSuppliers(Number(page) || 1)
}

function onPageSizeChange(size) {
  store.pagination.per_page = Number(size) || 10
  store.fetchSuppliers(1)
}

function applyFilters() {
  store.fetchSuppliers(1)
}

function resetFilters() {
  store.resetFilters()
  store.fetchSuppliers(1)
}

async function saveSupplier() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  if (!form.code) {
    ElMessage.error('Supplier code is required. Please generate supplier code first.')
    return
  }
  const supplierTypeId = toSupplierTypeId(form.type)
  if (!supplierTypeId) {
    ElMessage.error('Supplier type is required.')
    return
  }

  saving.value = true
  try {
    const payload = {
      id: form.id,
      invSupplierId: form.id,
      code: form.code,
      Code: form.code,
      name: form.name,
      Name: form.name,
      type: supplierTypeId,
      Type: supplierTypeId,
      address: form.address,
      Address: form.address,
      countryId: form.countryId,
      CountryId: form.countryId,
      phone: form.phone,
      Phone: form.phone,
      fax: form.fax,
      Fax: form.fax,
      email: form.email,
      Email: form.email,
      web: form.web,
      Web: form.web,
      website: form.web,
      Website: form.web,
      contact_person: form.contact_person,
      contactPerson: form.contact_person,
      ContactPerson: form.contact_person,
      contact_person_phone: form.contact_person_phone,
      contactPersonPhone: form.contact_person_phone,
      ContactPersonPhone: form.contact_person_phone,
      remarks: form.remarks,
      Remarks: form.remarks,
      is_elisted: form.is_elisted,
      isElisted: form.is_elisted,
      IsElisted: form.is_elisted,
      is_enlisted: form.is_elisted,
      isEnlisted: form.is_elisted,
      IsEnlisted: form.is_elisted,
      status: form.active,
      Status: form.active,
      isActive: form.active,
      IsActive: form.active,
    }

    if (isEdit.value) {
      await store.updateSupplier(payload)
      ElMessage.success('Supplier updated successfully!')
    } else {
      await store.addSupplier(payload)
      ElMessage.success('Supplier added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchSuppliers(store.pagination?.current_page ?? 1)
  } catch (e) {
    showApiError(e, 'Failed to save Supplier')
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this supplier?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteSupplier(id)
    ElMessage.success('Supplier deleted successfully!')
    const currentPage = Number(store.pagination?.current_page || 1)
    const shouldGoPrevious = filteredSuppliers.value.length <= 1 && currentPage > 1
    store.fetchSuppliers(shouldGoPrevious ? currentPage - 1 : currentPage)
  } catch (error) {
    if (error !== 'cancel') {
      showApiError(error, 'Delete failed')
    }
  }
}

let liveSearchTimer = null

onMounted(async () => {
  await Promise.all([
    store.fetchSupplierTypes().catch((error) => showApiError(error, 'Failed to load Supplier Types')),
    store.fetchCountries().catch((error) => showApiError(error, 'Failed to load Countries')),
    store.fetchSuppliers(1),
  ])
})

onBeforeUnmount(() => {
  clearTimeout(liveSearchTimer)
})

watch(
  () => store.filters.SearchTerm,
  () => {
    clearTimeout(liveSearchTimer)
    liveSearchTimer = setTimeout(() => {
      applyFilters()
    }, 350)
  }
)
</script>

<style scoped lang="postcss">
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
    border: 1px solid #f8fafc;
    padding: 0.55rem 0.7rem;
    white-space: normal;
    background-color: var(--table-body-bg);
    color: var(--table-body-color);
    font-size: 12px;
    line-height: 1.35;
    word-break: break-word;
}

.supplier-table-shell {
  width: 100%;
  max-height: calc(100vh - 11em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.supplier-list-table {
    table-layout: fixed;
    width: 100%;
}

.supplier-list-table .th,
.supplier-list-table .td,
.supplier-list-table :deep(.el-button),
.supplier-list-table :deep(.el-icon) {
    font-size: 12px;
}

.supplier-cell-text {
    max-width: 100%;
    white-space: normal;
    overflow-wrap: anywhere;
}

.supplier-filter-form :deep(.el-form-item) {
  margin-right: 8px;
  margin-bottom: 0 !important;
}

.supplier-filter-form :deep(.el-form-item__label) {
  padding-right: 4px;
  font-size: 12px;
  font-weight: 600;
}

.supplier-table-row:nth-child(even) .td {
    background-color: #f8fafc;
}

.supplier-table-row:hover .td {
    background-color: #fff7ed;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 16px;
}

.supplier-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
  padding-bottom: 20px;
}

.supplier-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.supplier-form :deep(.el-form-item__label) {
  font-weight: 600;
}

@media (max-width: 480px) {
  .supplier-dialog :deep(.el-dialog__footer) {
    padding: 10px;
  }

  .supplier-dialog :deep(.el-dialog__footer .el-button) {
    flex: 1 1 120px;
    min-width: 0;
  }
}
</style>
