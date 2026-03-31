<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Color Lists</h2>

      <div class="flex gap-2">
        <el-tooltip content="Go Back to Previous Page" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90" @click="$router.back()">
            <el-icon class="mr-1"><ArrowLeft /></el-icon> Back
          </el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button v-can:add="'colorToolStripMenuItem'" class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold" @click="openModal()">
            <el-icon class="mr-1"><Plus /></el-icon> Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table (same design) -->
    <div class="max-h-[550px] overflow-y-auto overflow-x-auto border rounded shadow mt-6">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10">
          <tr>
            <th class="th w-[70px] text-center">SL</th>
            <th v-for="f in colorFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in (store.colors ?? [])" :key="row.id ?? index">
            <td class="td text-center font-semibold">
              {{ index + 1 }}
            </td>

            <td v-for="f in colorFields" :key="f.key" class="td font-mono">
              <!-- Status -->
              <template v-if="f.key === 'status'">
                <span
                  :class="String(row?.status) === '1'
                    ? 'text-green-600 font-bold'
                    : 'text-red-600 font-bold'"
                >
                  {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <!-- Other -->
              <template v-else>
                {{ row?.[f.key] ?? '' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <el-tooltip content="Edit Color" placement="top">
                  <el-button
                    v-can:edit="'colorToolStripMenuItem'"
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] font-bold border-none hover:opacity-90 transition-all shadow-sm"
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Color" placement="top">
                  <el-button
                    v-can:delete="'colorToolStripMenuItem'"
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] font-bold border-none hover:opacity-90 transition-all shadow-sm"
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>

          <tr v-if="!store.colors || store.colors.length === 0">
            <td :colspan="colorFields.length + 2" class="td text-center text-gray-500 py-6">
              No colors found.
            </td>
          </tr>
        </tbody>
      </table>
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

    <!-- MODAL (same design, image-like fields) -->
    <el-dialog
      :title="isEdit ? 'Edit Color' : 'Add Color'"
      v-model="isModalOpen"
      width="760px"
      class="color-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        class="color-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="24">
              <el-form-item label="Custom Code" prop="custom_code">
                <el-input v-model="form.custom_code" placeholder="Enter custom code" />
              </el-form-item>

              <el-form-item label="Color" prop="colorToolStripMenuItem">
                <el-input v-model="form.color" placeholder="Enter color name" />
              </el-form-item>

              <el-form-item label="Color Code" prop="color_code">
                <el-input v-model="form.color_code" placeholder="Enter color code" />
              </el-form-item>

              <el-form-item label="Active ?" prop="active">
                <el-checkbox v-model="form.active"> </el-checkbox>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Discard Changes" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Color' : 'Save Color'" placement="top">
          <el-button class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 font-bold" @click="saveColor" :loading="saving">
            <el-icon class="mr-1"><Check /></el-icon>
            {{ isEdit ? 'Update' : 'Save' }}
          </el-button>
        </el-tooltip>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, ArrowLeft, Check, Delete } from '@element-plus/icons-vue'
import { useColorStore } from '@/stores/inventory/setup/colorStore'

const store = useColorStore()
const title = 'Color'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)

const form = reactive({
  id: null,
  custom_code: '',
  color: '',
  color_code: '',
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
  color: [{ required: true, message: 'Color is required', trigger: 'blur' }],
  color_code: [{ required: true, message: 'Color Code is required', trigger: 'blur' }],
}

const colorFields = [
  { key: 'custom_code', label: 'Custom Code' },
  { key: 'colorToolStripMenuItem', label: 'Color' },
  { key: 'color_code', label: 'Color Code' },
  { key: 'status', label: 'Status' },
]

function resetForm() {
  form.id = null
  form.custom_code = ''
  form.color = ''
  form.color_code = ''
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
    form.color = item.color ?? ''
    form.color_code = item.color_code ?? ''
    form.active = statusToActive(item.status)
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchColors(page)
}

async function saveColor() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      custom_code: form.custom_code,
      color: form.color,
      color_code: form.color_code,
      status: activeToStatus(form.active),
    }

    if (isEdit.value) {
      await store.updateColor(payload)
      ElMessage.success('Color updated successfully!')
    } else {
      await store.addColor(payload)
      ElMessage.success('Color added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchColors(store.pagination?.current_page ?? 1)
  } catch (e) {
    ElMessage.error(e?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this color?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteColor(id)
    ElMessage.success('Color deleted successfully!')
    store.fetchColors(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}

onMounted(async () => {
  await store.fetchColors(1)
})
</script>

<style scoped>
.color-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.color-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.color-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>
