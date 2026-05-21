<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Company Group Lists</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="company-group-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input
              v-model="store.filters.SearchTerm"
              placeholder="Code / Name / Phone / Address"
              clearable
              class="!w-44"
            />
          </el-form-item>

          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-36">
              <el-option label="Group Code" value="code" />
              <el-option label="Group Name" value="name" />
              <el-option label="Address" value="address" />
              <el-option label="Contact No." value="phone" />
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
        <SetupPdfDownloadButton entity-name="companyGroup" :title="title" />
        <el-tooltip content="Go Back" placement="top">
          <el-button
            class="!bg-[var(--info-btn-bg)] !text-[var(--info-btn-color)] border-none hover:opacity-90 font-bold px-3"
            size="small"
            @click="$router.back()"
          >
            Back
          </el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button
            v-can:add="'groupToolStripMenuItem'"
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex px-3"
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
      class="company-group-table-shell hidden md:block mt-2"
    >
      <table class="company-group-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center">SL</th>
            <th v-for="field in groupCompanyFields" :key="field.key" class="th">
              {{ field.label }}
            </th>
            <th class="th w-[140px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredGroups" :key="row.id ?? index" class="company-group-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="field in groupCompanyFields" :key="field.key" class="td">
              <template v-if="field.key === 'icon'">
                <img
                  v-if="row.icon"
                  :src="row.icon"
                  :alt="row.name"
                  height="60"
                  width="60"
                  class="rounded border bg-white object-contain"
                />
                <span v-else class="text-gray-400">No Logo</span>
              </template>

              <template v-else-if="field.key === 'status'">
                <span
                  class="company-group-table-chip px-3 py-1 rounded-full font-semibold"
                  :class="String(row.status) === '1' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                >
                  {{ String(row.status) === '1' ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <template v-else>
                {{ row[field.key] || '-' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-2">
                <SetupRecordViewButton entity-name="companyGroup" :record-id="row.id ?? row.Id" :title="title" />
                <el-tooltip content="Edit Company Group" placement="top">
                  <el-button
                    v-can:edit="'groupToolStripMenuItem'"
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm font-bold"
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Company Group" placement="top">
                  <el-button
                    v-can:delete="'groupToolStripMenuItem'"
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm font-bold"
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredGroups.length === 0">
            <td :colspan="groupCompanyFields.length + 2" class="td text-center text-gray-500 py-10">
              No company groups found.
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
            :class="String(row.status) === '1'
              ? 'px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700'
              : 'px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700'"
          >
            {{ String(row.status) === '1' ? 'Active' : 'Inactive' }}
          </span>
        </div>

        <div class="flex gap-4 items-center">
          <template v-if="row.icon">
            <img :src="row.icon" height="50" width="50" class="rounded border bg-white object-contain" />
          </template>
          <div
            v-else
            class="w-[50px] h-[50px] rounded border bg-gray-50 flex items-center justify-center text-xs text-gray-400 font-medium"
          >
            No Logo
          </div>

          <div class="flex flex-col">
            <h3 class="font-bold text-gray-800 text-lg">{{ row.name || '-' }}</h3>
            <span class="text-sm font-mono text-gray-500">{{ row.code || '-' }}</span>
          </div>
        </div>

        <div class="text-sm text-gray-600 flex flex-col gap-1 mt-1">
          <div v-if="row.phone" class="flex items-center gap-2">
            <strong class="text-gray-400">Phone:</strong> {{ row.phone }}
          </div>
          <div v-if="row.address" class="flex items-start gap-2">
            <strong class="text-gray-400">Address:</strong> <span class="leading-tight">{{ row.address }}</span>
          </div>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <SetupRecordViewButton entity-name="companyGroup" :record-id="row.id ?? row.Id" :title="title" />
          <el-button
            v-can:edit="'groupToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
            @click="openModal(row)"
          >
            Edit
          </el-button>
          <el-button
            v-can:delete="'groupToolStripMenuItem'"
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

    <div v-if="store.pagination.total > 0" class="mt-4 flex justify-end">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        :current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        @size-change="onPageSizeChange"
        :total="store.pagination.total"
        @current-change="store.goToPage"
      />
    </div>

    <el-dialog
      :title="isEdit ? 'Edit Company Group' : 'Add Company Group'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '760px' }"
      class="company-group-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        label-position="top"
        class="company-group-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="14">
              <el-form-item label="Group Code" prop="code">
                <el-input v-model="form.code" placeholder="e.g. 1" />
              </el-form-item>
              <p v-if="store.errors?.code" class="text-xs text-red-500 mt-1 mb-3">
                {{ store.errors.code[0] || store.errors.code }}
              </p>

              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Enter company group name" />
              </el-form-item>
              <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1 mb-3">
                {{ store.errors.name[0] || store.errors.name }}
              </p>

              <el-form-item label="Address" prop="address">
                <el-input
                  v-model="form.address"
                  type="textarea"
                  :rows="4"
                  placeholder="Enter address"
                  resize="none"
                />
              </el-form-item>

              <el-form-item label="Remarks" prop="remarks">
                <el-input
                  v-model="form.remarks"
                  type="textarea"
                  :rows="3"
                  placeholder="Optional remarks"
                  resize="none"
                />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="10">
              <el-form-item label="Contact No" prop="phone">
                <el-input v-model="form.phone" placeholder="e.g. +8801XXXXXXXXX" />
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
                      <div class="sub-hint">PNG/JPG . Max 5MB</div>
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

          <el-divider class="soft-divider" />
          <el-form-item label="Description" prop="description">
            <el-input
              type="textarea"
              v-model="form.description"
              placeholder="Enter description"
              :rows="3"
              resize="none"
            />
          </el-form-item>
        </div>
      </el-form>

      <template #footer>
        <el-button
          class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] border-none hover:opacity-90 font-bold px-6 shadow-sm"
          @click="isModalOpen = false"
        >
          Cancel
        </el-button>
        <el-button
          class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm"
          @click="saveGroup"
          :loading="saving || store.submitting"
        >
          {{ isEdit ? 'Update' : 'Save' }}
        </el-button>
      </template>
    </el-dialog>

    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can:add="'groupToolStripMenuItem'">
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
import { ref, reactive, onMounted, onBeforeUnmount, watch, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Edit, Plus } from '@element-plus/icons-vue'
import { useCompanyGroupStore } from '@/stores/user/setup/companyGroupStore'

const store = useCompanyGroupStore()
const title = 'Company Group'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
const previewIcon = ref('')
let liveSearchTimer = null
let suppressNextFilterFetch = false

const form = reactive({
  id: null,
  code: '',
  name: '',
  address: '',
  remarks: '',
  phone: '',
  email: '',
  web: '',
  icon: null,
  description: '',
  status: '1',
})

const rules = {
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
}

const groupCompanyFields = [
  { key: 'code', label: 'Group Code' },
  { key: 'name', label: 'Group Name' },
  { key: 'address', label: 'Address' },
  { key: 'phone', label: 'Contact No.' },
  { key: 'icon', label: 'Logo' },
  { key: 'status', label: 'Status' },
]

const filteredGroups = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()

  let rows = [...(store.groups || [])]

  if (search) {
    rows = rows.filter((row) => {
      return [
        row.code,
        row.name,
        row.address,
        row.phone,
        row.email,
        row.web,
        row.remarks,
        row.description,
        String(row.status) === '1' ? 'active' : 'inactive',
      ].some((value) => String(value ?? '').toLowerCase().includes(search))
    })
  }

  if (sortColumn && sortDirection) {
    rows.sort((a, b) => {
      const aValue = a?.[sortColumn]
      const bValue = b?.[sortColumn]
      const result = String(aValue ?? '').localeCompare(String(bValue ?? ''), undefined, {
        numeric: true,
        sensitivity: 'base',
      })

      return sortDirection === 'desc' ? -result : result
    })
  }

  return rows
})

function beforeUpload(file) {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) ElMessage.error('Only image files allowed!')
  if (!isLt5M) ElMessage.error('Image size should be less than 5MB!')

  return isImage && isLt5M
}

function handleFileChange(file) {
  const rawFile = file.raw || file
  if (!rawFile) return

  const isValid = beforeUpload(rawFile)
  if (!isValid) return false

  const reader = new FileReader()
  reader.onload = (event) => {
    previewIcon.value = event.target?.result || ''
    form.icon = previewIcon.value
  }
  reader.readAsDataURL(rawFile)
  return false
}

function resetForm() {
  Object.assign(form, {
    id: null,
    code: '',
    name: '',
    address: '',
    remarks: '',
    phone: '',
    email: '',
    web: '',
    icon: null,
    description: '',
    status: '1',
  })

  previewIcon.value = ''
  store.clearErrors()
  formRef.value?.clearValidate?.()
}

function handleDialogClose() {
  resetForm()
  isEdit.value = false
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  store.goToPage(1)
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await store.fetchGroups(1)
}

async function openModal(item = null) {
  resetForm()

  if (item?.id) {
    isEdit.value = true

    try {
      const details = await store.getGroup(item.id)
      Object.assign(form, {
        id: details.id,
        code: details.code ?? '',
        name: details.name ?? '',
        address: details.address ?? '',
        remarks: details.remarks ?? '',
        phone: details.phone ?? '',
        email: details.email ?? '',
        web: details.web ?? '',
        icon: details.icon ?? null,
        description: details.description ?? '',
        status: String(details.status ?? '1'),
      })
      previewIcon.value = details.icon ?? ''
    } catch {
      return
    }
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

async function saveGroup() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      name: form.name.trim(),
      status: String(form.status ?? '1') === '1',
    }

    if (form.code?.trim()) payload.shortName = form.code.trim()
    if (form.address?.trim()) payload.address = form.address.trim()
    if (form.remarks?.trim()) payload.remarks = form.remarks.trim()
    if (form.phone?.trim()) payload.contactNo = form.phone.trim()
    if (form.email?.trim()) payload.email = form.email.trim()
    if (form.web?.trim()) payload.web = form.web.trim()
    if (form.description?.trim()) payload.description = form.description.trim()
    if (form.icon) payload.logo = form.icon

    if (isEdit.value) {
      await store.updateGroup({ id: form.id, ...payload })
      ElMessage.success('Company Group updated successfully!')
    } else {
      await store.addGroup(payload)
      ElMessage.success('Company Group added successfully!')
    }

    isModalOpen.value = false
    const currentPage = store.pagination?.current_page ?? 1
    const targetPage = isEdit.value ? currentPage : 1
    await store.fetchGroups(targetPage)
    resetForm()
  } catch (error) {
    ElMessage.error(store.error || error?.response?.data?.message || error?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

async function handleDelete(id) {
  try {
    await ElMessageBox.confirm('Are you sure to delete this company group?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })

    await store.deleteGroup(id)
    ElMessage.success('Company Group deleted successfully!')

    const hasDataOnCurrentPage = store.groups.length > 0
    const currentPage = store.pagination?.current_page ?? 1
    const nextPage = hasDataOnCurrentPage ? currentPage : Math.max(currentPage - 1, 1)
    await store.fetchGroups(nextPage)
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      ElMessage.error(store.error || error?.response?.data?.message || error?.message || 'Delete failed')
    }
  }
}

onMounted(async () => {
  try {
    await store.fetchGroups(1)
  } catch (error) {
    ElMessage.error(store.error || error?.response?.data?.message || 'Failed to load company groups')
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
      store.fetchGroups(1)
    }, 350)
  },
  { deep: true }
)
</script>

<style scoped>
.company-group-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.company-group-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.company-group-form :deep(.el-form-item__label) {
  font-weight: 600;
  color: #2b3a55;
}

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

.soft-divider {
  margin: 10px 0 12px;
}

.status-row :deep(.el-form-item__content) {
  display: flex;
  align-items: center;
}

.company-group-table-shell {
  width: 100%;
  max-height: calc(100vh - 11em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.company-group-list-table {
  width: 100%;
  min-width: 1000px;
  font-size: 12px;
  line-height: 1.4;
}

.company-group-list-table .th,
.company-group-list-table .td,
.company-group-list-table .company-group-table-chip,
.company-group-list-table :deep(.el-button),
.company-group-list-table :deep(.el-icon) {
  font-size: 12px;
  line-height: 1.4;
}

.company-group-filter-form :deep(.el-form-item) {
  margin-right: 8px;
  margin-bottom: 0 !important;
}

.company-group-filter-form :deep(.el-form-item__label) {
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
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  line-height: 1.45;
}

.company-group-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.company-group-table-row:hover .td {
  background-color: #eff6ff;
}
</style>
