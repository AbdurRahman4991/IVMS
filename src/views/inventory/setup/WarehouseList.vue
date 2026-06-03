<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Warehouse Lists</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="warehouse-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input
              v-model="store.filters.SearchTerm"
              placeholder="Code / Name / Type / Location"
              clearable
              class="!w-56"
            />
          </el-form-item>

          <el-form-item label="Location" class="!mb-0">
            <el-select
              v-model="store.filters.LocationId"
              placeholder="All locations"
              clearable
              filterable
              class="!w-44"
              :loading="store.dropdownLoading"
            >
              <el-option
                v-for="l in store.locations"
                :key="l.id"
                :label="getLocationOptionLabel(l)"
                :value="l.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="Type" class="!mb-0">
            <el-select
              v-model="store.filters.WareHouseTypeId"
              placeholder="All types"
              clearable
              filterable
              class="!w-44"
              :loading="store.dropdownLoading"
            >
              <el-option
                v-for="t in store.warehouseTypesForDropdown"
                :key="t.id"
                :label="getWarehouseTypeOptionLabel(t)"
                :value="t.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-44">
              <el-option label="ID" value="id" />
              <el-option label="Code" value="code" />
              <el-option label="Name" value="name" />
              <el-option label="Warehouse Type" value="warehouseType" />
              <el-option label="Location" value="location" />
              <el-option label="Phone" value="phone" />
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
        <SetupPdfDownloadButton entity-name="warehouse" :title="title" />
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button
            v-can:add="'warehouseToolStripMenuItem'"
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex"
            @click="openModal()"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table Section (Desktop) -->
    <div v-loading="store.loading" class="warehouse-table-shell hidden md:block mt-2">
      <table class="warehouse-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[80px] text-center border-gray-100">SL</th>
            <th v-for="f in warehouseFields" :key="f.key" class="th border-gray-100">
              {{ f.label }}
            </th>
            <th class="th w-[130px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredWarehouses" :key="row.id ?? index" class="warehouse-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="f in warehouseFields" :key="f.key" class="td">
              <template v-if="f.key === 'status'">
                <span
                  class="warehouse-table-chip px-3 py-1 rounded-full font-semibold"
                  :class="isActiveStatus(row?.status) ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                >
                  {{ isActiveStatus(row?.status) ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <template v-else-if="f.key === 'name'">
                <span class="font-semibold text-slate-800">{{ getWarehouseName(row) }}</span>
              </template>

              <template v-else-if="f.key === 'warehouseType'">
                {{ getWarehouseTypeName(row) }}
              </template>

              <template v-else-if="f.key === 'location'">
                {{ getLocationName(row) }}
              </template>

              <template v-else>
                {{ row?.[f.key] ?? 'N/A' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <SetupRecordViewButton entity-name="warehouse" :record-id="row.id ?? row.Id" :title="title" />
                <el-tooltip content="Edit Warehouse" placement="top">
                  <el-button
                    v-can:edit="'warehouseToolStripMenuItem'"
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Warehouse" placement="top">
                  <el-button
                    v-can:delete="'warehouseToolStripMenuItem'"
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredWarehouses.length === 0">
            <td :colspan="warehouseFields.length + 2" class="td text-center text-gray-500 py-6">
              No warehouses found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in filteredWarehouses" :key="'card-'+(row.id ?? index)"
        class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</span>
          <span :class="isActiveStatus(row?.status) ? 'px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700' : 'px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700'">
            {{ isActiveStatus(row?.status) ? 'Active' : 'Inactive' }}
          </span>
        </div>

        <div class="flex flex-col">
          <h3 class="font-bold text-gray-800 text-lg uppercase italic tracking-tight leading-tight">{{ getWarehouseName(row) }}</h3>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1 italic">{{ row?.code || 'N/A' }}</p>
        </div>

        <div class="grid grid-cols-2 gap-y-2 gap-x-1 border-t pt-2">
          <div class="flex flex-col">
            <span class="text-[10px] font-bold text-gray-400 uppercase">Type</span>
            <span class="text-xs font-semibold text-gray-700">{{ getWarehouseTypeName(row) }}</span>
          </div>
          <div class="flex flex-col">
            <span class="text-[10px] font-bold text-gray-400 uppercase">Location</span>
            <span class="text-xs font-semibold text-gray-700">{{ getLocationName(row) }}</span>
          </div>
          <div class="flex flex-col">
            <span class="text-[10px] font-bold text-gray-400 uppercase">Phone</span>
            <span class="text-xs font-semibold text-gray-700">{{ row?.phone ?? 'N/A' }}</span>
          </div>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <SetupRecordViewButton entity-name="warehouse" :record-id="row.id ?? row.Id" :title="title" />
          <el-button
            v-can:edit="'warehouseToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
            @click="openModal(row)"
          >
            Edit
          </el-button>
          <el-button
            v-can:delete="'warehouseToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
            @click="handleDelete(row.id)"
          >
            Delete
          </el-button>
        </div>
      </div>

      <div v-if="!store.loading && filteredWarehouses.length === 0" class="text-center text-gray-500 py-6">
        No warehouses found.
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
    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can:add="'warehouseToolStripMenuItem'">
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
      :title="isEdit ? 'Edit Warehouse' : 'Add Warehouse'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '760px' }"
      class="warehouse-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        label-position="top"
        class="warehouse-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="12">
              <el-form-item label="Code" prop="code">
                <el-input v-model="form.code" placeholder="W-001" />
              </el-form-item>
              <p v-if="store.errors?.code" class="text-xs text-red-500 mt-1">{{ store.errors.code[0] }}</p>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Phone" prop="phone">
                <el-input v-model="form.phone" placeholder="Enter phone" />
              </el-form-item>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Warehouse Name" />
              </el-form-item>
              <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1">{{ store.errors.name[0] }}</p>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Warehouse Type" prop="warehouse_type_id">
                <el-select
                  v-model="form.warehouse_type_id"
                  placeholder="Select warehouse type"
                  class="w-full"
                  filterable
                  clearable
                  :loading="store.dropdownLoading"
                >
                  <el-option
                    v-for="t in store.warehouseTypesForDropdown"
                    :key="t.id"
                    :label="getWarehouseTypeOptionLabel(t)"
                    :value="t.id"
                  />
                </el-select>
              </el-form-item>
              <p v-if="store.errors?.warehouse_type_id" class="text-xs text-red-500 mt-1">{{ store.errors.warehouse_type_id[0] }}</p>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Location" prop="location_id">
                <el-select
                  v-model="form.location_id"
                  placeholder="Select location"
                  class="w-full"
                  filterable
                  clearable
                  :loading="store.dropdownLoading"
                >
                  <el-option
                    v-for="l in store.locations"
                    :key="l.id"
                    :label="getLocationOptionLabel(l)"
                    :value="l.id"
                  />
                </el-select>
              </el-form-item>
              <p v-if="store.errors?.location_id" class="text-xs text-red-500 mt-1">{{ store.errors.location_id[0] }}</p>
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
                  <p class="font-semibold text-slate-800">{{ form.active ? 'Active Warehouse' : 'Inactive Warehouse' }}</p>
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
        <el-tooltip :content="isEdit ? 'Update Warehouse' : 'Save Warehouse'" placement="top">
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveWarehouse" :loading="saving">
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
import { useWarehouseStore } from '@/stores/inventory/setup/warehouseStore'
import { showApiError } from '@/utils/errorHandler'

const store = useWarehouseStore()
const title = 'Warehouse'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
let liveSearchTimer = null
let suppressNextFilterFetch = false

const form = reactive({
  id: null,
  warehouse_type_id: null,
  code: '',
  name: '',
  location_id: null,
  business_id: null,
  phone: '',
  active: true,
})

function getCurrentCompanyId() {
  return localStorage.getItem('companyId') || localStorage.getItem('selectedCompanyId') || null
}

async function validateWarehouseName(_rule, value, callback) {
  const name = String(value ?? '').trim()
  if (!name) {
    callback(new Error('Name is required'))
    return
  }

  try {
    const exists = await store.warehouseNameExists(name, isEdit.value ? form.id : null, getCurrentCompanyId())
    if (exists) callback(new Error('Warehouse name already exists for this company'))
    else callback()
  } catch (error) {
    console.warn('Warehouse name validation failed; allowing save to continue.', error)
    callback()
  }
}

const rules = {
  code: [{ required: true, message: 'Code is required', trigger: 'blur' }],
  name: [{ required: true, validator: validateWarehouseName, trigger: 'blur' }],
  warehouse_type_id: [{ required: true, message: 'Warehouse type is required', trigger: 'change' }],
  location_id: [{ required: true, message: 'Location is required', trigger: 'change' }],
}

const warehouseFields = [
  { key: 'code', label: 'Code' },
  { key: 'name', label: 'Name' },
  { key: 'warehouseType', label: 'Warehouse Type' },
  { key: 'location', label: 'Location' },
  { key: 'phone', label: 'Phone' },
  { key: 'status', label: 'Status' },
]

const filteredWarehouses = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const locationId = store.filters.LocationId
  const warehouseTypeId = store.filters.WareHouseTypeId
  const sortColumn = store.filters.SortColumn || 'id'
  const sortDirection = String(store.filters.SortDirection || 'desc').toLowerCase()

  let rows = [...(store.warehouses || [])]

  if (search) {
    rows = rows.filter((row) => {
      return [
        row?.code,
        getWarehouseName(row),
        getWarehouseTypeName(row),
        getLocationName(row),
        row?.phone,
        isActiveStatus(row?.status) ? 'active' : 'inactive',
      ].some((value) => String(value ?? '').toLowerCase().includes(search))
    })
  }

  if (locationId) {
    rows = rows.filter((row) => String(getLocationId(row) ?? '') === String(locationId))
  }

  if (warehouseTypeId) {
    rows = rows.filter((row) => String(getWarehouseTypeId(row) ?? '') === String(warehouseTypeId))
  }

  rows.sort((a, b) => {
    const aValue = getSortableValue(a, sortColumn)
    const bValue = getSortableValue(b, sortColumn)
    const result = String(aValue ?? '').localeCompare(String(bValue ?? ''), undefined, {
      numeric: true,
      sensitivity: 'base',
    })

    return sortDirection === 'desc' ? -result : result
  })

  return rows
})

function getSortableValue(row, key) {
  if (key === 'name') return getWarehouseName(row)
  if (key === 'warehouseType') return getWarehouseTypeName(row)
  if (key === 'location') return getLocationName(row)
  if (key === 'status') return isActiveStatus(row?.status) ? 'active' : 'inactive'
  return row?.[key]
}

function getWarehouseName(row) {
  return row?.name || row?.warehouseName || row?.wareHouseName || 'N/A'
}

function getWarehouseTypeId(row) {
  return row?.warehouse_type_id || row?.warehouseTypeId || row?.wareHouseTypeId || row?.invWareHouseTypeId || null
}

function getLocationId(row) {
  return row?.location_id || row?.locationId || row?.cmnLocationId || null
}

function getWarehouseTypeName(row) {
  const directName = row?.warehouse_type_name || row?.warehouseTypeName || row?.wareHouseTypeName || row?.type_name
  if (directName) return directName

  const id = getWarehouseTypeId(row)
  const type = store.warehouseTypesForDropdown.find((item) => item.id === id)
  return type ? getWarehouseTypeOptionLabel(type) : 'N/A'
}

function getLocationName(row) {
  const directName = row?.location_name || row?.locationName || row?.location || row?.cmnLocationName
  if (directName) return directName

  const id = getLocationId(row)
  const location = store.locations.find((item) => item.id === id)
  return location ? getLocationOptionLabel(location) : 'N/A'
}

function getWarehouseTypeOptionLabel(item) {
  return item?.name || item?.warehouseTypeName || item?.code || `Type #${item?.id}`
}

function getLocationOptionLabel(item) {
  return item?.location || item?.locationName || item?.name || item?.locationAddress || `Location #${item?.id}`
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
  form.warehouse_type_id = null
  form.code = ''
  form.name = ''
  form.location_id = null
  form.business_id = getCurrentCompanyId()
  form.phone = ''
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
    form.warehouse_type_id = getWarehouseTypeId(item)
    form.code = item.code ?? ''
    form.name = getWarehouseName(item) === 'N/A' ? '' : getWarehouseName(item)
    form.location_id = getLocationId(item)
    form.business_id = item.business_id ?? item.businessId ?? getCurrentCompanyId()
    form.phone = item.phone ?? ''
    form.active = statusToActive(item.status)
  } else {
    isEdit.value = false
  }
  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchWarehouses(page)
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  onPageChange(1)
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await store.fetchWarehouses(1)
}

async function saveWarehouse() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      WareHouseTypeId: form.warehouse_type_id,
      Code: form.code,
      Name: form.name,
      LocationId: form.location_id,
      Phone: form.phone,
      Status: activeToStatus(form.active),
    }

    if (isEdit.value) {
      await store.updateWarehouse({ ...payload, id: form.id })
      ElMessage.success('Warehouse updated successfully!')
    } else {
      await store.addWarehouse(payload)
      ElMessage.success('Warehouse added successfully!')
    }
    isModalOpen.value = false
    resetForm()
    await store.fetchWarehouses(store.pagination?.current_page ?? 1)
  } catch (e) {
    showApiError(e, 'Failed to save Warehouse')
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this warehouse?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteWarehouse(id)
    ElMessage.success('Warehouse deleted successfully!')
    store.fetchWarehouses(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      showApiError(error, 'Delete failed')
    }
  }
}

onMounted(async () => {
  await Promise.all([
    store.fetchWarehouses(1),
    store.fetchWarehouseTypes(),
    store.fetchLocations(),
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
      store.fetchWarehouses(1)
    }, 350)
  },
  { deep: true }
)
</script>

<style scoped>
.warehouse-table-shell {
  width: 100%;
  max-height: calc(100vh - 15em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.warehouse-list-table {
  width: 100%;
  min-width: 900px;
  font-size: 12px;
  line-height: 1.4;
}

.warehouse-list-table .th,
.warehouse-list-table .td,
.warehouse-list-table .warehouse-table-chip,
.warehouse-list-table :deep(.el-button),
.warehouse-list-table :deep(.el-icon) {
  font-size: 12px;
  line-height: 1.4;
}

.warehouse-filter-form :deep(.el-form-item) {
  margin-right: 8px;
}

.warehouse-filter-form :deep(.el-form-item__label) {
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

.warehouse-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.warehouse-table-row:hover .td {
  background-color: #eff6ff;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.warehouse-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.warehouse-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.warehouse-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>
