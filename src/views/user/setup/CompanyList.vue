<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Company Lists</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="company-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input
              v-model="store.filters.SearchTerm"
              placeholder="Name / Email / Phone / Address"
              clearable
              class="!w-44"
            />
          </el-form-item>

          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-36">
              <el-option label="Company Name" value="name" />
              <el-option label="Address" value="address" />
              <el-option label="Factory Address" value="factoryAddress" />
              <el-option label="Contact Number" value="contactNo" />
              <el-option label="Email" value="email" />
              <el-option label="Website" value="web" />
              <el-option label="Prefix" value="prefix" />
              <el-option label="Company Group" value="cmnGroupId" />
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
        <SetupPdfDownloadButton entity-name="company" :title="title" />
        <el-button class="!bg-[var(--info-btn-bg)] !text-[var(--info-btn-color)] border-none hover:opacity-90 font-bold px-3" size="small" @click="$router.back()">Back</el-button>
        <el-button v-can="'userInfoToolStripMenuItem'" class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex px-3" size="small" @click="openModal()">
          + Add {{ title }}
        </el-button>
      </div>
    </div>

    <!-- Table -->
    <div v-loading="store.loading" class="company-table-shell hidden md:block mt-2">
      <table class="company-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[70px] ">SL</th>
            <th v-for="f in companyFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredCompanies" :key="row.id" class="company-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td
              v-for="f in companyFields"
              :key="f.key"
              class="td"
              :class="{ 'company-address-cell': f.key === 'address' || f.key === 'factoryAddress' }"
            >
              <!-- Icon -->
              <template v-if="f.key === 'icon'">
                <img
                  v-if="row?.icon"
                  :src="row.icon"
                  :alt="row?.name || 'Company Logo'"
                  height="60"
                  width="60"
                  class="rounded border bg-white"
                />
                <span v-else class="text-gray-400">No Logo</span>
              </template>

              <!-- Status -->
              <template v-else-if="f.key === 'status'">
                <span
                  class="company-table-chip px-3 py-1 rounded-full font-semibold"
                  :class="String(row?.status) === '1'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'"
                >
                  {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <!-- Other -->
              <template v-else>
                {{ row?.[f.key] ?? '' }}
              </template>
            </td>

            <td class="td text-center" v-can="'costCenterToolStripMenuItem'">
              <div class="flex justify-center gap-1">
                <SetupRecordViewButton entity-name="company" :record-id="row.id ?? row.Id" :title="title" />
                <el-tooltip content="Edit Company" placement="top">
                  <el-button
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="openModal(row)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredCompanies.length === 0">
            <td :colspan="companyFields.length + 2" class="td text-center text-gray-500 py-6">
              No companies found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in filteredCompanies" :key="'card-'+row.id"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</span>
          <span :class="String(row?.status) === '1' ? 'px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700' : 'px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700'">
            {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
          </span>
        </div>
        
        <div class="flex gap-4 items-center">
            <template v-if="row?.icon">
                <img :src="row.icon" height="50" width="50" class="rounded border bg-white object-contain" />
            </template>
            <div v-else class="w-[50px] h-[50px] rounded border bg-gray-50 flex items-center justify-center text-xs text-gray-400 font-medium">
                No Logo
            </div>
            
            <div class="flex flex-col">
                <h3 class="font-bold text-gray-800 text-lg">{{ row?.name }}</h3>
                <span class="text-sm font-mono text-gray-500">{{ row?.code }}</span>
            </div>
        </div>
        
        <div class="text-sm text-gray-600 flex flex-col gap-1 mt-1">
            <div v-if="row?.phone" class="flex items-center gap-2"><strong class="text-gray-400">Phone:</strong> {{ row.phone }}</div>
            <div v-if="row?.address" class="flex items-start gap-2"><strong class="text-gray-400">Address:</strong> <span class="leading-tight">{{ row.address }}</span></div>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3" v-can="'costCenterToolStripMenuItem'">
          <SetupRecordViewButton entity-name="company" :record-id="row.id ?? row.Id" :title="title" />
          <el-button 
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
            @click="openModal(row)"
          >
            Edit
          </el-button>
        </div>
      </div>
      <div v-if="!store.loading && filteredCompanies.length === 0" class="text-center text-gray-500 py-6">
        No companies found.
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
      :title="isEdit ? 'Edit Company ' : 'Add Company'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '760px' }"
      class="company-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        label-position="top"
        class="company-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <!-- LEFT -->
            <el-col :xs="24" :md="14">
              
              <el-form-item label="Company Group" prop="cmnGroupId">
                <el-select
                  v-model="form.cmnGroupId"
                  placeholder="Select company Group"
                  class="w-full"
                  clearable
                  filterable
                >
                  <el-option
                    v-for="group in companyGroupOptions"
                    :key="group.id"
                    :label="group.name"
                    :value="group.id"
                  />
                </el-select>
              </el-form-item>
                <p v-if="store.errors?.cmnGroupId" class="text-xs text-red-500 mt-1"> {{ store.errors.cmnGroupId[0] }} </p>
              

              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Enter company name" />
              </el-form-item>
              <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1"> {{ store.errors.name[0] }} </p>

              <el-form-item label="Prefix" prop="prefix">
                <el-input v-model="form.prefix" placeholder="e.g. CMPNY" />
              </el-form-item>

              <el-form-item label="Address" prop="address">
                <el-input
                  v-model="form.address"
                  type="textarea"
                  :rows="4"
                  placeholder="Enter address"
                  resize="none"
                />
              </el-form-item>

              <el-form-item label="Factory Address" prop="factoryAddress">
                <el-input
                  v-model="form.factoryAddress"
                  type="textarea"
                  :rows="4"
                  placeholder="Enter factory address"
                  resize="none"
                />
              </el-form-item>
              <el-form-item label="Remarks" prop="remarks">
                <el-input
                  v-model="form.remarks"
                  type="textarea"
                  :rows="4"
                  placeholder="Enter remarks"
                  resize="none"
                />
              </el-form-item>
            </el-col>

            <!-- RIGHT -->
            <el-col :xs="24" :md="10">
              <el-form-item label="Contact No" prop="contactNo">
                <el-input v-model="form.contactNo" placeholder="e.g. +8801XXXXXXXXX" />
              </el-form-item>

              <el-form-item label="Email" prop="email">
                <el-input v-model="form.email" placeholder="e.g. info@domain.com" />
              </el-form-item>

              <el-form-item label="Web" prop="web">
                <el-input v-model="form.web" placeholder="e.g. www.domain.com" />
              </el-form-item>

              <el-form-item label="Logo" prop="icon">
                <el-upload
                  class="logo-uploader"
                  :before-upload="beforeUpload"
                  :on-change="handleFileChange"
                  :auto-upload="false"
                  :show-file-list="false"
                  accept="image/*"
                >
                  <div class="logo-box">
                    <img v-if="previewIcon" :src="previewIcon" class="logo-img" />
                    <div v-else class="logo-placeholder">
                      <el-icon class="plus-ic"><Plus /></el-icon>
                      <div class="hint">Upload Logo</div>
                      <div class="sub-hint">PNG/JPG • Max 5MB</div>
                    </div>
                  </div>
                </el-upload>
              </el-form-item>

              <el-form-item label="Status" prop="status" class="status-row">
                <el-switch
                  v-model="form.status"
                  active-text="Active"
                  active-value="1"
                  inactive-value="0"
                  inactive-text="Inactive"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-button class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] border-none hover:opacity-90 font-bold px-6 shadow-sm" @click="isModalOpen = false">Cancel</el-button>
        <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveCompany" :loading="saving">
          {{ isEdit ? 'Update' : 'Save' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- Mobile FAB for Add Company -->
    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can="'userInfoToolStripMenuItem'">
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
import SetupPdfDownloadButton from '@/components/inventory/setup/SetupPdfDownloadButton.vue'
import SetupRecordViewButton from '@/components/inventory/setup/SetupRecordViewButton.vue'
import { ref, reactive, onMounted, onBeforeUnmount, watch, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Edit } from '@element-plus/icons-vue'
import { useCompanyStore } from '@/stores/user/setup/companyStore'
import { useCompanyGroupStore } from '@/stores/user/setup/companyGroupStore'
import { issueReturnRules } from '@/validation/Rules'

const store = useCompanyStore()
const groupStore = useCompanyGroupStore()
const title = 'Company'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)

const formRef = ref()
const previewIcon = ref('')
const rules = issueReturnRules
let liveSearchTimer = null
let suppressNextFilterFetch = false

const form = reactive({
  id: null,
  name: '',
  address: '',
  factoryAddress: '',
  contactNo: '',
  email: '',
  web: '',
  remarks: '',
  prefix: '',
  cmnGroupId: null, // ✅ number হবে
})


const companyFields = [
  { key: 'name', label: 'Company Name' },
  { key: 'address', label: 'Address' },
  // { key: 'contactNo', label: 'Contact Number' },
  { key: 'email', label: 'Email' },

  { key: 'prefix', label: 'Prefix' },
  // { key: 'icon', label: 'Logo' },
  // { key: 'status', label: 'Status' },
  
]

const filteredCompanies = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()

  let rows = [...(store.companies || [])]

  if (search) {
    rows = rows.filter((row) => {
      return [
        row.name,
        row.address,
        row.factoryAddress,
        row.contactNo,
        row.phone,
        row.email,
        row.web,
        row.remarks,
        row.prefix,
        row.cmnGroupId,
        String(row.status) === '1' ? 'active' : 'inactive',
      ].some((value) => String(value ?? '').toLowerCase().includes(search))
    })
  }

  if (sortColumn && sortDirection) {
    rows.sort((a, b) => {
      const aValue = sortColumn === 'contactNo' ? (a.contactNo ?? a.phone) : a?.[sortColumn]
      const bValue = sortColumn === 'contactNo' ? (b.contactNo ?? b.phone) : b?.[sortColumn]
      const result = String(aValue ?? '').localeCompare(String(bValue ?? ''), undefined, {
        numeric: true,
        sensitivity: 'base',
      })

      return sortDirection === 'desc' ? -result : result
    })
  }

  return rows
})

const companyGroupOptions = computed(() => {
  return (groupStore.groups || [])
    .map((group) => ({
      id: toNullableNumber(group.id ?? group.Id),
      name: group.name ?? group.Name ?? group.groupName ?? group.GroupName ?? `Group #${group.id ?? group.Id}`,
    }))
    .filter((group) => group.id !== null && group.name)
})

function toNullableNumber(value) {
  if (value === '' || value === null || value === undefined) return null

  const numberValue = Number(value)
  return Number.isFinite(numberValue) && numberValue > 0 ? numberValue : null
}

function beforeUpload(file) {
  const isImage = !!file?.type?.startsWith?.('image/')
  const isLt5M = (file?.size ?? 0) / 1024 / 1024 < 5

  if (!isImage) ElMessage.error('Only image files allowed!')
  if (!isLt5M) ElMessage.error('Image size should be less than 5MB!')

  return isImage && isLt5M
}

function handleFileChange(uploadFile) {
  const rawFile = uploadFile?.raw || uploadFile
  if (!rawFile) return

  // Validate again for safety
  if (!beforeUpload(rawFile)) return

  const reader = new FileReader()
  reader.onload = (e) => {
    const base64 = e?.target?.result
    previewIcon.value = typeof base64 === 'string' ? base64 : ''
    form.icon = previewIcon.value || null
  }
  reader.readAsDataURL(rawFile)
}

function resetForm() {
  form.id = null 
  form.name = ''
  form.address = ''
  form.factoryAddress = ''
  form.contactNo = ''
  form.email = ''
  form.web = ''
  form.remarks = ''
  form.prefix = ''
  form.cmnGroupId = null
  // form.icon = null
  // form.status = '1'
  previewIcon.value = ''

  store.clearErrors()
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
    form.cmnGroupId = toNullableNumber(item.cmnGroupId ?? item.CmnGroupId ?? item.groupId ?? item.GroupId)
    form.name = item.name ?? ''
    form.prefix = item.prefix ?? ''
    form.address = item.address ?? ''
    form.factoryAddress = item.factoryAddress ?? ''
    form.contactNo  = item.contactNo ?? item.phone ?? ''
    form.email = item.email ?? ''
    form.web = item.web ?? ''
    form.remarks = item.remarks ?? ''
    // form.status = String(item.status ?? '1')
    // previewIcon.value = item.icon ?? ''
   // form.icon = item.icon ?? null
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  // safest: call store fetch directly
  store.fetchCompanies(page)
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  onPageChange(1)
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await store.fetchCompanies(1)
}

async function saveCompany() {
  if (!formRef.value) return

  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      name: form.name,
      address: form.address,
      cmnGroupId: toNullableNumber(form.cmnGroupId),
      factoryAddress: form.factoryAddress,
      contactNo: form.contactNo,
      email: form.email,
      web: form.web,
      remarks: form.remarks,
      prefix: form.prefix,
    }

    if (isEdit.value) {
      await store.updateCompany({ ...payload, id: form.id })
      ElMessage.success('Company updated successfully!')
    } else {
      await store.addCompany(payload)
      ElMessage.success('Company added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    store.fetchCompanies(store.pagination?.current_page ?? 1)

  } catch (e) {
    console.log(e.response)
    ElMessage.error(store.errors?.name?.[0] || e?.response?.data?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  store.fetchCompanies(1)
  groupStore.fetchGroups(1).catch(() => {})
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
      store.fetchCompanies(1)
    }, 350)
  },
  { deep: true }
)
</script>

<style scoped>
.company-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.company-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.company-form :deep(.el-form-item__label) {
  font-weight: 600;
  color: #2b3a55;
}

/* upload box */
.logo-uploader {
  width: 100%;
}

.logo-box {
  width: 100%;
  height: 150px;
  border: 1px dashed #9db7e8;
  border-radius: 10px;
  background: #f6fbff;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  cursor: pointer;
}

.logo-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #fff;
}

.logo-placeholder {
  text-align: center;
  padding: 10px;
}

.plus-ic {
  font-size: 28px;
}

.hint {
  margin-top: 6px;
  font-weight: 700;
  color: #2b3a55;
}

.sub-hint {
  margin-top: 2px;
  font-size: 12px;
  color: #6b7a99;
}

.status-row :deep(.el-form-item__content) {
  display: flex;
  align-items: center;
}

.company-table-shell {
  width: 100%;
  max-height: calc(100vh - 11em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.company-list-table {
  width: 100%;
  min-width: 1200px;
  font-size: 12px;
  line-height: 1.4;
}

.company-list-table .th,
.company-list-table .td,
.company-list-table .company-table-chip,
.company-list-table :deep(.el-button),
.company-list-table :deep(.el-icon) {
  font-size: 12px;
  line-height: 1.4;
}

.company-filter-form :deep(.el-form-item) {
  margin-right: 8px;
  margin-bottom: 0 !important;
}

.company-filter-form :deep(.el-form-item__label) {
  padding-right: 4px;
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
  overflow-wrap: anywhere;
}

.company-address-cell {
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  line-height: 1.45;
}

.company-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.company-table-row:hover .td {
  background-color: #eff6ff;
}
</style>
