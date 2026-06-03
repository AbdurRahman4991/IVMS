<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Location Lists</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="location-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input
              v-model="store.filters.SearchTerm"
              placeholder="Location / Address / Zip"
              clearable
              class="!w-56"
            />
          </el-form-item>

          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-44">
              <el-option label="Location" value="location" />
              <el-option label="Address" value="locationAddress" />
              <el-option label="Zip Code" value="zipCode" />
              <el-option label="City" value="city" />
              <el-option label="District" value="district" />
              <el-option label="Country" value="country" />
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
        <SetupPdfDownloadButton entity-name="location" :title="title" />
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold px-3" size="small" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button
            v-can:add="'locationToolStripMenuItem'"
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold px-3 hidden md:inline-flex"
            size="small"
            @click="openModal()"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table Section (Desktop) -->
    <div v-loading="store.loading" class="location-table-shell hidden md:block mt-2">
      <table class="location-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[80px] text-center border-gray-100">SL</th>
            <th v-for="f in locationFields" :key="f.key" class="th border-gray-100">
              {{ f.label }}
            </th>
            <th class="th w-[130px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredLocations" :key="row.id ?? index" class="location-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="f in locationFields" :key="f.key" class="td">
              <template v-if="f.key === 'status'">
                <el-switch
                  :model-value="isActiveStatus(row?.isActive)"
                  active-text="Active"
                  inactive-text="Inactive"
                  inline-prompt
                  style="--el-switch-on-color: #10b981; --el-switch-off-color: #ef4444"
                  @change="handleStatusToggle(row)"
                />
              </template>

              <template v-else-if="f.key === 'location'">
                <span class="font-semibold text-slate-800">{{ getLocationName(row) }}</span>
              </template>

              <template v-else-if="f.key === 'locationAddress'">
                {{ getLocationAddress(row) }}
              </template>

              <template v-else-if="f.key === 'zipCode'">
                {{ getZipCode(row) || 'N/A' }}
              </template>

              <template v-else-if="f.key === 'country'">
                {{ getCountryName(row?.countryId) }}
              </template>

              <template v-else>
                {{ row?.[f.key] ?? 'N/A' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <SetupRecordViewButton entity-name="location" :record-id="row.id ?? row.Id" :title="title" />
                <el-tooltip content="Edit Location" placement="top">
                  <el-button
                    v-can:edit="'locationToolStripMenuItem'"
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Location" placement="top">
                  <el-button
                    v-can:delete="'locationToolStripMenuItem'"
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredLocations.length === 0">
            <td :colspan="locationFields.length + 2" class="td text-center text-gray-500 py-6">
              No locations found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in filteredLocations" :key="'card-'+(row.id ?? index)"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</span>
          <el-switch
            :model-value="isActiveStatus(row?.isActive)"
            active-text="Active"
            inactive-text="Inactive"
            inline-prompt
            style="--el-switch-on-color: #10b981; --el-switch-off-color: #ef4444"
            @change="handleStatusToggle(row)"
          />
        </div>

        <div class="flex flex-col">
          <h3 class="font-bold text-gray-800 text-lg uppercase italic tracking-tight leading-tight">{{ getLocationName(row) }}</h3>
          <p v-if="getLocationAddress(row) !== 'N/A'" class="text-xs text-gray-500 line-clamp-2 mt-1">{{ getLocationAddress(row) }}</p>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1 italic">
            {{ [row?.city, row?.district, getCountryName(row?.countryId)].filter(Boolean).join(', ') || 'N/A' }}
          </p>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <SetupRecordViewButton entity-name="location" :record-id="row.id ?? row.Id" :title="title" />
          <el-button
            v-can:edit="'locationToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
            @click="openModal(row)"
          >
            Edit
          </el-button>
          <el-button
            v-can:delete="'locationToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
            @click="handleDelete(row.id)"
          >
            Delete
          </el-button>
        </div>
      </div>

      <div v-if="!store.loading && filteredLocations.length === 0" class="text-center text-gray-500 py-6">
        No locations found.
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
    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can:add="'locationToolStripMenuItem'">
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
      :title="isEdit ? 'Edit Location' : 'Add Location'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '760px' }"
      class="location-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        label-position="top"
        class="location-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="12">
              <el-form-item label="Location" prop="location">
                <el-input v-model="form.location" placeholder="House-17" />
              </el-form-item>
              <p v-if="store.errors?.location || store.errors?.locationName || store.errors?.LocationName" class="text-xs text-red-500 mt-1">
                {{ (store.errors.location || store.errors.locationName || store.errors.LocationName)[0] }}
              </p>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Country" prop="country">
                <el-select
                  v-model="form.country"
                  class="w-full"
                  placeholder="Select Country"
                  filterable
                  :loading="store.countriesLoading"
                >
                  <el-option
                    v-for="country in countryOptions"
                    :key="country.id ?? country.value"
                    :label="country.label"
                    :value="country.id"
                  />
                </el-select>
              </el-form-item>
              <p v-if="store.errors?.country || store.errors?.countryId || store.errors?.CountryId" class="text-xs text-red-500 mt-1">
                {{ (store.errors.country || store.errors.countryId || store.errors.CountryId)[0] }}
              </p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Address" prop="address">
                <el-input
                  v-model="form.address"
                  placeholder="House-17, Sector-5, Uttara, Dhaka-1230"
                />
              </el-form-item>
              <p v-if="store.errors?.address || store.errors?.locationAddress || store.errors?.LocationAddress" class="text-xs text-red-500 mt-1">
                {{ (store.errors.address || store.errors.locationAddress || store.errors.LocationAddress)[0] }}
              </p>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="VAT Number" prop="vat_number">
                <el-input v-model="form.vat_number" placeholder="Enter VAT Number" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="TIN Number" prop="tin_number">
                <el-input v-model="form.tin_number" placeholder="Enter TIN Number" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Street" prop="street">
                <el-input v-model="form.street" placeholder="Enter Street" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Block" prop="block">
                <el-input v-model="form.block" placeholder="Enter Block" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Zip Code" prop="zip_code">
                <el-input v-model="form.zip_code" placeholder="0" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Thana" prop="thana">
                <el-input v-model="form.thana" placeholder="Enter Thana" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="City" prop="city">
                <el-input v-model="form.city" placeholder="Enter City" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="District" prop="district">
                <el-input v-model="form.district" placeholder="Enter District" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Division" prop="division">
                <el-input v-model="form.division" placeholder="Enter Division" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Status" prop="active">
                <el-switch
                  v-model="form.active"
                  active-text="Active"
                  inactive-text="Inactive"
                  inline-prompt
                  style="--el-switch-on-color: #10b981; --el-switch-off-color: #ef4444"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Location' : 'Save Location'" placement="top">
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveLocation" :loading="saving">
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
import { useLocationStore } from '@/stores/inventory/setup/locationStore'
import { showApiError } from '@/utils/errorHandler'

const store = useLocationStore()
const title = 'Location'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
let liveSearchTimer = null
let suppressNextFilterFetch = false

const form = reactive({
  id: null,
  location: '',
  address: '',
  vat_number: '',
  tin_number: '',
  street: '',
  block: '',
  zip_code: '',
  thana: '',
  city: '',
  district: '',
  division: '',
  country: 1,
  active: true,
})

const rules = {
  location: [{ required: true, message: 'Location is required', trigger: 'blur' }],
  address: [{ required: true, message: 'Address is required', trigger: 'blur' }],
  country: [{ required: true, message: 'Country is required', trigger: 'change' }],
}

const locationFields = [
  { key: 'location', label: 'Location' },
  { key: 'locationAddress', label: 'Address' },
  { key: 'zipCode', label: 'Zip Code' },
  { key: 'country', label: 'Country' },
  { key: 'status', label: 'Status' },
]

const countryOptions = computed(() => store.countries || [])

const filteredLocations = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()

  let rows = [...(store.locations || [])]

  if (search) {
    rows = rows.filter((row) => {
      return [
        getLocationName(row),
        getLocationAddress(row),
        getZipCode(row),
        row?.city,
        row?.district,
        getCountryName(row?.countryId),
        isActiveStatus(row?.isActive) ? 'active' : 'inactive',
      ].some((value) => String(value ?? '').toLowerCase().includes(search))
    })
  }

  if (sortColumn && sortDirection) {
    rows.sort((a, b) => {
      const aValue = sortColumn === 'status'
        ? (isActiveStatus(a?.isActive) ? 'active' : 'inactive')
        : sortColumn === 'location'
          ? getLocationName(a)
          : sortColumn === 'locationAddress'
            ? getLocationAddress(a)
            : sortColumn === 'zipCode'
              ? getZipCode(a)
              : sortColumn === 'country'
                ? getCountryName(a?.countryId)
                : a?.[sortColumn]
      const bValue = sortColumn === 'status'
        ? (isActiveStatus(b?.isActive) ? 'active' : 'inactive')
        : sortColumn === 'location'
          ? getLocationName(b)
          : sortColumn === 'locationAddress'
            ? getLocationAddress(b)
            : sortColumn === 'zipCode'
              ? getZipCode(b)
              : sortColumn === 'country'
                ? getCountryName(b?.countryId)
                : b?.[sortColumn]
      const result = String(aValue ?? '').localeCompare(String(bValue ?? ''), undefined, {
        numeric: true,
        sensitivity: 'base',
      })

      return sortDirection === 'desc' ? -result : result
    })
  }

  return rows
})

function getLocationName(row) {
  return row?.location || row?.name || row?.locationName || 'N/A'
}

function getLocationAddress(row) {
  return row?.locationAddress || row?.address || 'N/A'
}

function isActiveStatus(status) {
  return String(status ?? '1') === '1' || status === true
}

function activeToStatus(active) {
  return active ? '1' : '0'
}

function statusToActive(status) {
  return isActiveStatus(status)
}

function getZipCode(row) {
  return row?.zipCode ?? row?.ZipCode ?? row?.Zipcode ?? row?.ZIPCode ?? row?.zipcode ?? row?.zip_code ?? row?.zip ?? row?.Zip ?? ''
}

function toZipCode(value) {
  const text = String(value ?? '').trim()
  return text || null
}

function getCountryName(countryId) {
  if (!countryId) return 'N/A'
  const c = store.countries.find(x => x.id === countryId || x.countryId === countryId)
  return c ? c.name : 'N/A'
}

async function handleStatusToggle(row) {
  const newActive = !isActiveStatus(row?.isActive)
  const zipCode = toZipCode(getZipCode(row))
  const payload = {
    id: row.id ?? row.Id,
    locationName: row.locationName ?? row.location ?? row.name ?? '',
    locationAddress: row.locationAddress ?? row.address ?? '',
    vatnumber: row.vatnumber ?? row.vat_number ?? '',
    tinnumber: row.tinnumber ?? row.tin_number ?? '',
    street: row.street ?? '',
    block: row.block ?? '',
    ZipCode: zipCode,
    thana: row.thana ?? '',
    city: row.city ?? '',
    district: row.district ?? '',
    division: row.division ?? '',
    countryId: row.countryId ?? (row.country ? Number(row.country) : 1),
    isActive: newActive,
  }

  try {
    await store.updateLocation(payload)
    ElMessage.success(`Location status updated to ${newActive ? 'Active' : 'Inactive'}`)
  } catch (error) {
    showApiError(error, 'Failed to update status')
  }
}

function resetForm() {
  form.id = null
  form.location = ''
  form.address = ''
  form.vat_number = ''
  form.tin_number = ''
  form.street = ''
  form.block = ''
  form.zip_code = ''
  form.thana = ''
  form.city = ''
  form.district = ''
  form.division = ''
  form.country = 1
  form.active = true
  formRef.value?.clearValidate?.()
}

function handleDialogClose() {
  resetForm()
  isEdit.value = false
}

async function openModal(item = null) {
  resetForm()

  if (item) {
    const itemId = item.id ?? item.Id ?? null
    const location = itemId ? { ...item, ...await store.fetchLocation(itemId).catch(() => ({})) } : item

    isEdit.value = true
    form.id = itemId
    form.location = location.locationName ?? location.location ?? location.name ?? ''
    form.address = location.locationAddress ?? location.address ?? ''
    form.vat_number = location.vatnumber ?? location.vat_number ?? ''
    form.tin_number = location.tinnumber ?? location.tin_number ?? ''
    form.street = location.street ?? ''
    form.block = location.block ?? ''
    form.zip_code = String(getZipCode(location) ?? '')
    form.thana = location.thana ?? ''
    form.city = location.city ?? ''
    form.district = location.district ?? ''
    form.division = location.division ?? ''
    form.country = location.countryId ?? location.country ?? 1
    form.active = statusToActive(location.isActive ?? location.status)
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchLocations(page)
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  onPageChange(1)
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await store.fetchLocations(1)
}

async function saveLocation() {
  if (!formRef.value) return

  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const zipCode = toZipCode(form.zip_code)
    const payload = {
      id: form.id,
      locationName: form.location,
      locationAddress: form.address,
      vatnumber: form.vat_number,
      tinnumber: form.tin_number,
      street: form.street,
      block: form.block,
      ZipCode: zipCode,
      thana: form.thana,
      city: form.city,
      district: form.district,
      division: form.division,
      countryId: form.country ? Number(form.country) : null,
      isActive: form.active,
    }

    if (isEdit.value) {
      await store.updateLocation(payload)
      ElMessage.success('Location updated successfully!')
    } else {
      await store.addLocation(payload)
      ElMessage.success('Location added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchLocations(store.pagination?.current_page ?? 1)
  } catch (e) {
    showApiError(e)
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this location?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteLocation(id)
    ElMessage.success('Location deleted successfully!')
    store.fetchLocations(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      showApiError(error, 'Delete failed')
    }
  }
}

onMounted(async () => {
  await Promise.all([
    store.fetchLocations(1),
    store.fetchCountries(),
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
      store.fetchLocations(1)
    }, 350)
  },
  { deep: true }
)
</script>

<style scoped>
.location-table-shell {
  width: 100%;
  max-height: calc(100vh - 11em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.location-list-table {
  width: 100%;
  min-width: 900px;
  font-size: 12px;
  line-height: 1.4;
}

.location-list-table .th,
.location-list-table .td,
.location-list-table .location-table-chip,
.location-list-table :deep(.el-button),
.location-list-table :deep(.el-icon) {
  font-size: 12px;
  line-height: 1.4;
}

.location-filter-form :deep(.el-form-item) {
  margin-right: 8px;
}

.location-filter-form :deep(.el-form-item__label) {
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

.location-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.location-table-row:hover .td {
  background-color: #eff6ff;
}

.location-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.location-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.location-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>
