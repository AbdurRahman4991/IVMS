<template>
  <div class="mob">
    <!-- Header Section -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Permission Lists</h2>

      <div class="flex gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip content="Add New Permission" placement="top">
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
    <div v-loading="store.loading" class="hidden md:block max-h-[calc(100vh-15em)] overflow-y-auto overflow-x-auto border rounded shadow mt-6 bg-white">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10 text-[11px] uppercase font-black">
          <tr>
            <th class="th w-[80px] text-center border-gray-100">SL</th>
            <th v-for="f in fields" :key="f.key" class="th border-gray-100">
              {{ f.label }}
            </th>
            <th class="th w-[130px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in store.resources" :key="row.rId" class="hover:bg-blue-50/20 transition-colors">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="f in fields" :key="f.key" class="td font-mono">
              <template v-if="f.key === 'rmId'">
                  <span class="text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                    {{ getModuleName(row.rmId) }}
                  </span>
              </template>
              <template v-else-if="f.key === 'rResourceName'">
                  <span class="font-semibold text-slate-800">{{ row?.[f.key] || 'N/A' }}</span>
              </template>

              <template v-else-if="f.key === 'rStatus'">
                  <span
                    class="px-3 py-1 rounded-full text-xs font-semibold"
                    :class="row.rStatus ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                  >
                    {{ row.rStatus ? 'Active' : 'Inactive' }}
                  </span>
              </template>

              <template v-else>
                {{ row?.[f.key] ?? 'N/A' }}
              </template>
              


            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <el-tooltip content="Edit Permission" placement="top">
                  <el-button 
                    v-can="'usersPermissionToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="openModal(row, 'edit')"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Permission" placement="top">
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
            <td :colspan="fields.length + 2" class="td text-center text-gray-500 py-6">
              No permissions found.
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
          <span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
            {{ getModuleName(row.rmId) }}
          </span>
        </div>
        
        <div class="flex flex-col">
            <h3 class="font-bold text-gray-800 text-lg uppercase italic tracking-tight leading-tight">{{ row.rDisplayName }}</h3>
            <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1 italic">{{ row.rResourceName }}</p>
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
      :title="isEdit ? 'Edit Permission' : 'Add Permission'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '600px' }"
      class="permission-dialog"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        label-position="top"
        class="permission-form"
      >
        <div class="form-card">
           <el-row :gutter="16">
              
              <el-col :span="24">
                <el-form-item label="Resource Name" prop="rResourceName">
                  <el-input v-model="form.rResourceName" placeholder="e.g. user-create" class="font-mono" />
                </el-form-item>
              </el-col>
              
              <el-col :span="24">
                <el-form-item label="Display Name" prop="rDisplayName">
                  <el-input v-model="form.rDisplayName" placeholder="e.g. User Create" />
                </el-form-item>
              </el-col>

              <el-col :span="24">
                <el-form-item label=" R M ID  " prop="rmId">
                    <el-select
                        v-model="form.rmId"
                        placeholder="Select Module"
                        class="w-full"
                        clearable
                        filterable
                    >
                        <el-option
                            v-for="mod in moduleStore.modules"
                            :key="mod.id"
                            :label="mod.moduleName"
                            :value="mod.id"
                        />
                    </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="Tag" prop="rTag">
                  <el-input v-model="form.rTag" placeholder="Enter tag" class="font-mono" />
                </el-form-item>
              </el-col>

              <el-col :xs="24" :md="12">
                <el-form-item label="Status" prop="rStatus">
                  <el-radio-group v-model="form.rStatus">
                    <el-radio :label="true">Active</el-radio>
                    <el-radio :label="false">Inactive</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>

           </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Permission' : 'Save Permission'" placement="top">
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="savePermission" :loading="store.submitting">
            {{ isEdit ? 'Update' : 'Save' }}
          </el-button>
        </el-tooltip>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { usePermissionStore } from '@/stores/user/setup/permissionStore'
import { useModuleStore } from '@/stores/user/setup/moduleStore'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessageBox } from 'element-plus'
import { issueReturnRules } from '@/validation/Rules'

const store = usePermissionStore()
const moduleStore = useModuleStore()
const title = 'Permission'
const rules = issueReturnRules

const isModalOpen = ref(false)
const isEdit = ref(false)
const formRef = ref()

const form = reactive({
  rId: null,
  rmId: null,
  rDisplayName: '',
  rResourceName: '',
  rTag: '',
  rStatus: true
})


const fields = [
  
  { key: 'rResourceName', label: 'Resource Name' },
  { key: 'rDisplayName', label: 'Display Name' },
  { key: 'rmId', label: 'Module' },
  { key: 'rTag', label: 'Tag' },
  { key: 'rStatus', label: 'Status' },
 
]

function getModuleName(id) {
  const mod = moduleStore.modules.find(m => m.id === id)
  return mod ? mod.moduleName  : (id || 'N/A')
}

function resetForm() {
  form.rId = null
  form.rmId = null
  form.rDisplayName = ''
  form.rResourceName = ''
  form.rTag = ''
  form.rStatus = true
  formRef.value?.clearValidate?.()
}

function openModal(item = null, mode = 'create') {
  resetForm()
  if (item) {
    isEdit.value = mode === 'edit'
    form.rId = item.rId
    form.rmId = item.rmId
    form.rDisplayName = item.rDisplayName
    form.rResourceName = item.rResourceName
    form.rTag = item.rTag
    form.rStatus = item.rStatus ? '1' : '0'
  } else {
    isEdit.value = false
  }
  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchResources(page)
}

function confirmDelete(id) {
    ElMessageBox.confirm(
        'Are you sure you want to delete this Permission?',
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
async function savePermission() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  try {
    const payload = {
      rResourceName: form.rResourceName,
      rDisplayName: form.rDisplayName,
      rmId: form.rmId,
      rStatus: form.rStatus === true || form.rStatus === 'true',
      rTag: form.rTag
    }

    console.log("Final Payload:", payload)

    if (isEdit.value) {
      await store.updateResource(form.rId, payload)
    } else {
      await store.createResource(payload)
    }

    isModalOpen.value = false
  } catch (e) {
    console.error(e)
  }
}

onMounted(() => {
  store.fetchResources(1)
  moduleStore.fetchModules()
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

.permission-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.permission-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.permission-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>
