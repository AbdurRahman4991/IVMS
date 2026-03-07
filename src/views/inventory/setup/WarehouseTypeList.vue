<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Warehouse Type Lists</h2>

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
        <thead class="bg-secondary text-white sticky top-0 z-10">
          <tr>
            <th class="th">SL</th>
            <th v-for="f in warehouseTypeFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in store.warehouseTypes" :key="row.id">
            <td class="td text-center font-semibold text-gray-800">
              {{ index + 1 }}
            </td>

            <td v-for="f in warehouseTypeFields" :key="f.key" class="td font-mono text-gray-800">
              <!-- Status -->
              <template v-if="f.key === 'status'">
                <span
                  :class="
                    String(row?.status) === '1'
                      ? 'text-green-600 font-bold'
                      : 'text-red-600 font-bold'
                  "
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
                class="px-2 py-1 bg-secondary text-white rounded mr-2"
              >
                Edit
              </button>
            </td>
          </tr>

          <tr v-if="!store.warehouses || store.warehouses.length === 0">
            <td :colspan="warehouseTypeFields.length + 2" class="td text-center text-gray-500 py-6">
              No Warehouses found.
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
      :title="isEdit ? 'Edit Warehouse' : 'Add Warehouse'"
      v-model="isModalOpen"
      width="760px"
      class="warehouse-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="warehouse-type-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="24">
              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Enter warehouse name" />
              </el-form-item>

              <el-form-item label="Description" prop="description">
                <el-input
                  type="textarea"
                  v-model="form.description"
                  placeholder="Enter description"
                  :rows="3"
                  resize="none"
                />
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
        <el-button type="primary" @click="saveWarehouseType" :loading="saving">
          {{ isEdit ? 'Update' : 'Save' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useWarehouseTypeStore } from '@/stores/inventory/setup/warehouseTypeStore'

const store = useWarehouseTypeStore()
const title = 'Warehouse'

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

const warehouseTypeFields = [
  { key: 'name', label: 'Warehouse Type' },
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
    form.description = item.description ?? ''
    form.status = String(item.status ?? '1')
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchWarehouseTypes(page)
}

async function saveWarehouseType() {
  if (!formRef.value) return

  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      name: form.name,
      description: form.description,
      status: form.status,
    }

    if (isEdit.value) {
      await store.updateWarehouseType(payload)
      ElMessage.success('Warehouse updated successfully!')
    } else {
      await store.addWarehouseType(payload)
      ElMessage.success('Warehouse added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    store.fetchWarehouseTypes(store.pagination?.current_page ?? 1)
  } catch (e) {
    ElMessage.error(e?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  store.fetchWarehouseTypes(1)
})
</script>

<style scoped>
.warehouse-type-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.warehouse-type-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.warehouse-type-form :deep(.el-form-item__label) {
  font-weight: 600;
  color: #2b3a55;
}

.th {
  border: 1px solid #1e40af;
  padding: 0.5rem 1rem;
  text-align: left;
}

.td {
  border: 1px solid #d1d5db;
  padding: 0.5rem 1rem;
}
</style>
