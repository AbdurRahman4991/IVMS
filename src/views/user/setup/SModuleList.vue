<template>
  <div class="mob">
    <!-- Header Section -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">S-Module Lists</h2>

      <div class="flex gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button 
            v-can:add="'usersPermissionToolStripMenuItem'" 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex" 
            @click="openModal()"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <div class="bg-white px-3 py-2 border border-gray-200 rounded shadow-sm mt-4 mb-4">
      <el-form :inline="true" :model="store.filters" size="small" class="module-filter-form">
        <el-form-item label="Search" class="!mb-1">
          <el-input
            v-model="store.filters.SearchTerm"
            placeholder="Module / Display / Remarks"
            clearable
            class="!w-56"
          />
        </el-form-item>

        <el-form-item label="Sort By" class="!mb-1">
          <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-44">
            <el-option label="ID" value="id" />
            <el-option label="Module Name" value="moduleName" />
            <el-option label="Display Name" value="displayName" />
            <el-option label="Status" value="status" />
            <el-option label="Initial Date" value="initialDate" />
            <el-option label="Remarks" value="remarks" />
          </el-select>
        </el-form-item>

        <el-form-item label="Order" class="!mb-1">
          <el-select v-model="store.filters.SortDirection" placeholder="Order" clearable class="!w-28">
            <el-option label="Ascending" value="asc" />
            <el-option label="Descending" value="desc" />
          </el-select>
        </el-form-item>

        <el-form-item class="!mb-1">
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

    <!-- Table Section (Desktop) -->
    <div v-loading="store.loading" class="module-table-shell hidden md:block mt-6">
      <table class="module-list-table min-w-full border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center">ID</th>
            <th class="th min-w-[180px]">Module Name</th>
            <th class="th min-w-[180px]">Display Name</th>
            <th class="th w-[100px] text-center">Status</th>
            <th class="th w-[180px]">Initial Date</th>
            <th class="th min-w-[250px]">Remarks</th>
            <th class="th w-[130px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row) in filteredModules" :key="row.id" class="module-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ row.id }}
            </td>

            <td class="td font-semibold text-slate-800">
              {{ row.moduleName || '-' }}
            </td>

            <td class="td">
              {{ row.displayName || '-' }}
            </td>

            <td class="td text-center">
              <span 
                class="module-table-chip px-3 py-1 rounded-full font-semibold"
                :class="row.status ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
              >
                {{ row.status ? 'Active' : 'Inactive' }}
              </span>
            </td>

            <td class="td">
              {{ row.initialDate ? formatDate(row.initialDate) : '-' }}
            </td>

            <td class="td">
              {{ row.remarks || '-' }}
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <el-tooltip content="Edit Module" placement="top">
                  <el-button 
                    v-can:edit="'usersPermissionToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="openModal(row, 'edit')"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Module" placement="top">
                  <el-button 
                    v-can:delete="'usersPermissionToolStripMenuItem'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="confirmDelete(row.id)"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredModules.length === 0">
            <td colspan="7" class="td text-center text-gray-500 py-16 bg-gray-50 italic text-sm">
              No modules found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-24">
      <div v-for="(row) in filteredModules" :key="'card-'+row.id"
           class="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-3 relative overflow-hidden">
        
        <!-- Status Badge corner -->
        <div class="absolute top-0 right-0">
            <span 
                class="px-3 py-1 text-[9px] font-black uppercase rounded-bl-xl shadow-sm"
                :class="row.status ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
            >
                {{ row.status ? 'Active' : 'Inactive' }}
            </span>
        </div>

        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-300">ID: {{ row.id }}</span>
          <span class="text-[10px] font-bold text-gray-400 uppercase tracking-widest mr-16">
              {{ row.initialDate ? formatDate(row.initialDate) : '-' }}
          </span>
        </div>
        
        <div class="flex flex-col">
            <h3 class="font-black text-blue-900 text-lg uppercase italic tracking-tight leading-tight">
                {{ row.moduleName }}
            </h3>
            <p v-if="row.displayName" class="text-[11px] font-bold text-blue-500 uppercase tracking-widest mt-1 italic border-l-2 border-blue-500 pl-2">
                {{ row.displayName }}
            </p>
        </div>

        <div class="bg-gray-50/50 p-2 rounded-xl border border-gray-50" v-if="row.remarks">
            <span class="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1 block">Remarks</span>
            <p class="text-[11px] text-gray-600 italic leading-relaxed">"{{ row.remarks }}"</p>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-4">
            <el-button 
                v-can:edit="'usersPermissionToolStripMenuItem'"
                size="small"
                class="border-none font-bold shadow-sm flex-1 !h-10"
                style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
                @click="openModal(row, 'edit')"
            >
                Edit
            </el-button>
            <el-button 
                v-can:delete="'usersPermissionToolStripMenuItem'"
                size="small"
                class="border-none font-bold shadow-sm !h-10"
                style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
                @click="confirmDelete(row.id)"
            >
                <el-icon><Delete /></el-icon>
            </el-button>
        </div>
      </div>

      <div v-if="!store.loading && filteredModules.length === 0" class="text-center py-20 text-gray-400 italic">
          No records found.
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="(store.pagination?.total ?? 0) > 0" class="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4 px-2">
      <span class="text-xs font-bold text-gray-400 uppercase tracking-widest">Showing {{ filteredModules.length }} of {{ store.pagination.total }} records</span>
      <el-pagination
        v-model:current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        @size-change="onPageSizeChange"
        layout="total, sizes, prev, pager, next"
        :total="store.pagination.total"
        @current-change="onPageChange"
        background
        class="premium-pagination"
      />
    </div>

    <!-- Mobile FAB -->
    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can:add="'usersPermissionToolStripMenuItem'">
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
      :style="{ maxWidth: '600px' }"
      class="module-dialog"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        label-position="top"
        class="module-form"
        :disabled="isViewOnly"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :span="24">
              <el-form-item label="Module Name" prop="moduleName">
                <el-input v-model="form.moduleName" placeholder="Enter module name" />
              </el-form-item>
            </el-col>
            <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1 mb-3">{{ store.errors.name[0] || store.errors.name }}</p>
            <p v-if="store.errors?.moduleName" class="text-xs text-red-500 mt-1 mb-3">{{ store.errors.moduleName[0] || store.errors.moduleName }}</p>

            <el-col :span="24">
              <el-form-item label="Display Name" prop="displayName">
                <el-input v-model="form.displayName" placeholder="Enter display name" />
              </el-form-item>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Remarks" prop="remarks">
                <el-input v-model="form.remarks" placeholder="Enter remarks" class="font-mono" type="textarea" :rows="3" />
              </el-form-item>
            </el-col>

            <el-col :span="10">
              <el-form-item label="Status" prop="status">
                <el-radio-group v-model="form.status">
                  <el-radio :label="true">Active</el-radio>
                  <el-radio :label="false">Inactive</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <p v-if="store.errors?.status" class="text-xs text-red-500 mt-1">{{ store.errors.status[0] || store.errors.status }}</p>
          </el-row>
        </div>
      </el-form>

      <template #footer v-if="!isViewOnly">
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Module' : 'Save Module'" placement="top">
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveModule" :loading="store.submitting">
            {{ isEdit ? 'Update' : 'Save' }}
          </el-button>
        </el-tooltip>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount, watch, computed } from 'vue'
import { useModuleStore } from '@/stores/user/setup/moduleStore'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const store = useModuleStore()
const title = 'Module'

const isModalOpen = ref(false)
const isEdit = ref(false)
const isViewOnly = ref(false)
const formRef = ref()
let liveSearchTimer = null
let suppressNextFilterFetch = false
const rules = {
  moduleName: [{ required: true, message: 'Module name is required', trigger: 'blur' }],
  displayName: [{ required: true, message: 'Display name is required', trigger: 'blur' }],
  status: [{ required: true, message: 'Status is required', trigger: 'change' }],
}

const form = reactive({
  id: null,
  moduleName: '',
  displayName: '',
  status: true,
  initialDate: null,
  remarks: '',
})

const filteredModules = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()

  let rows = [...(store.modules || [])]

  if (search) {
    rows = rows.filter((row) => {
      return [
        row.id,
        row.moduleName,
        row.displayName,
        row.status ? 'active' : 'inactive',
        row.initialDate ? formatDate(row.initialDate) : '',
        row.remarks,
      ]
        .some((value) => String(value ?? '').toLowerCase().includes(search))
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

// const rules = {
//   name: [{ required: true, message: 'Module Name is required', trigger: 'blur' }],
//   code: [{ required: true, message: 'Module Code is required', trigger: 'blur' }],
// }

function resetForm() {
  Object.assign(form, {
    id: null,
    moduleName: '',
    displayName: '',
    status: true,
    initialDate: null,
    remarks: '',
  })
  isViewOnly.value = false
  formRef.value?.clearValidate?.()
}

function openModal(item = null, mode = 'create') {
  resetForm()
  if (item) {
    isEdit.value = mode === 'edit'
    isViewOnly.value = mode === 'view'
    Object.assign(form, {
      id: item.id,
      moduleName: item.moduleName,
      displayName: item.displayName || '',
      status: item.status !== false,
      initialDate: item.initialDate || null,
      remarks: item.remarks || '',
    })
  } else {
    isEdit.value = false
    isViewOnly.value = false
    form.initialDate = dayjs().toDate()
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

function formatDate(date) {
  if (!date) return '-'
  return dayjs(date).format('DD MMM YYYY, hh:mm A')
}

function confirmDelete(id) {
    ElMessageBox.confirm(
        'Are you sure you want to delete this Module?',
        'Warning',
        {
            confirmButtonText: 'OK',
            cancelButtonText: 'Cancel',
            type: 'warning',
        }
    ).then(async () => {
        await store.deleteModule(id)
    }).catch(() => {})
}

async function saveModule() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  try {
    const payload = { ...form }
    if (isEdit.value) {
      await store.updateModule(form.id, payload)
    } else {
      await store.createModule(payload)
    }
    isModalOpen.value = false
    resetForm()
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
  max-height: calc(100vh - 15em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.module-list-table {
  width: 100%;
  min-width: 1000px;
  font-size: 12px;
  line-height: 1.4;
}

.module-list-table .th,
.module-list-table .td,
.module-list-table .module-table-chip,
.module-list-table :deep(.el-button),
.module-list-table :deep(.el-icon) {
  font-size: 12px;
  line-height: 1.4;
}

.module-filter-form :deep(.el-form-item) {
  margin-right: 8px;
}

.module-filter-form :deep(.el-form-item__label) {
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
  padding: 14px;
}

.module-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.module-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.module-form :deep(.el-form-item__label) {
  font-weight: 600;
}

.premium-pagination :deep(.el-pager li) {
    background-color: white !important;
    border: 1px solid #e2e8f0;
    border-radius: 6px !important;
}

.premium-pagination :deep(.el-pager li.is-active) {
    background-color: var(--primary-btn-bg) !important;
    color: white !important;
    border: none;
}
</style>
