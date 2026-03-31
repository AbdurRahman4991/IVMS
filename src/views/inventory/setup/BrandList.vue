<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Brand Lists</h2>

      <div class="flex gap-2">
        <el-tooltip content="Go Back to Previous Page" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90" @click="$router.back()">
            <el-icon class="mr-1"><ArrowLeft /></el-icon> Back
          </el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button 
            v-can:add="'brandToolStripMenuItem'" 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold" 
            @click="openModal()"
          >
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
            <th v-for="f in brandFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in (store.brands ?? [])" :key="row.id ?? index">
            <td class="td text-center font-semibold">
              {{ index + 1 }}
            </td>

            <td v-for="f in brandFields" :key="f.key" class="td font-mono">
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
                <el-tooltip content="Edit Brand" placement="top">
                  <el-button
                    v-can:edit="'brandToolStripMenuItem'"
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Brand" placement="top">
                  <el-button
                    v-can:delete="'brandToolStripMenuItem'"
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>

          <tr v-if="!store.brands || store.brands.length === 0">
            <td :colspan="brandFields.length + 2" class="td text-center text-gray-500 py-6">
              No brands found.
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
      :title="isEdit ? 'Edit Brand' : 'Add Brand'"
      v-model="isModalOpen"
      width="760px"
      class="brand-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        class="brand-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="24">
              <el-form-item label="Custom Code" prop="custom_code">
                <el-input v-model="form.custom_code" placeholder="Enter custom code" />
              </el-form-item>

              <el-form-item label="Brand" prop="brandToolStripMenuItem">
                <el-input v-model="form.brand" placeholder="Enter brand name" />
              </el-form-item>

              <el-form-item label="Manufacturer" prop="manufacturer">
                <el-input v-model="form.manufacturer" placeholder="Enter manufacturer" />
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
        <el-tooltip :content="isEdit ? 'Update Brand' : 'Save Brand'" placement="top">
          <el-button class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 font-bold" @click="saveBrand" :loading="saving">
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
import { useBrandStore } from '@/stores/inventory/setup/brandStore'

const store = useBrandStore()
const title = 'Brand'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)

const form = reactive({
  id: null,
  custom_code: '',
  brand: '',
  manufacturer: '',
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
  brand: [{ required: true, message: 'Brand is required', trigger: 'blur' }],
}

const brandFields = [
  { key: 'custom_code', label: 'Custom Code' },
  { key: 'brandToolStripMenuItem', label: 'Brand' },
  { key: 'manufacturer', label: 'Manufacturer' },
  { key: 'status', label: 'Status' },
]

function resetForm() {
  form.id = null
  form.custom_code = ''
  form.brand = ''
  form.manufacturer = ''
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
    form.brand = item.brand ?? ''
    form.manufacturer = item.manufacturer ?? ''
    form.active = statusToActive(item.status)
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchBrands(page)
}

async function saveBrand() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      custom_code: form.custom_code,
      brand: form.brand,
      manufacturer: form.manufacturer,
      status: activeToStatus(form.active),
    }

    if (isEdit.value) {
      await store.updateBrand(payload)
      ElMessage.success('Brand updated successfully!')
    } else {
      await store.addBrand(payload)
      ElMessage.success('Brand added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchBrands(store.pagination?.current_page ?? 1)
  } catch (e) {
    ElMessage.error(e?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this brand?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteBrand(id)
    ElMessage.success('Brand deleted successfully!')
    store.fetchBrands(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}

onMounted(async () => {
  await store.fetchBrands(1)
})
</script>

<style scoped>
.brand-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.brand-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.brand-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>
