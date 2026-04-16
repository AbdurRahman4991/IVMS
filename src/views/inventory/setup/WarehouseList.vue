<template>
  <div class="mob">
    <!-- Header Section -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Warehouse Lists</h2>

      <div class="flex gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button 
            v-can:add="'warehouseToolStripMenuItem'" 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex" 
            @click="openModal()"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table Section (Desktop) -->
    <div v-loading="store.loading" class="hidden md:block max-h-[550px] overflow-y-auto overflow-x-auto border rounded shadow mt-6 bg-white">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10">
          <tr>
            <th class="th w-[70px] text-center">SL</th>
            <th v-for="f in warehouseFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th w-[130px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in store.warehouses" :key="row.id || index">
            <td class="td text-center font-semibold">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="f in warehouseFields" :key="f.key" class="td font-mono">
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
                {{ row?.[f.key] ?? 'N/A' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <el-tooltip content="Edit Warehouse" placement="top">
                  <el-button 
                    v-can:edit="'warehouseToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Warehouse" placement="top">
                  <el-button 
                    v-can:delete="'warehouseToolStripMenuItem'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && (!store.warehouses || store.warehouses.length === 0)">
            <td :colspan="warehouseFields.length + 2" class="td text-center text-gray-500 py-6">
              No warehouses found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in store.warehouses" :key="'card-'+(row.id || index)"
        class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</span>
          <span :class="String(row?.status) === '1' ? 'px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700' : 'px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700'">
            {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
          </span>
        </div>

        <div class="flex flex-col">
          <h3 class="font-bold text-gray-800 text-lg uppercase italic tracking-tight">{{ row.name }}</h3>
          <p class="text-xs font-bold text-blue-500 uppercase tracking-widest mt-0.5">{{ row.code }}</p>
        </div>

        <div class="grid grid-cols-2 gap-y-2 gap-x-1 border-t pt-2">
          <div class="flex flex-col">
            <span class="text-[10px] font-bold text-gray-400 uppercase">Location</span>
            <span class="text-xs font-semibold text-gray-700">{{ row.location_name ?? 'N/A' }}</span>
          </div>
          <div class="flex flex-col">
            <span class="text-[10px] font-bold text-gray-400 uppercase">Phone</span>
            <span class="text-xs font-semibold text-gray-700">{{ row.phone ?? 'N/A' }}</span>
          </div>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <el-button 
            v-can:edit="'warehouseToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
            @click="openModal(row)"
          >
            Edit
          </el-button>
          <el-button 
            v-can:delete="'warehouseToolStripMenuItem'"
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
        layout="prev, pager, next, total"
        :current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        :total="store.pagination.total"
        @current-change="onPageChange"
      />
    </div>

    <!-- Mobile FAB -->
    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can:add="'warehouseToolStripMenuItem'">
        <button
            @click="openModal()"
            class="w-14 h-14 rounded-full shadow-2xl flex items-center justify-center text-white transition-transform active:scale-90 hover:scale-105"
            style="background-color: var(--add-btn-bg) !important;"
        >
            <el-icon class="text-xl font-black text-[var(--add-btn-color)]"><Plus /></el-icon>
        </button>
    </div>

    <!-- MODAL -->
    <el-dialog
      :title="isEdit ? 'Edit Warehouse' : 'Add Warehouse'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '760px' }"
      class="warehouse-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        label-position="top"
        class="warehouse-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="12">
              <el-form-item label="Type" prop="warehouse_type_id">
                <el-select v-model="form.warehouse_type_id" placeholder="Select type" class="w-full" filterable>
                  <el-option v-for="t in store.warehouseTypesForDropdown" :key="t.id" :label="t.name" :value="t.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :md="12">
              <el-form-item label="Code" prop="code">
                <el-input v-model="form.code" placeholder="W-001" />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :md="24">
              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Warehouse Name" />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :md="12">
              <el-form-item label="Location" prop="location_id">
                <el-select v-model="form.location_id" placeholder="Select location" class="w-full" filterable>
                  <el-option v-for="l in store.locations" :key="l.id" :label="l.name" :value="l.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :md="12">
              <el-form-item label="Business" prop="business_id">
                <el-select v-model="form.business_id" placeholder="Select business" class="w-full" filterable>
                  <el-option v-for="b in store.businesses" :key="b.id" :label="b.name" :value="b.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :md="12">
              <el-form-item label="Phone" prop="phone">
                <el-input v-model="form.phone" />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :md="12">
              <el-form-item label="Status" prop="status">
                <el-radio-group v-model="form.status">
                  <el-radio label="1">Active</el-radio>
                  <el-radio label="0">Inactive</el-radio>
                </el-radio-group>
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
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveWarehouse" :loading="saving">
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
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { useWarehouseStore } from '@/stores/inventory/setup/warehouseStore'
import { issueReturnRules } from '@/validation/Rules'

const store = useWarehouseStore()
const title = 'Warehouse'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
const rules = issueReturnRules

const form = reactive({
  id: null,
  warehouse_type_id: null,
  code: '',
  name: '',
  location_id: null,
  business_id: null,
  phone: '',
  status: '1',
})

const warehouseFields = [
  { key: 'code', label: 'Code' },
  { key: 'name', label: 'Name' },
  { key: 'location_name', label: 'Location' },
  { key: 'status', label: 'Status' },
]

function resetForm() {
  form.id = null
  form.warehouse_type_id = null
  form.code = ''
  form.name = ''
  form.location_id = null
  form.business_id = null
  form.phone = ''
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
    form.id = item.id
    form.warehouse_type_id = item.warehouse_type_id
    form.code = item.code
    form.name = item.name
    form.location_id = item.location_id
    form.business_id = item.business_id
    form.phone = item.phone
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
  await store.fetchLocations?.()
  await store.fetchBusinesses?.()
  // and other dropdown data if needed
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

.warehouse-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.warehouse-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.warehouse-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>