<template>
  <div class="mob">
    <!-- Header Section -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Resource Lists</h2>

      <div class="flex gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button 
            v-can="'usersPermissionToolStripMenuItem'" 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex" 
            @click="openModal()"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table Section (Desktop) -->
    <div v-loading="store.loading" class="hidden md:block max-h-[550px] overflow-y-auto overflow-x-auto border rounded shadow mt-6 bg-white text-gray-700">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10 text-[11px] uppercase font-black">
          <tr>
            <th class="th w-[80px] text-center border-gray-100">SL</th>
            <th v-for="f in resourceFields" :key="f.key" class="th border-gray-100">
              {{ f.label }}
            </th>
            <th class="th w-[130px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in store.resources" :key="row.rId" class="hover:bg-blue-50/20 transition-colors">
            <td class="td text-center font-semibold text-gray-600 bg-gray-50/10">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="f in resourceFields" :key="f.key" class="td font-mono">
              <template v-if="f.key === 'module_id'">
                  <span class="text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-100 uppercase text-[10px]">
                    {{ getModuleName(row.smId) }}
                  </span>
              </template>
              <template v-else-if="f.key === 'rResourceName'">
                  <span class="text-green-700 font-bold bg-green-50 px-2 py-0.5 rounded border border-green-100 uppercase text-[10px]">
                    {{ getCompanyName(row.rResourceName) }}
                  </span>
              </template>
              <template v-else-if="f.key === 'rDisplayName'">
                  <span class="text-primary font-bold">{{ row?.[f.key] || 'N/A' }}</span>
              </template>
              <template v-else>
                {{ row?.[f.key] ?? 'N/A' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <el-tooltip content="Edit Resource" placement="top">
                  <el-button 
                    v-can="'usersPermissionToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="openModal(row, 'edit')"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Resource" placement="top">
                  <el-button 
                    v-can="'usersPermissionToolStripMenuItem'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="confirmDelete(row.rId)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && (!store.resources || store.resources.length === 0)">
            <td :colspan="resourceFields.length + 2" class="td text-center text-gray-500 py-6">
              No resources found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in store.resources" :key="'card-'+row.rId"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</span>
          <span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
            Active
          </span>
        </div>
        
        <div class="flex flex-col">
            <h3 class="font-bold text-gray-800 text-lg uppercase italic tracking-tight leading-tight">{{ row.rDisplayName }}</h3>
            <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1 italic">{{ getModuleName(row.smId) }} / {{ getCompanyName(row.rResourceName) }}</p>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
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
                @click="confirmDelete(row.rId)"
            >
                Delete
            </el-button>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="(store.pagination?.total ?? 0) > 0" class="mt-4 flex justify-end">
      <el-pagination
        background
        layout="prev, pager, next, total"
        :current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        :total="store.pagination.total"
        @current-change="onPageChange"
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
      :title="isEdit ? 'Edit Resource' : 'Add Resource'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '760px' }"
      class="resource-dialog"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        label-position="top"
        class="resource-form"
        :disabled="isViewOnly"
      >
        <div class="form-card">
           <el-row :gutter="16">
              <el-col :xs="24" :md="12">
                <el-form-item label="Module Name" prop="smId">
                  <el-select v-model="form.smId" placeholder="Select Module" class="w-full" filterable>
                    <el-option v-for="mod in moduleStore.modules" :key="mod.id" :label="mod.name" :value="mod.id" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :xs="24" :md="12">
                <el-form-item label="Display Name" prop="rDisplayName">
                  <el-input v-model="form.rDisplayName" placeholder="e.g. Add Item" />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :md="24">
                <el-form-item label="Company Name" prop="rResourceName">
                  <el-select v-model="form.rResourceName" placeholder="Select Company" class="w-full" filterable>
                    <el-option v-for="comp in companyStore.companies" :key="comp.id" :label="comp.name" :value="String(comp.id)" />
                  </el-select>
                </el-form-item>
              </el-col>
           </el-row>
        </div>
      </el-form>

      <template #footer v-if="!isViewOnly">
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Resource' : 'Save Resource'" placement="top">
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveResource" :loading="store.submitting">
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
import { ref, reactive, onMounted, computed } from 'vue'
import { usePermissionStore } from '@/stores/user/setup/permissionStore'
import { useModuleStore } from '@/stores/user/setup/moduleStore'
import { useCompanyStore } from '@/stores/user/setup/companyStore'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessageBox } from 'element-plus'

const store = usePermissionStore()
const moduleStore = useModuleStore()
const companyStore = useCompanyStore()
const title = 'Resource'

const isModalOpen = ref(false)
const isEdit = ref(false)
const isViewOnly = ref(false)
const formRef = ref()

const form = reactive({
  rId: null,
  smId: null,
  rResourceName: '',
  rDisplayName: '',
})

const rules = {
  smId: [{ required: true, message: 'Module Name is required', trigger: 'change' }],
  rDisplayName: [{ required: true, message: 'Display Name is required', trigger: 'blur' }],
  rResourceName: [{ required: true, message: 'Company Name is required', trigger: 'change' }],
}

const resourceFields = [
  { key: 'module_id', label: 'Module Name' },
  { key: 'rDisplayName', label: 'Display Name' },
  { key: 'rResourceName', label: 'Company Name' },
]

function getModuleName(id) {
  const mod = moduleStore.modules.find(m => m.id === id)
  return mod ? mod.name : 'Unknown'
}

function getCompanyName(id) {
    const comp = companyStore.companies.find(c => String(c.id) === String(id))
    return comp ? comp.name : (id || 'Unknown')
}

function resetForm() {
  form.rId = null
  form.smId = null
  form.rResourceName = ''
  form.rDisplayName = ''
  isViewOnly.value = false
  formRef.value?.clearValidate?.()
}

function openModal(item = null, mode = 'create') {
  resetForm()
  if (item) {
    isEdit.value = mode === 'edit'
    isViewOnly.value = mode === 'view'
    form.rId = item.rId
    form.smId = item.smId
    form.rResourceName = String(item.rResourceName || '')
    form.rDisplayName = item.rDisplayName
  } else {
    isEdit.value = false
    isViewOnly.value = false
  }
  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchResources(page)
}

function confirmDelete(id) {
    ElMessageBox.confirm(
        'Are you sure you want to delete this Resource?',
        'Warning',
        {
            confirmButtonText: 'OK',
            cancelButtonText: 'Cancel',
            type: 'warning',
        }
    ).then(async () => {
        await store.deleteResource(id)
    }).catch(() => {})
}

async function saveResource() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  try {
    if (isEdit.value) {
      await store.updateResource(form.rId, { ...form })
    } else {
      await store.addResource({ ...form })
    }
    isModalOpen.value = false
  } catch (e) {
    console.error(e)
  }
}

onMounted(async () => {
  store.fetchResources(1)
  // Fetch modules and companies for lookups
  moduleStore.fetchModules(1, 1000)
  companyStore.fetchCompanies(1)
})
</script>


<style scoped>
.th {
    border: 1px solid #e2e8f0;
    padding: 0.75rem 1rem;
    background-color: var(--table-header-bg);
    color: var(--table-header-color);
    text-transform: uppercase;
    font-weight: 700;
}

.td {
    border: 1px solid #f1f5f9;
    padding: 0.75rem 1rem;
    background-color: var(--table-body-bg);
    color: var(--table-body-color);
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.resource-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.resource-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.resource-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>
