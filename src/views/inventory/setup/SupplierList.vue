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
                    :class="row?.is_elisted ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'"
                >
                  {{ row?.is_elisted ? 'Yes' : 'No' }}
                </span>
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
            <span class="text-sm font-semibold text-gray-700 truncate">{{ row.type ?? 'N/A' }}</span>
          </div>
          <div class="flex flex-col">
            <span class="text-[10px] font-bold text-gray-400 uppercase">Country</span>
            <span class="text-sm font-semibold text-gray-700 truncate">{{ row.country ?? 'N/A' }}</span>
          </div>
          <div class="flex flex-col">
            <span class="text-[10px] font-bold text-gray-400 uppercase">Phone</span>
            <span class="text-sm font-semibold text-gray-700 truncate">{{ row.phone ?? 'N/A' }}</span>
          </div>
          <div class="flex flex-col">
            <span class="text-[10px] font-bold text-gray-400 uppercase">Elisted</span>
            <span class="text-sm font-semibold text-blue-600">{{ row?.is_elisted ? 'Yes' : 'No' }}</span>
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
      :width="windowWidth < 768 ? '95%' : '800px'"
      class="supplier-dialog premium-modal"
      :close-on-click-modal="false"
      @close="handleDialogClose"
      :show-close="false"
    >
      <template #header>
        <div class="flex justify-between items-center bg-gray-50/50 p-6 border-b border-gray-100 rounded-t-2xl">
          <div>
            <h3 class="text-xl font-black text-gray-800 flex items-center gap-2">
              <el-icon class="text-orange-600"><component :is="isEdit ? Edit : Plus" /></el-icon>
              {{ isEdit ? 'Edit Supplier' : 'Add New Supplier' }}
            </h3>
            <p class="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Provide supplier information</p>
          </div>
          <el-button circle class="hover:bg-red-50 hover:text-red-500 border-none transition-colors" @click="isModalOpen = false">
            <el-icon class="text-lg"><Close /></el-icon>
          </el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        :label-width="windowWidth < 768 ? '0' : '140px'"
        :label-position="windowWidth < 768 ? 'top' : 'right'"
        class="supplier-form p-6"
      >
        <div class="form-card p-6 bg-orange-50/30 border border-orange-100 rounded-2xl">
          <el-row :gutter="20">
            <el-col :xs="24" :md="12">
              <el-form-item label="Code" prop="code">
                <el-input v-model="form.code" placeholder="S001163" class="premium-input" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Type" prop="type">
                <el-select v-model="form.type" class="w-full premium-select" placeholder="Select type" filterable>
                  <el-option label="Local" value="Local" />
                  <el-option label="Foreign" value="Foreign" />
                </el-select>
              </el-form-item>
              <p v-if="store.errors?.type" class="text-xs text-red-500 mt-1"> {{ store.errors.type[0] }} </p>
            </el-col>

            <el-col :xs="24" :md="24">
              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="ABC Corp Ltd." class="premium-input" />
              </el-form-item>
              <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1"> {{ store.errors.name[0] }} </p>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Country" prop="country">
                <el-select v-model="form.country" class="w-full premium-select" placeholder="Select country" filterable>
                  <el-option label="Bangladesh" value="Bangladesh" />
                  <el-option label="India" value="India" />
                  <el-option label="Pakistan" value="Pakistan" />
                  <el-option label="Nepal" value="Nepal" />
                  <el-option label="Sri Lanka" value="Sri Lanka" />
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Phone" prop="phone">
                <el-input v-model="form.phone" placeholder="+880..." class="premium-input" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="24">
              <el-form-item label="Address" prop="address">
                <el-input
                  v-model="form.address"
                  type="textarea"
                  :rows="2"
                  resize="none"
                  placeholder="Street, City, Zip"
                  class="premium-input"
                />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Fax" prop="fax">
                <el-input v-model="form.fax" placeholder="Fax number" class="premium-input" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Email" prop="email">
                <el-input v-model="form.email" placeholder="info@supplier.com" class="premium-input" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Web" prop="web">
                <el-input v-model="form.web" placeholder="www.supplier.com" class="premium-input" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Contact Person" prop="contact_person">
                <el-input v-model="form.contact_person" placeholder="Manager Name" class="premium-input" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Contact Phone" prop="contact_person_phone">
                <el-input v-model="form.contact_person_phone" placeholder="Contact phone" class="premium-input" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="C/O Particulars" prop="co_particulars">
                <el-input v-model="form.co_particulars" placeholder="Details" class="premium-input" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="24">
              <el-form-item label="Remarks" prop="remarks">
                <el-input
                  v-model="form.remarks"
                  type="textarea"
                  :rows="2"
                  resize="none"
                  placeholder="Notes..."
                  class="premium-input"
                />
              </el-form-item>
            </el-col>

            <el-col :xs="12" :md="8">
              <el-form-item label="Is Elisted" prop="is_elisted">
                <el-switch v-model="form.is_elisted" active-text="Yes" inactive-text="No" />
              </el-form-item>
              <p v-if="store.errors?.is_elisted" class="text-xs text-red-500 mt-1"> {{ store.errors.is_elisted[0] }} </p>
            </el-col>

            <el-col :xs="12" :md="8">
              <el-form-item label="Status" prop="status">
                <el-switch v-model="form.active" active-text="Active" inactive-text="Inactive" />
              </el-form-item>
              <p v-if="store.errors?.status" class="text-xs text-red-500 mt-1"> {{ store.errors.status[0] }} </p>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <div class="flex justify-end gap-3 p-6 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl">
          <el-tooltip content="Cancel and Close" placement="top">
            <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-8 !h-12 !rounded-xl shadow-lg shadow-red-100 transition-all active:scale-95" @click="isModalOpen = false">Cancel</el-button>
          </el-tooltip>
          <el-tooltip :content="isEdit ? 'Update Supplier' : 'Save Supplier'" placement="top">
            <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-12 !h-12 !rounded-xl shadow-lg shadow-orange-100 transition-all active:scale-95" @click="saveSupplier" :loading="saving || store.submitting">
              <el-icon class="mr-2"><Check /></el-icon>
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
import { Plus, Search, Edit, Delete, Back, UserFilled, Close, Check, Refresh } from '@element-plus/icons-vue'
import { useSupplierStore } from '@/stores/inventory/setup/supplierStore'
import { issueReturnRules } from '@/validation/Rules'
import { showApiError } from '@/utils/errorHandler'

const store = useSupplierStore()
const title = 'Supplier'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
const rules = issueReturnRules
const filteredSuppliers = computed(() => store.suppliers || [])
const supplierPaginationTotal = computed(() => {
  return Number(store.pagination?.total || 0) || filteredSuppliers.value.length || 0
})

// Modal Responsiveness logic
const windowWidth = ref(window.innerWidth)
const updateWidth = () => {
    windowWidth.value = window.innerWidth
}

onMounted(() => {
    window.addEventListener('resize', updateWidth)
})

onBeforeUnmount(() => {
    window.removeEventListener('resize', updateWidth)
})

const form = reactive({
  id: null,
  code: '',
  name: '',
  type: 'Local',
  address: '',
  country: 'Bangladesh',
  phone: '',
  fax: '',
  email: '',
  web: '',
  contact_person: '',
  contact_person_phone: '',
  remarks: '',
  co_particulars: '',
  is_elisted: false,
  active: true, // UI checkbox -> status
})

function activeToStatus(active) {
  return active ? '1' : '0'
}
function statusToActive(status) {
  return String(status ?? '1') === '1'
}

function rowSerial(index) {
  const page = Number(store.pagination?.current_page || 1)
  const perPage = Number(store.pagination?.per_page || filteredSuppliers.value.length || 10)
  return ((page - 1) * perPage) + index + 1
}

// const rules = {
//   code: [{ required: true, message: 'Code is required', trigger: 'blur' }],
  // name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  // type: [{ required: true, message: 'Type is required', trigger: 'change' }],
//   country: [{ required: true, message: 'Country is required', trigger: 'change' }],
//   email: [{ type: 'email', message: 'Invalid email', trigger: 'blur' }],
// }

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
  form.type = 'Local'
  form.address = ''
  form.country = 'Bangladesh'
  form.phone = ''
  form.fax = ''
  form.email = ''
  form.web = ''
  form.contact_person = ''
  form.contact_person_phone = ''
  form.remarks = ''
  form.co_particulars = ''
  form.is_elisted = false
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
    isEdit.value = true
    const detail = item.id ? await store.fetchSupplier(item.id).catch(() => item) : item
    form.id = detail.id ?? null
    form.code = detail.code ?? ''
    form.name = detail.name ?? ''
    form.type = detail.type ?? 'Local'
    form.address = detail.address ?? ''
    form.country = detail.country ?? 'Bangladesh'
    form.phone = detail.phone ?? ''
    form.fax = detail.fax ?? ''
    form.email = detail.email ?? ''
    form.web = detail.web ?? ''
    form.contact_person = detail.contact_person ?? ''
    form.contact_person_phone = detail.contact_person_phone ?? ''
    form.remarks = detail.remarks ?? ''
    form.co_particulars = detail.co_particulars ?? ''
    form.is_elisted = Boolean(detail.is_elisted ?? false)
    form.active = statusToActive(detail.status)
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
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

  saving.value = true
  try {
    const payload = {
      id: form.id,
      code: form.code,
      name: form.name,
      type: form.type,
      address: form.address,
      country: form.country,
      phone: form.phone,
      fax: form.fax,
      email: form.email,
      web: form.web,
      contact_person: form.contact_person,
      contact_person_phone: form.contact_person_phone,
      remarks: form.remarks,
      co_particulars: form.co_particulars,
      is_elisted: form.is_elisted ? 1 : 0,
      status: activeToStatus(form.active),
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
  await store.fetchSuppliers(1)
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

.supplier-dialog :deep(.el-dialog) {
    @apply rounded-3xl overflow-hidden border-none shadow-2xl;
}

.supplier-dialog :deep(.el-dialog__header) {
    @apply p-0;
}

.supplier-dialog :deep(.el-dialog__body) {
    @apply p-0;
}

.premium-input :deep(.el-input__wrapper) {
    @apply rounded-xl bg-white border-gray-100 shadow-none hover:border-orange-300 transition-all;
}

.premium-select :deep(.el-input__wrapper) {
    @apply rounded-xl bg-white border-gray-100 shadow-none hover:border-orange-300 transition-all;
}

.custom-pagination :deep(.el-pager li) {
    @apply rounded-lg font-bold border-none transition-all;
}

.custom-pagination :deep(.el-pager li.is-active) {
    @apply bg-orange-600 !text-white shadow-lg shadow-orange-200;
}

/* Scrollbar Style */
.max-h-\[600px\]::-webkit-scrollbar {
    width: 6px;
    height: 6px;
}

.max-h-\[600px\]::-webkit-scrollbar-thumb {
    @apply bg-gray-200 rounded-full hover:bg-gray-300;
}
</style>
