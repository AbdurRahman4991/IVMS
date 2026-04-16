<template>
  <div class="mob">
    <!-- Header Section -->
    <div class="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
      <div>
        <h2 class="text-xl md:text-2xl font-bold text-gray-800 flex items-center gap-2">
          <el-icon class="text-blue-600"><OfficeBuilding /></el-icon>
          Warehouse Lists
        </h2>
        <p class="text-sm text-gray-500 mt-1">Manage and monitor all warehouse locations</p>
      </div>

      <div class="flex items-center gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold px-4 md:px-6 shadow-sm shadow-blue-100 transition-all rounded-lg" @click="$router.back()">
            <el-icon class="mr-1"><Back /></el-icon> Back
          </el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button 
            v-can:add="'warehouseToolStripMenuItem'" 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold px-4 md:px-8 shadow-sm shadow-green-100 transition-all rounded-lg hidden md:inline-flex" 
            @click="openModal()"
          >
            <el-icon class="mr-1"><Plus /></el-icon> Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table Section (Desktop) -->
    <div class="hidden md:block max-h-[600px] overflow-y-auto overflow-x-auto border border-gray-100 rounded-2xl shadow-xl bg-white">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10">
          <tr>
            <th class="th w-[70px] text-center">SL</th>
            <th v-for="f in warehouseFields" :key="f.key" class="th py-4">
              {{ f.label }}
            </th>
            <th class="th w-[130px] text-center">Action</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-gray-50">
          <tr v-for="(row, index) in (store.warehouses ?? [])" :key="row.id ?? index" class="hover:bg-blue-50/30 transition-colors group">
            <td class="td text-center font-bold text-gray-400">
              {{ index + 1 }}
            </td>

            <td
              v-for="f in warehouseFields"
              :key="f.key"
              class="td font-medium"
            >
              <!-- Status -->
              <template v-if="f.key === 'status'">
                <span
                  class="px-2 py-1 rounded-full text-xs font-bold"
                  :class="String(row?.status) === '1' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                >
                  {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <!-- Other -->
              <template v-else>
                <div class="truncate max-w-[150px]" :title="row?.[f.key]">
                    {{ row?.[f.key] ?? 'N/A' }}
                </div>
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-2">
                <el-tooltip content="Edit Warehouse" placement="top">
                  <el-button 
                    v-can:edit="'warehouseToolStripMenuItem'"
                    size="small" 
                    circle
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-md transition-all hover:scale-110" 
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Warehouse" placement="top">
                  <el-button 
                    v-can:delete="'warehouseToolStripMenuItem'"
                    size="small" 
                    circle
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-md transition-all hover:scale-110" 
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>

          <tr v-if="!store.warehouses || store.warehouses.length === 0">
            <td :colspan="warehouseFields.length + 2" class="td text-center py-20 bg-gray-50">
              <div class="flex flex-col items-center">
                <el-icon class="text-5xl text-gray-200 mb-2"><OfficeBuilding /></el-icon>
                <p class="text-gray-400 font-medium font-mono">No Warehouses found.</p>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div class="md:hidden mt-4 space-y-4 pb-20">
      <div v-for="(row, index) in (store.warehouses ?? [])" :key="'card-'+(row.id ?? index)"
        class="bg-white rounded-2xl shadow-lg border border-gray-100 p-5 relative overflow-hidden group active:scale-[0.98] transition-all">
        
        <!-- Background Accent -->
        <div class="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-bl-[100px] -mr-8 -mt-8 opacity-40"></div>

        <div class="flex justify-between items-start mb-4 relative z-1">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200 font-bold">
              {{ index + 1 }}
            </div>
            <div>
              <h3 class="font-bold text-gray-800 text-lg leading-tight uppercase tracking-tight italic">{{ row.name }}</h3>
              <p class="text-xs font-bold text-blue-500 uppercase tracking-widest mt-0.5">{{ row.code }}</p>
            </div>
          </div>
          <span
            class="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter"
            :class="String(row?.status) === '1' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
          >
            {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
          </span>
        </div>

        <div class="grid grid-cols-2 gap-y-4 gap-x-2 border-t border-gray-50 pt-4 px-1 relative z-1">
          <div class="flex flex-col">
            <span class="text-[10px] font-bold text-gray-400 uppercase">Type</span>
            <span class="text-sm font-semibold text-gray-700 truncate">{{ row.warehouse_type_name ?? 'N/A' }}</span>
          </div>
          <div class="flex flex-col">
            <span class="text-[10px] font-bold text-gray-400 uppercase">Location</span>
            <span class="text-sm font-semibold text-gray-700 truncate">{{ row.location_name ?? 'N/A' }}</span>
          </div>
          <div class="flex flex-col">
            <span class="text-[10px] font-bold text-gray-400 uppercase">Business</span>
            <span class="text-sm font-semibold text-gray-700 truncate">{{ row.business_name ?? 'N/A' }}</span>
          </div>
          <div class="flex flex-col house">
            <span class="text-[10px] font-bold text-gray-400 uppercase">Phone</span>
            <span class="text-sm font-semibold text-gray-700 truncate">{{ row.phone ?? 'N/A' }}</span>
          </div>
        </div>

        <div class="flex justify-end gap-3 mt-5 pt-3 border-t border-gray-50 relative z-1">
          <el-button 
            v-can:edit="'warehouseToolStripMenuItem'"
            size="large" 
            class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-md font-bold rounded-xl flex-1 max-w-[120px]" 
            @click="openModal(row)"
          >
            <el-icon class="mr-1"><Edit /></el-icon> Edit
          </el-button>
          <el-button 
            v-can:delete="'warehouseToolStripMenuItem'"
            size="large" 
            class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-md font-bold rounded-xl flex-1 max-w-[120px]" 
            @click="handleDelete(row.id)"
          >
            <el-icon class="mr-1"><Delete /></el-icon> Delete
          </el-button>
        </div>
      </div>

      <div v-if="!store.warehouses || store.warehouses.length === 0" class="text-center py-10">
        <el-icon class="text-6xl text-gray-100 mb-2"><OfficeBuilding /></el-icon>
        <p class="text-gray-400 font-bold uppercase tracking-widest text-sm">No Warehouses Found</p>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="(store.pagination?.total ?? 0) > 0" class="mt-8 flex justify-center md:justify-end">
      <el-pagination
        background
        layout="prev, pager, next, total"
        :current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        :total="store.pagination.total"
        @current-change="onPageChange"
        class="custom-pagination"
      />
    </div>

    <!-- Mobile FAB for Add Warehouse -->
    <div class="md:hidden fixed bottom-6 right-6 z-[100]" v-can:add="'warehouseToolStripMenuItem'">
      <button
        @click="openModal()"
        class="w-16 h-16 rounded-2xl shadow-2xl flex items-center justify-center text-white transition-all active:scale-95 hover:scale-105"
        style="background-color: var(--add-btn-bg) !important;"
      >
        <el-icon class="text-2xl font-black text-[var(--add-btn-color)]"><Plus /></el-icon>
      </button>
    </div>

    <!-- MODAL -->
    <el-dialog
      :title="isEdit ? 'Edit Warehouse' : 'Add Warehouse'"
      v-model="isModalOpen"
      :width="windowWidth < 768 ? '95%' : '760px'"
      class="warehouse-dialog premium-modal"
      :close-on-click-modal="false"
      @close="handleDialogClose"
      :show-close="false"
    >
      <template #header>
        <div class="flex justify-between items-center bg-gray-50/50 p-6 border-b border-gray-100 rounded-t-2xl">
          <div>
            <h3 class="text-xl font-black text-gray-800 flex items-center gap-2">
              <el-icon class="text-blue-600"><component :is="isEdit ? Edit : Plus" /></el-icon>
              {{ isEdit ? 'Edit Warehouse' : 'Add New Warehouse' }}
            </h3>
            <p class="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Fill in the details below</p>
          </div>
          <el-button circle class="hover:bg-red-50 hover:text-red-500 border-none transition-colors" @click="isModalOpen = false">
            <el-icon class="text-lg"><Close /></el-icon>
          </el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        :label-width="windowWidth < 768 ? '0' : '120px'"
        :label-position="windowWidth < 768 ? 'top' : 'right'"
        class="warehouse-form p-6"
      >
        <div class="form-card p-6 bg-blue-50/30 border border-blue-100 rounded-2xl">
          <el-row :gutter="24">
            <el-col :xs="24" :md="12">
              <el-form-item label="Type" prop="warehouse_type_id">
                <el-select
                  v-model="form.warehouse_type_id"
                  placeholder="Select warehouse type"
                  class="w-full premium-select"
                  filterable
                >
                  <el-option
                    v-for="t in (store.warehouses ?? [])"
                    :key="t.id"
                    :label="t.name"
                    :value="t.id"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <p v-if="store.errors?.warehouse_type_id" class="text-xs text-red-500 mt-1"> {{ store.errors.warehouse_type_id[0] }} </p>
            <el-col :xs="24" :md="12">
              <el-form-item label="Code" prop="code">
                <el-input v-model="form.code" placeholder="W-001" class="premium-input" />
              </el-form-item>
            </el-col>
            <p v-if="store.errors?.code" class="text-xs text-red-500 mt-1"> {{ store.errors.code[0] }} </p>

            <el-col :xs="24" :md="24">
                <el-form-item label="Name" prop="name">
                  <el-input v-model="form.name" placeholder="Main Central Warehouse" class="premium-input" />
                </el-form-item>
            </el-col>
            <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1"> {{ store.errors.name[0] }} </p>

            <el-col :xs="24" :md="12">
              <el-form-item label="Location" prop="location_id">
                <el-select
                  v-model="form.location_id"
                  placeholder="Select location"
                  class="w-full premium-select"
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
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Business" prop="business_id">
                <el-select
                  v-model="form.business_id"
                  placeholder="Select business"
                  class="w-full premium-select"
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
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Project" prop="project_id">
                <el-select
                  v-model="form.project_id"
                  placeholder="Select project"
                  class="w-full premium-select"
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
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Phone" prop="phone">
                <el-input v-model="form.phone" placeholder="+8801..." class="premium-input" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Space" prop="space">
                <el-input v-model="form.space" placeholder="5000 sqft" class="premium-input" />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Incharge" prop="incharge_id">
                <el-select
                  v-model="form.incharge_id"
                  placeholder="Select incharge"
                  class="w-full premium-select"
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
            </el-col>

            <el-col :xs="24" :md="24">
              <el-form-item label="Remarks" prop="remarks">
                <el-input
                  type="textarea"
                  v-model="form.remarks"
                  placeholder="Additional notes..."
                  :rows="3"
                  resize="none"
                  class="premium-input"
                />
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="24">
              <el-form-item label="Status" prop="status">
                <el-radio-group v-model="form.status" class="premium-radio">
                  <el-radio-button label="1">Active</el-radio-button>
                  <el-radio-button label="0">Inactive</el-radio-button>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <p v-if="store.errors?.status" class="text-xs text-red-500 mt-1"> {{ store.errors.status[0] }} </p>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <div class="flex justify-end gap-3 p-6 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl">
          <el-tooltip content="Cancel and Close" placement="top">
            <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-8 !h-12 !rounded-xl shadow-lg shadow-red-100 transition-all active:scale-95" @click="isModalOpen = false">Cancel</el-button>
          </el-tooltip>
          <el-tooltip :content="isEdit ? 'Update Warehouse' : 'Save Warehouse'" placement="top">
            <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-12 !h-12 !rounded-xl shadow-lg shadow-blue-100 transition-all active:scale-95" @click="saveWarehouse" :loading="saving">
              <el-icon class="mr-2"><Check /></el-icon>
              {{ isEdit ? 'Update' : 'Save' }}
            </el-button>
          </el-tooltip>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Edit, Delete, Back, OfficeBuilding, Close, Check } from '@element-plus/icons-vue'
import { useWarehouseStore } from '@/stores/inventory/setup/warehouseStore'
import { storeToRefs } from 'pinia' 
import { issueReturnRules } from '@/validation/Rules'

const store = useWarehouseStore()
const title = 'Warehouse'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
const rules = issueReturnRules

// Modal Responsiveness logic
const windowWidth = ref(window.innerWidth)
const updateWidth = () => {
    windowWidth.value = window.innerWidth
}

onMounted(() => {
    window.addEventListener('resize', updateWidth)
})

onBeforeUnmount(() => {
    window.removeEventListener('resize', updateWidth)
})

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

// const rules = {
  // warehouse_type_id: [{ required: true, message: 'Warehouse Type is required', trigger: 'change' }],
//   code: [{ required: true, message: 'Code is required', trigger: 'blur' }],
//   name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
//   location_id: [{ required: true, message: 'Location is required', trigger: 'change' }],
//   business_id: [{ required: true, message: 'Business is required', trigger: 'change' }],
//   project_id: [{ required: true, message: 'Project is required', trigger: 'change' }],
//   status: [{ required: true, message: 'Status is required', trigger: 'change' }],
// }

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
.th {
    border: 1px solid #e2e8f0;
    padding: 1rem;
    white-space: nowrap;
    background-color: var(--table-header-bg);
    color: var(--table-header-color);
    text-transform: uppercase;
    font-weight: 800;
    letter-spacing: -0.025em;
}

.td {
    border: 1px solid #f8fafc;
    padding: 1rem;
    white-space: nowrap;
    background-color: var(--table-body-bg);
    color: var(--table-body-color);
}

.warehouse-dialog :deep(.el-dialog) {
    @apply rounded-3xl overflow-hidden border-none shadow-2xl;
}

.warehouse-dialog :deep(.el-dialog__header) {
    @apply p-0;
}

.warehouse-dialog :deep(.el-dialog__body) {
    @apply p-0;
}

.premium-input :deep(.el-input__wrapper) {
    @apply rounded-xl bg-white border-gray-100 shadow-none hover:border-blue-300 transition-all;
}

.premium-select :deep(.el-input__wrapper) {
    @apply rounded-xl bg-white border-gray-100 shadow-none hover:border-blue-300 transition-all;
}

.premium-radio :deep(.el-radio-button__inner) {
    @apply px-6 rounded-xl border-gray-100 mx-1 transition-all;
}

.premium-radio :deep(.el-radio-button:first-child .el-radio-button__inner) {
    @apply rounded-xl;
}

.premium-radio :deep(.el-radio-button:last-child .el-radio-button__inner) {
    @apply rounded-xl;
}

.custom-pagination :deep(.el-pager li) {
    @apply rounded-lg font-bold border-none transition-all;
}

.custom-pagination :deep(.el-pager li.is-active) {
    @apply bg-blue-600 !text-white shadow-lg shadow-blue-200;
}

/* Scrollbar Style */
.max-h-\[600px\]::-webkit-scrollbar {
    width: 6px;
    height: 6px;
}

.max-h-\[600px\]::-webkit-scrollbar-thumb {
    @apply bg-gray-200 rounded-full hover:bg-gray-300;
}
</style>