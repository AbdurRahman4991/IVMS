<template>
  <div class="mob">
    <!-- Header Section -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Origin Lists</h2>

      <div class="inventory-setup-header-actions flex flex-wrap items-center gap-2">
        <SetupPdfDownloadButton entity-name="origin" :title="title" />
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button 
            v-can:add="'originToolStripMenuItem'" 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex" 
            @click="openModal()"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table Section (Desktop) -->
    <div v-loading="loading" class="hidden md:block max-h-[550px] overflow-y-auto overflow-x-auto border rounded shadow mt-6 bg-white text-gray-700">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10 text-[11px] uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center border-gray-100">SL</th>
            <th v-for="f in originFields" :key="f.key" class="th border-gray-100">
              {{ f.label }}
            </th>
            <th class="th w-[130px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in (store.origins ?? [])" :key="row.id ?? index" class="hover:bg-blue-50/20 transition-colors">
            <td class="td text-center font-semibold text-gray-600 bg-gray-50/10">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="f in originFields" :key="f.key" class="td font-mono">
              <!-- Status -->
              <template v-if="f.key === 'status'">
                <span
                  :class="String(row?.status) === '1'
                    ? 'text-green-600 font-bold uppercase text-[10px]'
                    : 'text-red-600 font-bold uppercase text-[10px]'"
                >
                  {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <!-- Other -->
              <template v-else>
                {{ row?.[f.key] ?? 'N/A' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <SetupRecordViewButton entity-name="origin" :record-id="row.id ?? row.Id" :title="title" />
                <el-tooltip content="Edit Origin" placement="top">
                  <el-button 
                    v-can:edit="'originToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Origin" placement="top">
                  <el-button 
                    v-can:delete="'originToolStripMenuItem'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>

          <tr v-if="!loading && (!store.origins || store.origins.length === 0)">
            <td :colspan="originFields.length + 2" class="td text-center text-gray-500 py-6">
              No origins found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in (store.origins ?? [])" :key="'card-'+(row.id ?? index)"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</span>
          <span :class="String(row?.status) === '1' ? 'px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-green-100 text-green-700' : 'px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-red-100 text-red-700'">
            {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
          </span>
        </div>
        
        <div class="flex flex-col">
            <h3 class="font-bold text-gray-800 text-lg uppercase italic tracking-tight leading-tight">{{ row.origin }}</h3>
            <p v-if="row.country" class="text-xs text-blue-600 font-bold uppercase tracking-wider mt-1">{{ row.country }}</p>
            <p class="text-[10px] font-mono text-gray-400 uppercase mt-0.5 italic">{{ row.custom_code }}</p>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <SetupRecordViewButton entity-name="origin" :record-id="row.id ?? row.Id" :title="title" />
            <el-button 
                v-can:edit="'originToolStripMenuItem'"
                size="small"
                class="border-none font-bold shadow-sm"
                style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
                @click="openModal(row)"
            >
                Edit
            </el-button>
            <el-button 
                v-can:delete="'originToolStripMenuItem'"
                size="small"
                class="border-none font-bold shadow-sm"
                style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
                @click="handleDelete(row.id)"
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
      :title="isEdit ? 'Edit Origin' : 'Add Origin'"
      v-model="isModalOpen"
      width="760px"
      class="origin-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        class="origin-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :span="24">
              <el-form-item label="New Origin" prop="origin_type">
                <el-select v-model="form.origin_type" placeholder="Select type" filterable clearable class="w-full premium-select">
                  <el-option v-for="t in (store.originTypes ?? [])" :key="t.id ?? t" :label="t.name ?? t" :value="t.id ?? t" />
                </el-select>
              </el-form-item>

              <el-form-item label="Custom Code" prop="custom_code">
                <el-input v-model="form.custom_code" placeholder="Enter custom code" />
              </el-form-item>

              <el-form-item label="Origin Name" prop="origin">
                <el-input v-model="form.origin" placeholder="Enter origin name" />
              </el-form-item>

              <el-form-item label="Country" prop="country">
                <el-select v-model="form.country" placeholder="Select country" filterable clearable class="w-full premium-select">
                  <el-option label="Bangladesh" value="Bangladesh" />
                  <el-option label="India" value="India" />
                  <el-option label="China" value="China" />
                  <el-option label="Japan" value="Japan" />
                  <el-option label="Pakistan" value="Pakistan" />
                  <el-option label="USA" value="USA" />
                  <el-option label="UK" value="UK" />
                </el-select>
              </el-form-item>

              <el-form-item label="Status" prop="status">
                <el-checkbox v-model="form.active"> Active ?</el-checkbox>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Origin' : 'Save Origin'" placement="top">
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveOrigin" :loading="saving">
            {{ isEdit ? 'Update' : 'Save' }}
          </el-button>
        </el-tooltip>
      </template>
    </el-dialog>

    <!-- Mobile FAB -->
    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can:add="'originToolStripMenuItem'">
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
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit, Delete, Plus } from '@element-plus/icons-vue'
import { useOriginStore } from '@/stores/inventory/setup/originStore'
import { showApiError } from '@/utils/errorHandler'

const store = useOriginStore()
const title = 'Origin'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const loading = ref(false)
const formRef = ref(null)

const form = reactive({
  id: null,
  origin_type: null,
  custom_code: '',
  origin: '',
  country: null,
  active: true,
})

function activeToStatus(active) {
  return active ? '1' : '0'
}
function statusToActive(status) {
  return String(status ?? '1') === '1'
}

const rules = {
  custom_code: [{ required: true, message: 'Custom Code is required', trigger: 'blur' }],
  origin: [{ required: true, message: 'Origin name is required', trigger: 'blur' }],
  country: [{ required: true, message: 'Country is required', trigger: 'change' }],
}

const originFields = [
  { key: 'custom_code', label: 'Custom Code' },
  { key: 'origin', label: 'Origin' },
  { key: 'country', label: 'Country' },
  { key: 'status', label: 'Status' },
]

function resetForm() {
  form.id = null
  form.origin_type = null
  form.custom_code = ''
  form.origin = ''
  form.country = null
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
    form.id = item.id
    form.origin_type = item.origin_type
    form.custom_code = item.custom_code
    form.origin = item.origin
    form.country = item.country
    form.active = statusToActive(item.status)
  } else {
    isEdit.value = false
  }
  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchOrigins(page)
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  onPageChange(1)
}

async function saveOrigin() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      origin_type: form.origin_type,
      custom_code: form.custom_code,
      origin: form.origin,
      country: form.country,
      status: activeToStatus(form.active),
    }

    if (isEdit.value) {
      await store.updateOrigin(payload)
      ElMessage.success('Origin updated successfully!')
    } else {
      await store.addOrigin(payload)
      ElMessage.success('Origin added successfully!')
    }

    isModalOpen.value = false
    await store.fetchOrigins(store.pagination?.current_page ?? 1)
  } catch (e) {
    showApiError(e)
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this origin?', 'Warning', {
      type: 'warning',
    })
    await store.deleteOrigin(id)
    ElMessage.success('Origin deleted successfully!')
    store.fetchOrigins(store.pagination?.current_page ?? 1)
  } catch (e) {
    if (e !== 'cancel') ElMessage.error('Delete failed')
  }
}

onMounted(async () => {
    loading.value = true
    await store.fetchOrigins(1)
    await store.fetchOriginTypes?.()
    loading.value = false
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

.origin-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.origin-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.origin-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>
