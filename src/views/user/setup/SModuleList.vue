<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Module Lists</h2>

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
            <th v-for="f in moduleFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th w-[200px]">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in store.modules" :key="row.smId">
            <td class="td text-center font-semibold text-gray-800">
              {{ index + 1 }}
            </td>

            <td v-for="f in moduleFields" :key="f.key" class="td font-mono text-gray-800">
              {{ row?.[f.key] ?? 'N/A' }}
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
                @click="confirmDelete(row.smId)"
                class="px-3 py-1 bg-[var(--danger-btn-bg)] text-[var(--danger-btn-color)] font-bold rounded hover:opacity-90 transition-all shadow-sm text-xs"
              >
                Delete
              </button>
            </td>
          </tr>

          <tr v-if="!store.modules || store.modules.length === 0">
            <td :colspan="moduleFields.length + 2" class="td text-center text-gray-500 py-6">
              No modules found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in store.modules" :key="'card-'+row.smId"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ index + 1 }}</span>
          <span class="text-xs font-mono text-primary font-bold">{{ row?.smCode }}</span>
        </div>
        
        <div class="flex flex-col">
            <h3 class="font-bold text-gray-800 text-lg">{{ row?.smName }}</h3>
            <span class="text-xs text-gray-400">ID: {{ row?.smId }}</span>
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
                @click="confirmDelete(row.smId)"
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
      :title="isEdit ? 'Edit Module' : 'Add Module'"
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
           <el-form-item label="Module Name" prop="smName">
            <el-input v-model="form.smName" placeholder="e.g. Inventory" />
          </el-form-item>

          <el-form-item label="Module Code" prop="smCode">
            <el-input v-model="form.smCode" placeholder="e.g. INV" />
          </el-form-item>
        </div>
      </el-form>

      <template #footer>
        <el-button class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] border-none hover:opacity-90 font-bold px-6 shadow-sm" @click="isModalOpen = false">Cancel</el-button>
        <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveModule" :loading="store.submitting">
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
import { useModuleStore } from '@/stores/user/setup/moduleStore'

const store = useModuleStore()
const title = 'Module'

const isModalOpen = ref(false)
const isEdit = ref(false)
const formRef = ref()

const form = reactive({
  smId: null,
  smName: '',
  smCode: '',
})

const rules = {
  smName: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  smCode: [{ required: true, message: 'Code is required', trigger: 'blur' }],
}

const moduleFields = [
  { key: 'smCode', label: 'Code' },
  { key: 'smName', label: 'Module Name' },
]

function resetForm() {
  form.smId = null
  form.smName = ''
  form.smCode = ''
  formRef.value?.clearValidate?.()
}

function openModal(item = null) {
  resetForm()
  if (item) {
    isEdit.value = true
    form.smId = item.smId
    form.smName = item.smName
    form.smCode = item.smCode
  } else {
    isEdit.value = false
  }
  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchModules(page)
}

function confirmDelete(id) {
    if (confirm("Are you sure you want to delete this module?")) {
        store.deleteModule(id);
    }
}

async function saveModule() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  try {
    if (isEdit.value) {
      await store.updateModule(form.smId, { ...form })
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
