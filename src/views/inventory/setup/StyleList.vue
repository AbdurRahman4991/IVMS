<template>
  <div class="mob">
    <!-- Header Section -->
    <div class="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
      <div>
        <h2 class="text-xl md:text-2xl font-bold text-gray-800 flex items-center gap-2">
          <el-icon class="text-indigo-600"><Collection /></el-icon>
          Style Lists
        </h2>
        <p class="text-sm text-gray-500 mt-1">Manage and organize your item styles</p>
      </div>

      <div class="flex items-center gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold px-4 md:px-6 shadow-sm shadow-indigo-50 transition-all rounded-lg" @click="$router.back()">
            <el-icon class="mr-1"><Back /></el-icon> Back
          </el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button 
            v-can:add="'styleDetailToolStripMenuItem'" 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold px-4 md:px-8 shadow-sm shadow-indigo-100 transition-all rounded-lg hidden md:inline-flex" 
            @click="openModal()"
          >
            <el-icon class="mr-1"><Plus /></el-icon> Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table Section (Desktop) -->
    <div class="hidden md:block max-h-[600px] overflow-y-auto overflow-x-auto border border-gray-100 rounded-2xl shadow-xl bg-white">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10">
          <tr>
            <th class="th w-[70px] text-center">SL</th>
            <th v-for="f in styleFields" :key="f.key" class="th py-4">
              {{ f.label }}
            </th>
            <th class="th w-[130px] text-center">Action</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-gray-50">
          <tr v-for="(row, index) in (store.styles ?? [])" :key="row.id ?? index" class="hover:bg-indigo-50/30 transition-colors group">
            <td class="td text-center font-bold text-gray-400">
              {{ index + 1 }}
            </td>

            <td v-for="f in styleFields" :key="f.key" class="td font-medium">
              <!-- Status -->
              <template v-if="f.key === 'status'">
                <span
                   class="px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter"
                  :class="String(row?.status) === '1' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                >
                  {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <!-- Other -->
              <template v-else>
                <div class="truncate max-w-[150px]" :title="row?.[f.key]">
                    {{ row?.[f.key] ?? 'N/A' }}
                </div>
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-2">
                <el-tooltip content="Edit Style" placement="top">
                  <el-button
                    v-can:edit="'styleDetailToolStripMenuItem'"
                    size="small"
                    circle
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-md transition-all hover:scale-110"
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Style" placement="top">
                  <el-button
                    v-can:delete="'styleDetailToolStripMenuItem'"
                    size="small"
                    circle
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-md transition-all hover:scale-110"
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>

          <tr v-if="!store.styles || store.styles.length === 0">
            <td :colspan="styleFields.length + 2" class="td text-center py-20 bg-gray-50">
              <div class="flex flex-col items-center">
                <el-icon class="text-5xl text-gray-200 mb-2"><Collection /></el-icon>
                <p class="text-gray-400 font-medium font-mono">No styles found.</p>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div class="md:hidden mt-4 space-y-4 pb-20">
      <div v-for="(row, index) in (store.styles ?? [])" :key="'card-'+(row.id ?? index)"
        class="bg-white rounded-2xl shadow-lg border border-gray-100 p-5 relative overflow-hidden active:scale-[0.98] transition-all">
        
        <!-- Background Accent -->
        <div class="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-[100px] -mr-8 -mt-8 opacity-40"></div>

        <div class="flex justify-between items-start mb-4 relative z-1">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-100 font-bold">
              {{ index + 1 }}
            </div>
            <div>
              <h3 class="font-bold text-gray-800 text-lg leading-tight uppercase tracking-tight italic line-clamp-1">{{ row.style }}</h3>
              <p class="text-xs font-bold text-indigo-500 uppercase tracking-widest mt-0.5">{{ row.custom_code }}</p>
            </div>
          </div>
          <span
            class="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter"
            :class="String(row?.status) === '1' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
          >
            {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
          </span>
        </div>

        <div class="flex justify-end gap-3 mt-5 pt-3 border-t border-gray-50 relative z-1">
          <el-button 
            v-can:edit="'styleDetailToolStripMenuItem'"
            size="large" 
            class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-md font-bold rounded-xl flex-1 max-w-[120px]" 
            @click="openModal(row)"
          >
            <el-icon class="mr-1"><Edit /></el-icon> Edit
          </el-button>
          <el-button 
            v-can:delete="'styleDetailToolStripMenuItem'"
            size="large" 
            class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-md font-bold rounded-xl flex-1 max-w-[120px]" 
            @click="handleDelete(row.id)"
          >
            <el-icon class="mr-1"><Delete /></el-icon> Delete
          </el-button>
        </div>
      </div>

      <div v-if="!store.styles || store.styles.length === 0" class="text-center py-10">
        <el-icon class="text-6xl text-gray-100 mb-2"><Collection /></el-icon>
        <p class="text-gray-400 font-bold uppercase tracking-widest text-sm">No Styles Found</p>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="(store.pagination?.total ?? 0) > 0" class="mt-8 flex justify-center md:justify-end">
      <el-pagination
        background
        layout="prev, pager, next, total"
        :current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        :total="store.pagination.total"
        @current-change="onPageChange"
        class="custom-pagination"
      />
    </div>

    <!-- Mobile FAB for Add Style -->
    <div class="md:hidden fixed bottom-6 right-6 z-[100]" v-can:add="'styleDetailToolStripMenuItem'">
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
      :title="isEdit ? 'Edit Style' : 'Add Style'"
      v-model="isModalOpen"
      :width="windowWidth < 768 ? '95%' : '600px'"
      class="style-dialog premium-modal"
      :close-on-click-modal="false"
      @close="handleDialogClose"
      :show-close="false"
    >
      <template #header>
        <div class="flex justify-between items-center bg-gray-50/50 p-6 border-b border-gray-100 rounded-t-2xl">
          <div>
            <h3 class="text-xl font-black text-gray-800 flex items-center gap-2">
              <el-icon class="text-indigo-600"><component :is="isEdit ? Edit : Plus" /></el-icon>
              {{ isEdit ? 'Edit Style' : 'Add New Style' }}
            </h3>
            <p class="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Provide style information</p>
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
        class="style-form p-6"
      >
        <div class="form-card p-6 bg-indigo-50/30 border border-indigo-100 rounded-2xl">
          <el-row :gutter="20">
            <el-col :xs="24" :md="24">
              <el-form-item label="Custom Code" prop="custom_code">
                <el-input v-model="form.custom_code" placeholder="Enter custom code" class="premium-input" />
              </el-form-item>

              <el-form-item label="Style Name" prop="styleDetailToolStripMenuItem">
                <el-input v-model="form.style" placeholder="Enter style name" class="premium-input" />
              </el-form-item>

              <el-form-item label="Status" prop="status">
                <el-switch v-model="form.active" active-text="Active" inactive-text="Inactive" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <div class="flex justify-end gap-3 p-6 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl">
          <el-tooltip content="Cancel and Close" placement="top">
            <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-8 !h-12 !rounded-xl shadow-lg shadow-red-100 transition-all active:scale-95" @click="isModalOpen = false">Cancel</el-button>
          </el-tooltip>
          <el-tooltip :content="isEdit ? 'Update Style' : 'Save Style'" placement="top">
            <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-12 !h-12 !rounded-xl shadow-lg shadow-indigo-100 transition-all active:scale-95" @click="saveStyle" :loading="saving">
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
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit, Delete, Plus, Back, Collection, Close, Check } from '@element-plus/icons-vue'
import { useStyleStore } from '@/stores/inventory/setup/styleStore'

const store = useStyleStore()
const title = 'Style'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)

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
  custom_code: '',
  style: '',
  active: true, // UI checkbox -> status
})

function activeToStatus(active) {
  return active ? '1' : '0'
}
function statusToActive(status) {
  return String(status ?? '1') === '1'
}

const rules = {
  custom_code: [{ required: true, message: 'Custom Code is required', trigger: 'blur' }],
  style: [{ required: true, message: 'Style is required', trigger: 'blur' }],
}

const styleFields = [
  { key: 'custom_code', label: 'Custom Code' },
  { key: 'styleDetailToolStripMenuItem', label: 'Style' },
  { key: 'status', label: 'Status' },
]

function resetForm() {
  form.id = null
  form.custom_code = ''
  form.style = ''
  form.active = true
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
    form.custom_code = item.custom_code ?? ''
    form.style = item.style ?? ''
    form.active = statusToActive(item.status)
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchStyles(page)
}

async function saveStyle() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      custom_code: form.custom_code,
      style: form.style,
      status: activeToStatus(form.active),
    }

    if (isEdit.value) {
      await store.updateStyle(payload)
      ElMessage.success('Style updated successfully!')
    } else {
      await store.addStyle(payload)
      ElMessage.success('Style added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchStyles(store.pagination?.current_page ?? 1)
  } catch (e) {
    ElMessage.error(e?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this style?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteStyle(id)
    ElMessage.success('Style deleted successfully!')
    store.fetchStyles(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}

onMounted(async () => {
  await store.fetchStyles(1)
})
</script>

<style scoped lang="postcss">
.th {
    border: 1px solid #e2e8f0;
    padding: 1rem;
    white-space: nowrap;
    background-color: var(--table-header-bg);
    color: var(--table-header-color);
    text-transform: uppercase;
    font-weight: 800;
    letter-spacing: -0.025em;
}

.td {
    border: 1px solid #f8fafc;
    padding: 1rem;
    white-space: nowrap;
    background-color: var(--table-body-bg);
    color: var(--table-body-color);
}

.style-dialog :deep(.el-dialog) {
    @apply rounded-3xl overflow-hidden border-none shadow-2xl;
}

.style-dialog :deep(.el-dialog__header) {
    @apply p-0;
}

.style-dialog :deep(.el-dialog__body) {
    @apply p-0;
}

.premium-input :deep(.el-input__wrapper) {
    @apply rounded-xl bg-white border-gray-100 shadow-none hover:border-indigo-300 transition-all;
}

.custom-pagination :deep(.el-pager li) {
    @apply rounded-lg font-bold border-none transition-all;
}

.custom-pagination :deep(.el-pager li.is-active) {
    @apply bg-indigo-600 !text-white shadow-lg shadow-indigo-200;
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
