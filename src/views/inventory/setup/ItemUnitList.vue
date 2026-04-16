<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Unit of Measurement (UoM) Lists</h2>

      <div class="flex gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button 
            v-can:add="'unitOfMeasurementToolStripMenuItem'" 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold" 
            @click="openModal()"
          >
            + Add {{ title }}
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
            <th v-for="f in uomFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in (store.uoms ?? [])" :key="row.id ?? index">
            <td class="td text-center font-semibold">
              {{ index + 1 }}
            </td>

            <td v-for="f in uomFields" :key="f.key" class="td font-mono">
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

              <!-- Is At Actual -->
              <template v-else-if="f.key === 'is_at_actual'">
                <span :class="row?.is_at_actual ? 'text-green-600 font-bold' : 'text-gray-600'">
                  {{ row?.is_at_actual ? 'Yes' : 'No' }}
                </span>
              </template>

              <!-- Other -->
              <template v-else>
                {{ row?.[f.key] ?? '' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <el-tooltip content="Edit UoM" placement="top">
                  <el-button 
                    v-can:edit="'unitOfMeasurementToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete UoM" placement="top">
                  <el-button 
                    v-can:delete="'unitOfMeasurementToolStripMenuItem'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>

          <tr v-if="!store.uoms || store.uoms.length === 0">
            <td :colspan="uomFields.length + 2" class="td text-center text-gray-500 py-6">
              No UoM found.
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
      :title="isEdit ? 'Edit UoM' : 'Add UoM'"
      v-model="isModalOpen"
      width="760px"
      class="uom-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        class="uom-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="24">
              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Liter" />
              </el-form-item>
              <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1"> {{ store.errors.name[0] }} </p> 

              <el-form-item label="Short Name" prop="short_name">
                <el-input v-model="form.short_name" placeholder="Ltr" />
              </el-form-item>

              <el-form-item label="Conversion Value" prop="conversion_value">
                <el-input
                  v-model="form.conversion_value"
                  placeholder="1.00"
                />
              </el-form-item>

              <el-form-item label="Base Unit" prop="base_unit_id">
                <el-select
                  v-model="form.base_unit_id"
                  class="w-full"
                  placeholder="--Select--"
                  filterable
                  clearable
                >
                  <!-- base units list (same uoms) -->
                  <el-option
                    v-for="u in (store.uoms ?? [])"
                    :key="u.id"
                    :label="u.name"
                    :value="u.id"
                  />
                </el-select>
              </el-form-item>

              <el-form-item label="Active" prop="status">
                <el-checkbox v-model="form.active"> </el-checkbox>
              </el-form-item>
              <p v-if="store.errors?.status" class="text-xs text-red-500 mt-1"> {{ store.errors.status[0] }} </p>

              <el-form-item label="Is At Actual" prop="is_at_actual">
                <el-checkbox v-model="form.is_at_actual"> </el-checkbox>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update UoM' : 'Save UoM'" placement="top">
          <el-button class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90" @click="saveUnit" :loading="saving">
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
import { Edit, Delete } from '@element-plus/icons-vue'
import { useItemUnitStore } from '@/stores/inventory/setup/itemUnitStore'
import { storeToRefs } from 'pinia' 
import { issueReturnRules } from '@/validation/Rules'

const store = useItemUnitStore()
const title = 'UoM'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
const rules = issueReturnRules

const form = reactive({
  id: null,
  name: '',
  short_name: '',
  conversion_value: '1.00',
  base_unit_id: null,
  active: true,          // UI checkbox -> status
  is_at_actual: false,   // checkbox
})

function activeToStatus(active) {
  return active ? '1' : '0'
}
function statusToActive(status) {
  return String(status ?? '1') === '1'
}

// const rules = {
//   name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
//   short_name: [{ required: true, message: 'Short Name is required', trigger: 'blur' }],
//   conversion_value: [
//     { required: true, message: 'Conversion Value is required', trigger: 'blur' },
//     {
//       validator: (_, value, cb) => {
//         const n = Number(value)
//         if (Number.isNaN(n) || n <= 0) return cb(new Error('Conversion Value must be a positive number'))
//         cb()
//       },
//       trigger: 'blur',
//     },
//   ],
// }

const uomFields = [
  { key: 'name', label: 'Name' },
  { key: 'short_name', label: 'Short Name' },
  { key: 'conversion_value', label: 'Conv. Value' },
  { key: 'base_unit_name', label: 'Base Unit' },
  { key: 'is_at_actual', label: 'At Actual' },
  { key: 'status', label: 'Status' },
]

function resetForm() {
  form.id = null
  form.name = ''
  form.short_name = ''
  form.conversion_value = '1.00'
  form.base_unit_id = null
  form.active = true
  form.is_at_actual = false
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
    form.name = item.name ?? ''
    form.short_name = item.short_name ?? ''
    form.conversion_value = String(item.conversion_value ?? '1.00')
    form.base_unit_id = item.base_unit_id ?? null
    form.is_at_actual = Boolean(item.is_at_actual ?? false)
    form.active = statusToActive(item.status)
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchItemUnits(page)
}

async function saveUom() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      name: form.name,
      short_name: form.short_name,
      conversion_value: form.conversion_value,
      base_unit_id: form.base_unit_id,
      is_at_actual: form.is_at_actual ? 1 : 0,
      status: activeToStatus(form.active),
    }

    if (isEdit.value) {
      await store.updateItemUom(payload)
      ElMessage.success('UoM updated successfully!')
    } else {
      await store.addItemUom(payload)
      ElMessage.success('UoM added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchItemUnits(store.pagination?.current_page ?? 1)
  } catch (e) {
    ElMessage.error(e?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this UoM?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteItemUom(id)
    ElMessage.success('UoM deleted successfully!')
    store.fetchItemUnits(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}

onMounted(async () => {
  await store.fetchItemUnits(1)
})
</script>

<style scoped>
.uom-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.uom-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.uom-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>
