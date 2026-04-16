<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Rack Lists</h2>

      <div class="flex gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button 
            v-can:add="'rackToolStripMenuItem'" 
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
            <th v-for="f in rackFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in (store.racks ?? [])" :key="row.id ?? index">
            <td class="td text-center font-semibold">
              {{ index + 1 }}
            </td>

            <td v-for="f in rackFields" :key="f.key" class="td font-mono">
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
                <el-tooltip content="Edit Rack" placement="top">
                  <el-button 
                    v-can:edit="'rackToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Rack" placement="top">
                  <el-button 
                    v-can:delete="'rackToolStripMenuItem'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>

          <tr v-if="!store.racks || store.racks.length === 0">
            <td :colspan="rackFields.length + 2" class="td text-center text-gray-500 py-6">
              No racks found.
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

    <!-- MODAL (same design) -->
    <el-dialog
      :title="isEdit ? 'Edit Rack' : 'Add Rack'"
      v-model="isModalOpen"
      width="760px"
      class="rack-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="rack-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="24">
              <!-- ✅ Image-like Rack fields -->

              <el-form-item label="Code" prop="code">
                <el-input v-model="form.code" placeholder="Enter code" />
              </el-form-item>
              <p v-if="store.errors?.code" class="text-xs text-red-500 mt-1"> {{ store.errors.code[0] }} </p>

              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Enter name" />
              </el-form-item>
              <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1"> {{ store.errors.name[0] }} </p>

              <el-form-item label="Warehouse" prop="warehouse_id">
                <el-select
                  v-model="form.warehouse_id"
                  placeholder="Select warehouse"
                  class="w-full"
                  filterable
                >
                  <el-option
                    v-for="w in (store.warehouses ?? [])"
                    :key="w.id"
                    :label="w.name"
                    :value="w.id"
                  />
                </el-select>
              </el-form-item>
              <p v-if="store.errors?.warehouse_id" class="text-xs text-red-500 mt-1"> {{ store.errors.warehouse_id[0] }} </p>

              <el-form-item label="Rack Type" prop="rack_type_id">
                <el-select
                  v-model="form.rack_type_id"
                  placeholder="Select rack type"
                  class="w-full"
                  filterable
                >
                  <el-option
                    v-for="t in (store.rackTypes ?? [])"
                    :key="t.id"
                    :label="t.name"
                    :value="t.id"
                  />
                </el-select>
              </el-form-item>
              <p v-if="store.errors?.rack_type_id" class="text-xs text-red-500 mt-1"> {{ store.errors.rack_type_id[0] }} </p>

              <el-form-item label="Location" prop="locationToolStripMenuItem">
                <el-input
                  v-model="form.location"
                  type="textarea"
                  :rows="3"
                  resize="none"
                  placeholder="Enter location"
                />
              </el-form-item>

              <el-form-item label="Remarks" prop="remarks">
                <el-input
                  v-model="form.remarks"
                  type="textarea"
                  :rows="3"
                  resize="none"
                  placeholder="Enter remarks"
                />
              </el-form-item>

              <!-- Status checkbox like image -->
              <el-form-item label="Status" prop="status">
                <el-checkbox v-model="form.active"> </el-checkbox>
              </el-form-item>
              <p v-if="store.errors?.status" class="text-xs text-red-500 mt-1"> {{ store.errors.status[0] }} </p>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Rack' : 'Save Rack'" placement="top">
          <el-button class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90" @click="saveRack" :loading="saving">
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
import { useRackStore } from '@/stores/inventory/setup/rackStore'
import { issueReturnRules } from '@/validation/Rules'

const store = useRackStore()
const title = 'Rack'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
const rules = issueReturnRules

const form = reactive({
  id: null,
  code: '',
  name: '',
  warehouse_id: null,
  rack_type_id: null,
  location: '',
  remarks: '',
  active: true, // checkbox UI
})

function activeToStatus(active) {
  return active ? '1' : '0'
}
function statusToActive(status) {
  return String(status ?? '1') === '1'
}

// const rules = {
//   code: [{ required: true, message: 'Code is required', trigger: 'blur' }],
//   name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
//   warehouse_id: [{ required: true, message: 'Warehouse is required', trigger: 'change' }],
//   rack_type_id: [{ required: true, message: 'Rack Type is required', trigger: 'change' }],
// }

const rackFields = [
  { key: 'code', label: 'Code' },
  { key: 'name', label: 'Name' },
  { key: 'warehouse_name', label: 'Warehouse' },
  { key: 'rack_type_name', label: 'Rack Type' },
  { key: 'status', label: 'Status' },
]

function resetForm() {
  form.id = null
  form.code = ''
  form.name = ''
  form.warehouse_id = null
  form.rack_type_id = null
  form.location = ''
  form.remarks = ''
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
    form.code = item.code ?? ''
    form.name = item.name ?? ''
    form.warehouse_id = item.warehouse_id ?? null
    form.rack_type_id = item.rack_type_id ?? null
    form.location = item.location ?? ''
    form.remarks = item.remarks ?? ''
    form.active = statusToActive(item.status)
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchRacks(page)
}

async function saveRack() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      code: form.code,
      name: form.name,
      warehouse_id: form.warehouse_id,
      rack_type_id: form.rack_type_id,
      location: form.location,
      remarks: form.remarks,
      status: activeToStatus(form.active),
    }

    if (isEdit.value) {
      await store.updateRack(payload)
      ElMessage.success('Rack updated successfully!')
    } else {
      await store.addRack(payload)
      ElMessage.success('Rack added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchRacks(store.pagination?.current_page ?? 1)
  } catch (e) {
    ElMessage.error(e?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this rack?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteRack(id)
    ElMessage.success('Rack deleted successfully!')
    store.fetchRacks(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}

onMounted(async () => {
  await store.fetchRacks(1)

  // dropdown data (if your store has these)
  await store.fetchWarehouses?.()
  await store.fetchRackTypes?.()
})
</script>

<style scoped>
.rack-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.rack-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.rack-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>
