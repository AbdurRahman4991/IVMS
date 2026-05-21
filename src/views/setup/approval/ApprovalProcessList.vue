<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Approval Processes</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="approval-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input
              v-model="store.filters.SearchTerm"
              placeholder="Search processes..."
              clearable
              class="!w-44"
            />
          </el-form-item>

          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-36" @change="onSearch">
              <el-option label="ID" value="Id" />
              <el-option label="Process Name" value="ProcessName" />
              <el-option label="Short Name" value="ShortName" />
              <el-option label="Table Name" value="TableName" />
              <el-option label="Form Name" value="FormName" />
              <el-option label="Module ID" value="ModuleId" />
              <el-option label="Transaction Type ID" value="TransactionTypeId" />
              <el-option label="Transaction Type" value="TransactionType" />
              <el-option label="Status" value="IsActive" />
            </el-select>
          </el-form-item>

          <el-form-item label="Order" class="!mb-0">
            <el-select v-model="store.filters.SortDirection" placeholder="Order" clearable class="!w-28" @change="onSearch">
              <el-option label="Ascending" value="ASC" />
              <el-option label="Descending" value="DESC" />
            </el-select>
          </el-form-item>

          <el-form-item class="!mb-0">
            <el-button
              class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-3"
              @click="resetFilters"
            >
              Reset
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- Actions Wrapper -->
      <div class="inventory-setup-header-actions flex flex-wrap items-center gap-2">
        <SetupPdfDownloadButton entity-name="approvalProcess" :title="title" />
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold px-3" size="small" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip content="Add New Approval Process" placement="top">
          <el-button 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex px-3" 
            size="small"
            @click="openModal()"
          >
            + Add New
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table Section -->
    <div v-loading="store.loading" class="approval-table-shell mt-2">
      <table class="approval-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center border-gray-100">SL</th>
            <th class="th">Process Name</th>
            <th class="th w-[120px]">Short Name</th>
            <th class="th w-[150px]">Table Name</th>
            <th class="th w-[150px]">Form Name</th>
            <th class="th w-[100px] text-center">Module</th>
            <th class="th w-[100px] text-center">T.Type ID</th>
            <th class="th w-[100px] text-center">T.Type</th>
            <th class="th w-[100px] text-center">Status</th>
            <th class="th w-[110px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in store.items" :key="row.id" class="approval-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>
            <td class="td font-bold text-slate-800">{{ row.processName }}</td>
            <td class="td">{{ row.shortName }}</td>
            <td class="td">{{ row.tableName || 'N/A' }}</td>
            <td class="td">{{ row.formName || 'N/A' }}</td>
            <td class="td text-center">{{ row.moduleId || 0 }}</td>
            <td class="td text-center">{{ row.transactionTypeId || 0 }}</td>
            <td class="td text-center">{{ row.transactionType || 0 }}</td>
            <td class="td text-center">
              <span
                class="px-3 py-1 rounded-full font-semibold text-[10px]"
                :class="row.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
              >
                {{ row.isActive ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <SetupRecordViewButton entity-name="approvalProcess" :record-id="row.id ?? row.Id" :title="title" />
                <el-button 
                  size="small" 
                  :icon="Edit"
                  class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                  @click="openModal(row)"
                />
                <el-button 
                  size="small" 
                  :icon="Delete"
                  class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                  @click="confirmDelete(row.id)"
                />
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && store.items.length === 0">
            <td colspan="10" class="td text-center text-gray-500 py-10 italic">
              No approval processes found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="store.pagination.total > 0" class="mt-4 flex justify-end pb-4">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        :current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        :page-sizes="[10, 20, 50, 100]"
        :total="store.pagination.total"
        @current-change="onPageChange"
        @size-change="onPageSizeChange"
      />
    </div>

    <!-- MODAL -->
    <el-dialog
      :title="isEdit ? 'Edit Approval Process' : 'Add Approval Process'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '600px' }"
      class="approval-dialog"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        class="approval-form"
      >
        <div class="form-card">
           <el-row :gutter="16">
              <el-col :span="24">
                <el-form-item label="Process Name" prop="processName">
                  <el-input v-model="form.processName" placeholder="Enter process name" />
                </el-form-item>
              </el-col>
              
              <el-col :span="24">
                <el-form-item label="Short Name" prop="shortName">
                  <el-input v-model="form.shortName" placeholder="Enter short name" />
                </el-form-item>
              </el-col>

              <el-col :span="24">
                <el-form-item label="Table Name" prop="tableName">
                  <el-input v-model="form.tableName" placeholder="Enter table name" />
                </el-form-item>
              </el-col>

              <el-col :span="24">
                <el-form-item label="Status" prop="isActive">
                  <el-switch v-model="form.isActive" active-text="Active" inactive-text="Inactive" />
                </el-form-item>
              </el-col>
           </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="isModalOpen = false">Cancel</el-button>
        <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveItem" :loading="store.submitting">
          {{ isEdit ? 'Update' : 'Save' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import SetupPdfDownloadButton from '@/components/inventory/setup/SetupPdfDownloadButton.vue'
import SetupRecordViewButton from '@/components/inventory/setup/SetupRecordViewButton.vue'
import { ref, reactive, onMounted, onBeforeUnmount, watch } from 'vue'
import { useApprovalProcessStore } from '@/stores/setup/approvalProcessStore'

let liveSearchTimer = null
import { Edit, Delete } from '@element-plus/icons-vue'
import { ElMessageBox } from 'element-plus'
import approvalProcessService from '@/services/approvalProcessService'

const store = useApprovalProcessStore()
const title = 'Approval Process'

const isModalOpen = ref(false)
const isEdit = ref(false)
const formRef = ref()

const form = reactive({
  id: null,
  processName: '',
  shortName: '',
  isActive: true,
  tableName: '',
  formName: null,
  moduleId: null,
  transactionTypeId: null,
  transactionType: null
})

const rules = {
  processName: [
    { required: true, message: 'Process name is required', trigger: 'blur' },
    { max: 150, message: 'Max 150 characters', trigger: 'blur' }
  ],
  shortName: [
    { required: true, message: 'Short name is required', trigger: 'blur' },
    { max: 50, message: 'Max 50 characters', trigger: 'blur' }
  ],
  tableName: [{ max: 150, message: 'Max 150 characters', trigger: 'blur' }],
  formName: [{ max: 150, message: 'Max 150 characters', trigger: 'blur' }]
}

const onSearch = () => store.fetchItems(1)
const onPageChange = (p) => store.fetchItems(p)
const onPageSizeChange = (s) => { store.filters.PageSize = s; onSearch(); }

function resetFilters() {
  store.resetFilters()
  onSearch()
}

function resetForm() {
  form.id = null
  form.processName = ''
  form.shortName = ''
  form.isActive = true
  form.tableName = ''
  form.formName = null
  form.moduleId = null
  form.transactionTypeId = null
  form.transactionType = null
  formRef.value?.clearValidate?.()
}

async function openModal(item = null) {
  resetForm()
  if (item) {
    isEdit.value = true
    try {
      const res = await approvalProcessService.getApprovalProcessById(item.id)
      const data = res.data?.data || res.data || item
      Object.assign(form, data)
    } catch {
      Object.assign(form, item)
    }
  } else {
    isEdit.value = false
  }
  isModalOpen.value = true
}

function confirmDelete(id) {
    ElMessageBox.confirm(
        'Are you sure you want to delete this approval process?',
        'Warning',
        {
            confirmButtonText: 'OK',
            cancelButtonText: 'Cancel',
            type: 'warning',
        }
    ).then(async () => {
        await store.deleteItem(id)
    }).catch(() => {})
}

async function saveItem() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  const payload = {
    processName: form.processName,
    shortName: form.shortName,
    isActive: form.isActive,
    tableName: form.tableName,
    formName: null,
    moduleId: null,
    transactionTypeId: null,
    transactionType: null
  }

  let success = false
  if (isEdit.value) {
    success = await store.updateItem(form.id, payload)
  } else {
    success = await store.createItem(payload)
  }

  if (success) isModalOpen.value = false
}

onMounted(() => {
  onSearch()
})

onBeforeUnmount(() => {
  clearTimeout(liveSearchTimer)
})

watch(
  () => store.filters.SearchTerm,
  () => {
    clearTimeout(liveSearchTimer)
    liveSearchTimer = setTimeout(() => {
      onSearch()
    }, 350)
  }
)
</script>

<style scoped>
.approval-table-shell {
  width: 100%;
  max-height: calc(100vh - 11em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.approval-list-table {
  width: 100%;
  min-width: 1100px;
  font-size: 12px;
  line-height: 1.4;
}

.th {
  border: 1px solid #e2e8f0;
  padding: 8px 10px;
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
  padding: 6px 10px;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
  vertical-align: middle;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  line-height: 1.45;
}

.approval-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.approval-table-row:hover .td {
  background-color: #eff6ff;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 16px;
}

.approval-filter-form :deep(.el-form-item) {
  margin-right: 8px;
  margin-bottom: 0 !important;
}

.approval-filter-form :deep(.el-form-item__label) {
  padding-right: 4px;
  font-size: 12px;
  font-weight: 600;
}
</style>
