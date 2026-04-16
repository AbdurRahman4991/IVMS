<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Resource Lists</h2>

      <div class="flex gap-2">
        <el-button class="!bg-[var(--info-btn-bg)] !text-[var(--info-btn-color)] border-none hover:opacity-90 font-bold" @click="$router.back()">Back</el-button>
        <el-button v-can="'usersPermissionToolStripMenuItem'" class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex" @click="openModal()">
          + Add {{ title }}
        </el-button>
      </div>
    </div>

    <!-- Table (Desktop) -->
    <div class="hidden md:block max-h-[550px] overflow-y-auto overflow-x-auto border rounded shadow mt-6 bg-white">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10">
          <tr>
            <th class="th w-[100px]">SL</th>
            <th v-for="f in resourceFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th w-[200px]">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in store.resources" :key="row.rId">
            <td class="td text-center font-semibold text-gray-800">
              {{ index + 1 }}
            </td>

            <td v-for="f in resourceFields" :key="f.key" class="td font-mono text-gray-800">
              <template v-if="f.key === 'rmId'">
                <span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                  {{ getModuleName(row.rmId) }}
                </span>
              </template>
              <template v-else>
                {{ row?.[f.key] ?? 'N/A' }}
              </template>
            </td>

            <td class="td flex items-center justify-center gap-2">
              <button
                type="button"
                @click="openModal(row)"
                class="px-3 py-1 bg-[var(--primary-btn-bg)] text-[var(--primary-btn-color)] font-bold rounded hover:opacity-90 transition-all shadow-sm text-xs"
              >
                Edit
              </button>
              <button
                type="button"
                @click="confirmDelete(row.rId)"
                class="px-3 py-1 bg-[var(--danger-btn-bg)] text-[var(--danger-btn-color)] font-bold rounded hover:opacity-90 transition-all shadow-sm text-xs"
              >
                Delete
              </button>
            </td>
          </tr>

          <tr v-if="!store.resources || store.resources.length === 0">
            <td :colspan="resourceFields.length + 2" class="td text-center text-gray-500 py-6">
              No resources found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in store.resources" :key="'card-'+row.rId"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ index + 1 }}</span>
          <span class="text-xs font-semibold bg-gray-50 px-2 py-0.5 rounded">Module: {{ getModuleName(row.rmId) }}</span>
        </div>
        
        <div class="flex flex-col">
            <h3 class="font-bold text-gray-800 text-lg">{{ row?.rDisplayName }}</h3>
            <span class="text-xs font-mono text-gray-400">Target: {{ row?.rResourceName }}</span>
        </div>

        <div class="mt-2 flex justify-end gap-2">
            <el-button 
                size="small"
                class="border-none font-bold shadow-sm"
                style="background-color: var(--primary-btn-bg) !important; color: var(--primary-btn-color) !important;"
                @click="openModal(row)"
            >
                Edit
            </el-button>
            <el-button 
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

    <!-- MODAL -->
    <el-dialog
      :title="isEdit ? 'Edit Resource' : 'Add Resource'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '500px' }"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        label-position="top"
      >
        <div class="form-card p-4 rounded-lg bg-gray-50 border border-gray-100">
           <el-form-item label="Display Name" prop="rDisplayName">
            <el-input v-model="form.rDisplayName" placeholder="e.g. Purchase Order List" />
          </el-form-item>

          <el-form-item label="Resource Name" prop="rResourceName">
            <el-input v-model="form.rResourceName" placeholder="e.g. PO_LIST" />
          </el-form-item>

          <el-form-item label="Module ID" prop="rmId">
            <el-select 
              v-model="form.rmId" 
              placeholder="Select Module" 
              class="w-full"
              filterable
            >
              <el-option
                v-for="mod in moduleStore.modules"
                :key="mod.smId"
                :label="mod.smName"
                :value="mod.smId"
              />
            </el-select>
          </el-form-item>
        </div>
      </el-form>

      <template #footer>
        <el-button class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] border-none hover:opacity-90 font-bold px-6 shadow-sm" @click="isModalOpen = false">Cancel</el-button>
        <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveResource" :loading="store.submitting">
          {{ isEdit ? 'Update' : 'Save' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- Mobile FAB -->
    <div class="md:hidden fixed bottom-6 right-6 z-50">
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
import { ref, reactive, onMounted } from 'vue'
import { usePermissionStore } from '@/stores/user/setup/permissionStore'
import { useModuleStore } from '@/stores/user/setup/moduleStore'

const store = usePermissionStore()
const moduleStore = useModuleStore()
const title = 'Resource'

const isModalOpen = ref(false)
const isEdit = ref(false)
const formRef = ref()

const form = reactive({
  rId: null,
  rDisplayName: '',
  rResourceName: '',
  rmId: null,
})

const rules = {
  rDisplayName: [{ required: true, message: 'Display name is required', trigger: 'blur' }],
  rResourceName: [{ required: true, message: 'Resource name is required', trigger: 'blur' }],
  rmId: [{ required: true, message: 'Please select a module', trigger: 'change' }],
}

const resourceFields = [
  { key: 'rDisplayName', label: 'Display Name' },
  { key: 'rResourceName', label: 'Resource target' },
  { key: 'rmId', label: 'Module' },
]

function getModuleName(id) {
  const mod = moduleStore.modules.find(m => m.smId === id)
  return mod ? mod.smName : 'Unknown'
}

function resetForm() {
  form.rId = null
  form.rDisplayName = ''
  form.rResourceName = ''
  form.rmId = null
  formRef.value?.clearValidate?.()
}

function openModal(item = null) {
  resetForm()
  if (item) {
    isEdit.value = true
    form.rId = item.rId
    form.rDisplayName = item.rDisplayName
    form.rResourceName = item.rResourceName
    form.rmId = item.rmId
  } else {
    isEdit.value = false
  }
  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchResources(page)
}

function confirmDelete(id) {
    if (confirm("Are you sure you want to delete this resource?")) {
        store.deleteResource(id);
    }
}

async function saveResource() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  try {
    if (isEdit.value) {
      await store.updateResource(form.rId, { ...form })
    } else {
      await store.createResource({ ...form })
    }
    isModalOpen.value = false
  } catch (e) {
    console.error(e)
  }
}

onMounted(() => {
  store.fetchResources(1)
  // Ensure modules are loaded for the dropdown
  if (moduleStore.modules.length === 0) {
    moduleStore.fetchModules(1)
  }
})
</script>

<style scoped>
.th {
  border: 1px solid #1e40af;
  padding: 0.5rem 1rem;
  text-align: left;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
}
.td {
  border: 1px solid #d1d5db;
  padding: 0.5rem 1rem;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
}
</style>
