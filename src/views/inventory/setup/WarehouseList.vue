<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Warehouse Lists</h2>

      <div class="flex gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button v-can="'user-list'" class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold" @click="openModal()">
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table -->
    <div class="max-h-[550px] overflow-y-auto overflow-x-auto border rounded shadow mt-6">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10">
          <tr>
            <th class="th w-[70px] text-center">SL</th>
            <th v-for="f in warehouseFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in (store.warehouses ?? [])" :key="row.id ?? index">
            <td class="td text-center font-semibold">
              {{ index + 1 }}
            </td>

            <td
              v-for="f in warehouseFields"
              :key="f.key"
              class="td font-mono"
            >
              <!-- Status -->
              <template v-if="f.key === 'status'">
                <span
                  :class="String(row?.status) === '1' ? 'text-green-600 font-bold' : 'text-red-600 font-bold'"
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
              <div class="flex justify-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                <el-tooltip content="Edit Warehouse" placement="top">
                  <el-button 
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all" 
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Warehouse" placement="top">
                  <el-button 
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all" 
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>

          <tr v-if="!store.warehouses || store.warehouses.length === 0">
            <td :colspan="warehouseFields.length + 2" class="td text-center text-gray-500 py-6">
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
        class="warehouse-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="24">
              <!-- Warehouse Type -->
              <el-form-item label="Type" prop="warehouse_type_id">
                <el-select
                  v-model="form.warehouse_type_id"
                  placeholder="Select warehouse type"
                  class="w-full"
                  filterable
                >
                  <!-- আপনার store থেকে options বসাবেন -->
                  <el-option
                    v-for="t in (store.warehouses ?? [])"
                    :key="t.id"
                    :label="t.name"
                    :value="t.id"
                  />
                </el-select>
              </el-form-item>

              <el-form-item label="Code" prop="code">
                <el-input v-model="form.code" placeholder="Enter warehouse code" />
              </el-form-item>

              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Enter warehouse name" />
              </el-form-item>

              <!-- Location -->
              <el-form-item label="Location" prop="location_id">
                <el-select
                  v-model="form.location_id"
                  placeholder="Select location"
                  class="w-full"
                  filterable
                >
                  <el-option
                    v-for="l in (store.locations ?? [])"
                    :key="l.id"
                    :label="l.name"
                    :value="l.id"
                  />
                </el-select>
              </el-form-item>

              <!-- Business -->
              <el-form-item label="Business" prop="business_id">
                <el-select
                  v-model="form.business_id"
                  placeholder="Select business"
                  class="w-full"
                  filterable
                >
                  <el-option
                    v-for="b in (store.businesses ?? [])"
                    :key="b.id"
                    :label="b.name"
                    :value="b.id"
                  />
                </el-select>
              </el-form-item>

              <!-- Project -->
              <el-form-item label="Project" prop="project_id">
                <el-select
                  v-model="form.project_id"
                  placeholder="Select project"
                  class="w-full"
                  filterable
                >
                  <el-option
                    v-for="p in (store.projects ?? [])"
                    :key="p.id"
                    :label="p.name"
                    :value="p.id"
                  />
                </el-select>
              </el-form-item>

              <el-form-item label="Phone" prop="phone">
                <el-input v-model="form.phone" placeholder="Enter phone number" />
              </el-form-item>

              <el-form-item label="Space" prop="space">
                <el-input v-model="form.space" placeholder="Enter space" />
              </el-form-item>

              <!-- Incharge -->
              <el-form-item label="Incharge" prop="incharge_id">
                <el-select
                  v-model="form.incharge_id"
                  placeholder="Select incharge"
                  class="w-full"
                  filterable
                >
                  <el-option
                    v-for="u in (store.users ?? [])"
                    :key="u.id"
                    :label="u.name"
                    :value="u.id"
                  />
                </el-select>
              </el-form-item>

              <el-form-item label="Remarks" prop="remarks">
                <el-input
                  type="textarea"
                  v-model="form.remarks"
                  placeholder="Enter remarks"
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
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Warehouse' : 'Save Warehouse'" placement="top">
          <el-button class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 font-bold px-8" @click="saveWarehouse" :loading="saving">
            {{ isEdit ? 'Update' : 'Save' }}
          </el-button>
        </el-tooltip>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Search, Edit, Delete } from '@element-plus/icons-vue'
import { useWarehouseStore } from '@/stores/inventory/setup/warehouseStore'

const store = useWarehouseStore()
const title = 'Warehouse'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)

/**
 * ✅ form এ template এ থাকা সব field রাখা হয়েছে (error-free)
 */
const form = reactive({
  id: null,
  warehouse_type_id: null,
  code: '',
  name: '',
  location_id: null,
  business_id: null,
  project_id: null,
  phone: '',
  space: '',
  incharge_id: null,
  remarks: '',
  status: '1',
})

const rules = {
  warehouse_type_id: [{ required: true, message: 'Warehouse Type is required', trigger: 'change' }],
  code: [{ required: true, message: 'Code is required', trigger: 'blur' }],
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  location_id: [{ required: true, message: 'Location is required', trigger: 'change' }],
  business_id: [{ required: true, message: 'Business is required', trigger: 'change' }],
  project_id: [{ required: true, message: 'Project is required', trigger: 'change' }],
  status: [{ required: true, message: 'Status is required', trigger: 'change' }],
}

/**
 * ✅ Table fields ঠিক করা (Warehouse Type আর name আলাদা)
 * আপনার backend অনুযায়ী key change করবেন
 */
const warehouseFields = [
  { key: 'warehouse_type_name', label: 'Warehouse Type' },
  { key: 'code', label: 'Code' },
  { key: 'name', label: 'Name' },
  { key: 'location_name', label: 'Location' },
  { key: 'business_name', label: 'Business' },
  { key: 'project_name', label: 'Project' },
  { key: 'phone', label: 'Phone' },
  { key: 'space', label: 'Space' },
  { key: 'status', label: 'Status' },
]

function resetForm() {
  form.id = null
  form.warehouse_type_id = null
  form.code = ''
  form.name = ''
  form.location_id = null
  form.business_id = null
  form.project_id = null
  form.phone = ''
  form.space = ''
  form.incharge_id = null
  form.remarks = ''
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
    form.warehouse_type_id = item.warehouse_type_id ?? null
    form.code = item.code ?? ''
    form.name = item.name ?? ''
    form.location_id = item.location_id ?? null
    form.business_id = item.business_id ?? null
    form.project_id = item.project_id ?? null
    form.phone = item.phone ?? ''
    form.space = item.space ?? ''
    form.incharge_id = item.incharge_id ?? null
    form.remarks = item.remarks ?? ''
    form.status = String(item.status ?? '1')
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchWarehouses(page)
}

async function saveWarehouse() {
  if (!formRef.value) return

  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = { ...form }

    if (isEdit.value) {
      await store.updateWarehouse(payload)
      ElMessage.success('Warehouse updated successfully!')
    } else {
      await store.addWarehouse(payload)
      ElMessage.success('Warehouse added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchWarehouses(store.pagination?.current_page ?? 1)
  } catch (e) {
    ElMessage.error(e?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this warehouse?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteWarehouse(id)
    ElMessage.success('Warehouse deleted successfully!')
    store.fetchWarehouses(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}

onMounted(async () => {
  await store.fetchWarehouses(1)

  // যদি store এ থাকে তাহলে dropdown data লোড হবে
  await store.fetchWarehouses?.()
  await store.fetchLocations?.()
  await store.fetchBusinesses?.()
  await store.fetchProjects?.()
  await store.fetchUsers?.()
})
</script>

<style scoped>
.warehouse-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.warehouse-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.warehouse-form :deep(.el-form-item__label) {
  font-weight: 600;
  color: #2b3a55;
}
</style>