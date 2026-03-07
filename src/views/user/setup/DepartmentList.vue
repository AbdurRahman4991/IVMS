<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Department Lists</h2>

      <div class="flex gap-2">
        <el-button type="info" @click="$router.back()">Back</el-button>
        <el-button v-can="'user-list'" type="primary" @click="openModal()">
          + Add {{ title }}
        </el-button>
      </div>
    </div>

    <!-- Table -->
    <div class="max-h-[550px] overflow-y-auto overflow-x-auto border rounded shadow mt-6">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10">
          <tr>
            <th class="th">SL</th>
            <th v-for="f in departmentFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in store.departments" :key="row.id">
            <td class="td text-center font-semibold text-gray-800">
              {{ index + 1 }}
            </td>

            <td v-for="f in departmentFields" :key="f.key" class="td font-mono text-gray-800">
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

            <td class="td" v-can="'user-edit'">
              <button
                type="button"
                @click="openModal(row)"
                class="px-2 py-1 bg-[var(--primary-btn-bg)] text-white rounded mr-2"
              >
                Edit
              </button>
            </td>
          </tr>

          <tr v-if="!store.departments || store.departments.length === 0">
            <td :colspan="departmentFields.length + 2" class="td text-center text-gray-500 py-6">
              No departments found.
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

    <!-- MODAL -->
    <el-dialog
      :title="isEdit ? 'Edit Department' : 'Add Department'"
      v-model="isModalOpen"
      width="760px"
      class="department-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="department-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="24">
              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Enter department name" />
              </el-form-item>

              <el-form-item label="Short Name" prop="short_name">
                <el-input v-model="form.short_name" placeholder="e.g. HR" />
              </el-form-item>

              <el-form-item label="Status" prop="status">
                <el-select v-model="form.status" placeholder="Select status" class="w-full">
                  <el-option label="Active" value="1" />
                  <el-option label="Inactive" value="0" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-button @click="isModalOpen = false">Cancel</el-button>
        <el-button type="primary" @click="saveDepartment" :loading="saving">
          {{ isEdit ? 'Update' : 'Save' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'

const store = useDepartmentStore()
const title = 'Department'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)

const formRef = ref()

const form = reactive({
  id: null,
  name: '',
  short_name: '',
  status: '1',
})

const rules = {
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
}

const departmentFields = [
  { key: 'name', label: 'Department Name' },
  { key: 'short_name', label: 'Short Name' },
  { key: 'status', label: 'Status' },
]

function resetForm() {
  form.id = null
  form.name = ''
  form.short_name = ''
  form.status = '1'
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
    form.status = String(item.status ?? '1')
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchDepartments(page)
}

async function saveDepartment() {
  if (!formRef.value) return

  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      name: form.name,
      short_name: form.short_name,
      status: form.status,
    }

    if (isEdit.value) {
      await store.updateDepartment(payload)
      ElMessage.success('Department updated successfully!')
    } else {
      await store.addDepartment(payload)
      ElMessage.success('Department added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    store.fetchDepartments(store.pagination?.current_page ?? 1)
  } catch (e) {
    ElMessage.error(e?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  store.fetchDepartments(1)
})
</script>

<style scoped>
.department-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.department-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.department-form :deep(.el-form-item__label) {
  font-weight: 600;
  color: #2b3a55;
}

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