<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">S-Module Lists</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="module-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input
              v-model="store.filters.SearchTerm"
              placeholder="Module / Display / Remarks"
              clearable
              class="!w-48"
            />
          </el-form-item>

          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-36">
              <el-option label="ID" value="id" />
              <el-option label="Module Name" value="moduleName" />
              <el-option label="Display Name" value="displayName" />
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

      <!-- Action Buttons -->
      <div class="inventory-setup-header-actions flex flex-wrap items-center gap-2">
        <SetupPdfDownloadButton entity-name="smodule" :title="title" />
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button 
            v-can="'usersPermissionToolStripMenuItem'" 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold" 
            @click="openModal()"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table Section (Desktop) -->
    <div v-loading="store.loading" class="module-table-shell hidden md:block mt-2">
      <table class="module-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center border-gray-100">ID</th>
            <th class="th border-gray-100">Module Name</th>
            <th class="th border-gray-100">Display Name</th>
            <th class="th w-[120px] text-center border-gray-100">Status</th>
            <th class="th border-gray-100 min-w-[200px]">Remarks</th>
            <th class="th w-[120px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row) in store.modules" :key="row.id" class="module-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ row.id }}
            </td>

            <td class="td font-bold text-slate-800 whitespace-normal break-words leading-snug">
              {{ row.moduleName || 'N/A' }}
            </td>

            <td class="td whitespace-normal break-words leading-snug">
              {{ row.displayName || 'N/A' }}
            </td>

            <td class="td text-center">
              <span 
                class="module-table-chip px-3 py-1 rounded-full font-semibold text-[11px]"
                :class="row.status ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
              >
                {{ row.status ? 'Active' : 'Inactive' }}
              </span>
            </td>

            <td class="td">
              <span class="text-gray-500 italic text-[11px] whitespace-normal break-words leading-tight">
                {{ row.remarks || '-' }}
              </span>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <SetupRecordViewButton entity-name="smodule" :record-id="row.id ?? row.mId ?? row.MId" :title="title" />
                <el-tooltip content="Edit Module" placement="top">
                  <el-button 
                    v-can="'usersPermissionToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="openModal(row, 'edit')"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Module" placement="top">
                  <el-button 
                    v-can="'usersPermissionToolStripMenuItem'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="confirmDelete(row.id)"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && store.modules.length === 0">
            <td colspan="6" class="td text-center text-gray-500 py-10 italic">
              No modules found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-24">
      <div v-for="(row) in store.modules" :key="'card-'+row.id"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">ID: {{ row.id }}</span>
          <span :class="row.status ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'" class="px-2 py-0.5 rounded-full text-[10px] font-bold">
            {{ row.status ? 'Active' : 'Inactive' }}
          </span>
        </div>
        
        <div class="flex flex-col">
            <h3 class="font-bold text-gray-800 text-lg uppercase tracking-tight leading-tight">
                {{ row.moduleName }}
            </h3>
            <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1">
                {{ row.displayName }}
            </p>
            <p v-if="row.remarks" class="text-[11px] text-gray-400 italic mt-2 border-l-2 border-gray-100 pl-2">
              {{ row.remarks }}
            </p>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <SetupRecordViewButton entity-name="smodule" :record-id="row.id ?? row.mId ?? row.MId" :title="title" />
            <el-button 
                v-can="'usersPermissionToolStripMenuItem'"
                size="small"
                class="border-none font-bold shadow-sm"
                style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
                @click="openModal(row, 'edit')"
            >
                Edit
            </el-button>
            <el-button 
                v-can="'usersPermissionToolStripMenuItem'"
                size="small"
                class="border-none font-bold shadow-sm"
                style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
                @click="confirmDelete(row.id)"
            >
                Delete
            </el-button>
        </div>
      </div>
      <div v-if="!store.loading && store.modules.length === 0" class="text-center py-10 text-gray-500 italic">
          No records found.
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="(store.pagination?.total ?? 0) > 0" class="mt-4 flex justify-end pb-4">
      <el-pagination
        v-model:current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        @size-change="onPageSizeChange"
        layout="total, sizes, prev, pager, next"
        :total="store.pagination.total"
        @current-change="onPageChange"
        background
      />
    </div>

    <!-- Mobile FAB -->
    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can="'usersPermissionToolStripMenuItem'">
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
      :title="isEdit ? 'Edit Module' : 'Add Module'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '500px' }"
      class="module-dialog !rounded-xl"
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
        class="module-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :span="24">
              <el-form-item label="Module Name" prop="moduleName">
                <el-input v-model="form.moduleName" placeholder="Enter module name" />
              </el-form-item>
              <p v-if="store.errors.moduleName || store.errors.ModuleName || store.errors.name || store.errors.Name || store.errors.sModuleName" class="text-xs text-red-500 -mt-2 mb-2">
                {{ store.errors.moduleName || store.errors.ModuleName || store.errors.name || store.errors.Name || store.errors.sModuleName }}
              </p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Display Name" prop="displayName">
                <el-input v-model="form.displayName" placeholder="Enter display name" />
              </el-form-item>
              <p v-if="store.errors.displayName || store.errors.DisplayName || store.errors.sModuleDisplayName" class="text-xs text-red-500 -mt-2 mb-2">
                {{ store.errors.displayName || store.errors.DisplayName || store.errors.sModuleDisplayName }}
              </p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Remarks" prop="remarks">
                <el-input v-model="form.remarks" placeholder="Enter remarks" type="textarea" :rows="3" />
              </el-form-item>
              <p v-if="store.errors.remarks || store.errors.Remarks || store.errors.sRemarks" class="text-xs text-red-500 -mt-2 mb-2">
                {{ store.errors.remarks || store.errors.Remarks || store.errors.sRemarks }}
              </p>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Status" prop="status">
                <div class="w-full rounded-xl border border-blue-100 bg-white px-4 py-2 flex items-center justify-between shadow-sm">
                  <div>
                    <p class="font-bold text-slate-800 text-sm">{{ form.status ? 'Active' : 'Inactive' }}</p>
                    <p class="text-[10px] text-slate-500">Enable or disable this module.</p>
                  </div>
                  <el-switch v-model="form.status" inline-prompt active-text="ON" inactive-text="OFF" />
                </div>
              </el-form-item>
              <p v-if="store.errors.status || store.errors.Status || store.errors.sStatus" class="text-xs text-red-500 -mt-2 mb-2">
                {{ store.errors.status || store.errors.Status || store.errors.sStatus }}
              </p>
            </el-col>
          </el-row>

          <!-- Backend Validation Errors Summary -->
          <div v-if="Object.keys(store.errors).length > 0" class="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg">
            <p class="text-xs font-bold text-red-600 mb-1">Please correct the following errors:</p>
            <ul class="list-disc list-inside">
              <li v-for="(err, key) in store.errors" :key="key" class="text-[11px] text-red-500 font-medium capitalize">
                {{ key }}: {{ err }}
              </li>
            </ul>
          </div>
        </div>
      </el-form>

      <template #footer>
        <div class="flex justify-end gap-2">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6 shadow-sm" @click="isModalOpen = false">Cancel</el-button>
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveModule" :loading="store.submitting">
            {{ isEdit ? 'Update' : 'Save' }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import SetupPdfDownloadButton from '@/components/inventory/setup/SetupPdfDownloadButton.vue'
import SetupRecordViewButton from '@/components/inventory/setup/SetupRecordViewButton.vue'
import { ref, reactive, onMounted, onBeforeUnmount, watch } from 'vue'
import { useModuleStore } from '@/stores/user/setup/moduleStore'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const store = useModuleStore()
const title = 'Module'

const isModalOpen = ref(false)
const isEdit = ref(false)
const formRef = ref()
let liveSearchTimer = null
let suppressNextFilterFetch = false

const rules = {
  moduleName: [{ required: true, message: 'Module name is required', trigger: 'blur' }],
  displayName: [{ required: true, message: 'Display name is required', trigger: 'blur' }],
}

const form = reactive({
  id: null,
  moduleName: '',
  displayName: '',
  status: true,
  initialDate: null,
  remarks: '',
})

function resetForm() {
  Object.assign(form, {
    id: null,
    moduleName: '',
    displayName: '',
    status: true,
    initialDate: null,
    remarks: '',
  })
  formRef.value?.clearValidate?.()
  store.clearErrors()
}

function handleDialogClose() {
  resetForm()
  isEdit.value = false
}

function openModal(item = null, mode = 'create') {
  resetForm()
  if (item) {
    isEdit.value = mode === 'edit'
    Object.assign(form, {
      id: item.id,
      moduleName: item.moduleName,
      displayName: item.displayName || '',
      status: !!item.status,
      initialDate: item.initialDate || null,
      remarks: item.remarks || '',
    })
  } else {
    isEdit.value = false
    form.initialDate = dayjs().toISOString()
  }
  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchModules(page)
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  onPageChange(1)
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await store.fetchModules(1)
}

function confirmDelete(id) {
    ElMessageBox.confirm(
        'Are you sure you want to delete this Module?',
        'Warning',
        { confirmButtonText: 'OK', cancelButtonText: 'Cancel', type: 'warning' }
    ).then(async () => {
        await store.deleteModule(id)
    }).catch(() => {})
}

async function saveModule() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  store.clearErrors()
  try {
    if (isEdit.value) {
      await store.updateModule(form.id, { ...form })
    } else {
      await store.createModule({ ...form })
    }
    isModalOpen.value = false
  } catch (e) {
    console.error(e)
  }
}

onMounted(() => {
  store.fetchModules(1)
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
      store.fetchModules(1)
    }, 350)
  },
  { deep: true }
)
</script>

<style scoped>
.module-table-shell {
  width: 100%;
  max-height: calc(100vh - 11em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.module-list-table {
  width: 100%;
  min-width: 900px;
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

.module-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.module-table-row:hover .td {
  background-color: #eff6ff;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 16px;
}

.module-filter-form :deep(.el-form-item) {
  margin-right: 8px;
  margin-bottom: 0 !important;
}

.module-filter-form :deep(.el-form-item__label) {
  font-weight: 600;
  font-size: 12px;
  padding-right: 4px;
}
</style>
