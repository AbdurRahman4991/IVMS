<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Financial Year Lists</h2>

      <div class="flex gap-2">
        <el-tooltip content="Go Back to Previous Page" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90" @click="$router.back()">
            <el-icon class="mr-1"><ArrowLeft /></el-icon> Back
          </el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button 
            v-can:add="'financialYearToolStripMenuItem'" 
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
            <th v-for="f in financialYearFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in (store.financialYears ?? [])" :key="row.id ?? index">
            <td class="td text-center font-semibold">
              {{ index + 1 }}
            </td>

            <td v-for="f in financialYearFields" :key="f.key" class="td font-mono">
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

              <!-- Dates (optional formatting) -->
              <template v-else-if="f.key === 'start_date' || f.key === 'end_date'">
                {{ row?.[f.key] ?? '' }}
              </template>

              <!-- Other -->
              <template v-else>
                {{ row?.[f.key] ?? '' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <el-tooltip content="Edit Financial Year" placement="top">
                  <el-button
                    v-can:edit="'financialYearToolStripMenuItem'"
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] font-bold border-none hover:opacity-90 transition-all shadow-sm"
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Financial Year" placement="top">
                  <el-button
                    v-can:delete="'financialYearToolStripMenuItem'"
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] font-bold border-none hover:opacity-90 transition-all shadow-sm"
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>

          <tr v-if="!store.financialYears || store.financialYears.length === 0">
            <td :colspan="financialYearFields.length + 2" class="td text-center text-gray-500 py-6">
              No financial years found.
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

    <!-- MODAL (same design, fields replaced) -->
    <el-dialog
      :title="isEdit ? 'Edit Financial Year' : 'Add Financial Year'"
      v-model="isModalOpen"
      width="760px"
      class="financial-year-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="financial-year-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="24">
              <!-- ✅ Image-like fields -->

              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Financial Year 2025" />
              </el-form-item>
              <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1">{{ store.errors.name[0] }} </p>

              <el-form-item label="Start Date" prop="start_date">
                <el-date-picker
                  v-model="form.start_date"
                  type="date"
                  class="w-full"
                  placeholder="Select start date"
                  format="DD/MM/YYYY"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
              <p v-if="store.errors?.start_date" class="text-xs text-red-500 mt-1">{{ store.errors.start_date[0] }} </p>

              <el-form-item label="End Date" prop="end_date">
                <el-date-picker
                  v-model="form.end_date"
                  type="date"
                  class="w-full"
                  placeholder="Select end date"
                  format="DD/MM/YYYY"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>

              <el-form-item label="Module name" prop="module_id">
                <el-select v-model="form.module_id" placeholder="Select module" class="w-full" filterable>
                  <el-option v-for="b in store.model_id" :key="b.id" :label="b.name" :value="b.id" />
                </el-select>
              </el-form-item>
              <p v-if="store.errors?.module_id" class="text-xs text-red-500 mt-1">{{ store.errors.module_id[0] }} </p>


              <!-- Active checkbox like image -->
              <el-form-item label="Active" prop="status">
                <el-checkbox v-model="form.active"> </el-checkbox>
              </el-form-item>
              <p v-if="store.errors?.status" class="text-xs text-red-500 mt-1">{{ store.errors.status[0] }} </p>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Discard Changes" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Financial Year' : 'Save Financial Year'" placement="top">
          <el-button class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 font-bold" @click="saveFinancialYear" :loading="saving">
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
import { useFinancialYearStore } from '@/stores/inventory/setup/financialYearStore'
import { issueReturnRules } from '@/validation/Rules'

const store = useFinancialYearStore()
const title = 'Financial Year'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
const rules = issueReturnRules

const form = reactive({
  id: null,
  name: '',
  start_date: '', // YYYY-MM-DD
  end_date: '',   // YYYY-MM-DD
  active: true,   // checkbox UI
})

function activeToStatus(active) {
  return active ? '1' : '0'
}
function statusToActive(status) {
  return String(status ?? '1') === '1'
}

// const rules = {
//   name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
//   start_date: [{ required: true, message: 'Start Date is required', trigger: 'change' }],
//   end_date: [{ required: true, message: 'End Date is required', trigger: 'change' }],
// }

const financialYearFields = [
  { key: 'name', label: 'Name' },
  { key: 'start_date', label: 'Start Date' },
  { key: 'end_date', label: 'End Date' },
  { key: 'status', label: 'Status' },
]

function resetForm() {
  form.id = null
  form.name = ''
  form.start_date = ''
  form.end_date = ''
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
    form.name = item.name ?? ''
    form.start_date = item.start_date ?? ''
    form.end_date = item.end_date ?? ''
    form.active = statusToActive(item.status)
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchFinancialYears(page)
}

async function saveFinancialYear() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  // ✅ optional: end_date must be >= start_date
  if (form.start_date && form.end_date && form.end_date < form.start_date) {
    ElMessage.error('End Date cannot be earlier than Start Date!')
    return
  }

  saving.value = true
  try {
    const payload = {
      id: form.id,
      name: form.name,
      start_date: form.start_date,
      end_date: form.end_date,
      status: activeToStatus(form.active),
    }

    if (isEdit.value) {
      await store.updateFinancialYear(payload)
      ElMessage.success('Financial Year updated successfully!')
    } else {
      await store.addFinancialYear(payload)
      ElMessage.success('Financial Year added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchFinancialYears(store.pagination?.current_page ?? 1)
  } catch (e) {
    ElMessage.error(e?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this financial year?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteFinancialYear(id)
    ElMessage.success('Financial year deleted successfully!')
    store.fetchFinancialYears(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}

onMounted(async () => {
  await store.fetchFinancialYears(1)
})
</script>

<style scoped>
.financial-year-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.financial-year-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.financial-year-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>
