<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Item Group Lists</h2>

      <div class="flex gap-2">
        <el-button type="info" @click="$router.back()">Back</el-button>
        <el-button v-can="'user-list'" type="primary" @click="openModal()">
          + Add {{ title }}
        </el-button>
      </div>
    </div>

    <!-- Table (same design) -->
    <div class="max-h-[550px] overflow-y-auto overflow-x-auto border rounded shadow mt-6">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-secondary text-white sticky top-0 z-10">
          <tr>
            <th class="th w-[70px] text-center">SL</th>
            <th v-for="f in groupFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in (store.groups ?? [])" :key="row.id ?? index">
            <td class="td text-center font-semibold text-gray-800">
              {{ index + 1 }}
            </td>

            <td v-for="f in groupFields" :key="f.key" class="td font-mono text-gray-800">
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

            <td class="td text-center" v-can="'user-edit'">
              <button
                type="button"
                @click="openModal(row)"
                class="px-2 py-1 bg-secondary text-white rounded"
              >
                Edit
              </button>
            </td>
          </tr>

          <tr v-if="!store.groups || store.groups.length === 0">
            <td :colspan="groupFields.length + 2" class="td text-center text-gray-500 py-6">
              No item groups found.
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

    <!-- MODAL (same design, fields like image) -->
    <el-dialog
      :title="isEdit ? 'Edit Item Group' : 'Add Item Group'"
      v-model="isModalOpen"
      width="760px"
      class="group-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="group-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="24">
              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Mechanics" />
              </el-form-item>

              <el-form-item label="Category" prop="category_id">
                <el-select
                  v-model="form.category_id"
                  class="w-full"
                  placeholder="Select category"
                  filterable
                >
                  <el-option
                    v-for="c in (store.categories ?? [])"
                    :key="c.id"
                    :label="c.name"
                    :value="c.id"
                  />
                </el-select>
              </el-form-item>

              <!-- Active checkbox -->
              <el-form-item label="Active ?" prop="active">
                <el-checkbox v-model="form.active"> </el-checkbox>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-button @click="isModalOpen = false">Cancel</el-button>
        <el-button type="primary" @click="saveGroup" :loading="saving">
          {{ isEdit ? 'Update' : 'Save' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useItemGroupStore } from '@/stores/inventory/setup/itemGroupStore'

const store = useItemGroupStore()
const title = 'Item Group'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)

const form = reactive({
  id: null,
  name: '',
  category_id: null,
  active: true, // UI checkbox -> status
})

function activeToStatus(active) {
  return active ? '1' : '0'
}
function statusToActive(status) {
  return String(status ?? '1') === '1'
}

const rules = {
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  category_id: [{ required: true, message: 'Category is required', trigger: 'change' }],
}

const groupFields = [
  { key: 'name', label: 'Name' },
  { key: 'category_name', label: 'Category' },
  { key: 'status', label: 'Status' },
]

function resetForm() {
  form.id = null
  form.name = ''
  form.category_id = null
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
    form.category_id = item.category_id ?? null
    form.active = statusToActive(item.status)
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchItemGroups(page)
}

async function saveGroup() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      name: form.name,
      category_id: form.category_id,
      status: activeToStatus(form.active),
    }

    if (isEdit.value) {
      await store.updateItemGroup(payload)
      ElMessage.success('Item Group updated successfully!')
    } else {
      await store.addItemGroup(payload)
      ElMessage.success('Item Group added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchItemGroups(store.pagination?.current_page ?? 1)
  } catch (e) {
    ElMessage.error(e?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await store.fetchItemGroups(1)
  await store.fetchCategories?.()
})
</script>

<style scoped>
.group-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.group-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.group-form :deep(.el-form-item__label) {
  font-weight: 600;
  color: #2b3a55;
}

.th {
  border: 1px solid #1e40af;
  padding: 0.5rem 1rem;
  text-align: left;
  white-space: nowrap;
}

.td {
  border: 1px solid #d1d5db;
  padding: 0.5rem 1rem;
  white-space: nowrap;
}
</style>