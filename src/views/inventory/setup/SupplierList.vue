<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Supplier Lists</h2>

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

    <!-- Table (same design) -->
    <div class="max-h-[550px] overflow-y-auto overflow-x-auto border rounded shadow mt-6">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10">
          <tr>
            <th class="th w-[70px] text-center">SL</th>
            <th v-for="f in supplierFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in (store.suppliers ?? [])" :key="row.id ?? index">
            <td class="td text-center font-semibold">
              {{ index + 1 }}
            </td>

            <td v-for="f in supplierFields" :key="f.key" class="td font-mono">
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

              <!-- Elisted -->
              <template v-else-if="f.key === 'is_elisted'">
                <span :class="row?.is_elisted ? 'text-green-600 font-bold' : 'text-gray-600'">
                  {{ row?.is_elisted ? 'Yes' : 'No' }}
                </span>
              </template>

              <!-- Other -->
              <template v-else>
                {{ row?.[f.key] ?? '' }}
              </template>
            </td>

            <td class="td text-center border" v-can="'user-edit'">
              <div class="flex justify-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                <el-tooltip content="Edit Supplier" placement="top">
                  <el-button
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all"
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Supplier" placement="top">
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

          <tr v-if="!store.suppliers || store.suppliers.length === 0">
            <td :colspan="supplierFields.length + 2" class="td text-center text-gray-500 py-6">
              No suppliers found.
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
      :title="isEdit ? 'Edit Supplier' : 'Add Supplier'"
      v-model="isModalOpen"
      width="760px"
      class="supplier-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        class="supplier-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="24">
              <el-form-item label="Code" prop="code">
                <el-input v-model="form.code" placeholder="S001163" />
              </el-form-item>

              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Supplier name" />
              </el-form-item>

              <el-form-item label="Type" prop="type">
                <el-select v-model="form.type" class="w-full" placeholder="Select type" filterable>
                  <el-option label="Local" value="Local" />
                  <el-option label="Foreign" value="Foreign" />
                </el-select>
              </el-form-item>

              <el-form-item label="Address" prop="address">
                <el-input
                  v-model="form.address"
                  type="textarea"
                  :rows="3"
                  resize="none"
                  placeholder="Full address"
                />
              </el-form-item>

              <el-form-item label="Country" prop="country">
                <el-select v-model="form.country" class="w-full" placeholder="Select country" filterable>
                  <el-option label="Bangladesh" value="Bangladesh" />
                  <el-option label="India" value="India" />
                  <el-option label="Pakistan" value="Pakistan" />
                  <el-option label="Nepal" value="Nepal" />
                  <el-option label="Sri Lanka" value="Sri Lanka" />
                </el-select>
              </el-form-item>

              <el-form-item label="Phone" prop="phone">
                <el-input v-model="form.phone" placeholder="Phone" />
              </el-form-item>

              <el-form-item label="Fax" prop="fax">
                <el-input v-model="form.fax" placeholder="Fax" />
              </el-form-item>

              <el-form-item label="Email" prop="email">
                <el-input v-model="form.email" placeholder="Email" />
              </el-form-item>

              <el-form-item label="Web" prop="web">
                <el-input v-model="form.web" placeholder="Website" />
              </el-form-item>

              <el-form-item label="Contact Person" prop="contact_person">
                <el-input v-model="form.contact_person" placeholder="Contact person name" />
              </el-form-item>

              <el-form-item label="Contact Person Phone" prop="contact_person_phone">
                <el-input v-model="form.contact_person_phone" placeholder="Contact person phone" />
              </el-form-item>

              <el-form-item label="Remarks" prop="remarks">
                <el-input
                  v-model="form.remarks"
                  type="textarea"
                  :rows="3"
                  resize="none"
                  placeholder="Remarks"
                />
              </el-form-item>

              <el-form-item label="C/O Particulars" prop="co_particulars">
                <el-input v-model="form.co_particulars" placeholder="C/O particulars" />
              </el-form-item>

              <el-form-item label="Is Elisted" prop="is_elisted">
                <el-checkbox v-model="form.is_elisted"> </el-checkbox>
              </el-form-item>

              <el-form-item label="Status" prop="status">
                <el-checkbox v-model="form.active"> </el-checkbox>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Supplier' : 'Save Supplier'" placement="top">
          <el-button class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 font-bold" @click="saveSupplier" :loading="saving">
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
import { Plus, Search, Edit, Delete } from '@element-plus/icons-vue'
import { useSupplierStore } from '@/stores/inventory/setup/supplierStore'

const store = useSupplierStore()
const title = 'Supplier'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)

const form = reactive({
  id: null,
  code: '',
  name: '',
  type: 'Local',
  address: '',
  country: 'Bangladesh',
  phone: '',
  fax: '',
  email: '',
  web: '',
  contact_person: '',
  contact_person_phone: '',
  remarks: '',
  co_particulars: '',
  is_elisted: false,
  active: true, // UI checkbox -> status
})

function activeToStatus(active) {
  return active ? '1' : '0'
}
function statusToActive(status) {
  return String(status ?? '1') === '1'
}

const rules = {
  code: [{ required: true, message: 'Code is required', trigger: 'blur' }],
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  type: [{ required: true, message: 'Type is required', trigger: 'change' }],
  country: [{ required: true, message: 'Country is required', trigger: 'change' }],
  email: [{ type: 'email', message: 'Invalid email', trigger: 'blur' }],
}

const supplierFields = [
  { key: 'code', label: 'Code' },
  { key: 'name', label: 'Name' },
  { key: 'type', label: 'Type' },
  { key: 'country', label: 'Country' },
  { key: 'phone', label: 'Phone' },
  { key: 'is_elisted', label: 'Elisted' },
  { key: 'status', label: 'Status' },
]

function resetForm() {
  form.id = null
  form.code = ''
  form.name = ''
  form.type = 'Local'
  form.address = ''
  form.country = 'Bangladesh'
  form.phone = ''
  form.fax = ''
  form.email = ''
  form.web = ''
  form.contact_person = ''
  form.contact_person_phone = ''
  form.remarks = ''
  form.co_particulars = ''
  form.is_elisted = false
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
    form.type = item.type ?? 'Local'
    form.address = item.address ?? ''
    form.country = item.country ?? 'Bangladesh'
    form.phone = item.phone ?? ''
    form.fax = item.fax ?? ''
    form.email = item.email ?? ''
    form.web = item.web ?? ''
    form.contact_person = item.contact_person ?? ''
    form.contact_person_phone = item.contact_person_phone ?? ''
    form.remarks = item.remarks ?? ''
    form.co_particulars = item.co_particulars ?? ''
    form.is_elisted = Boolean(item.is_elisted ?? false)
    form.active = statusToActive(item.status)
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchSuppliers(page)
}

async function saveSupplier() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      code: form.code,
      name: form.name,
      type: form.type,
      address: form.address,
      country: form.country,
      phone: form.phone,
      fax: form.fax,
      email: form.email,
      web: form.web,
      contact_person: form.contact_person,
      contact_person_phone: form.contact_person_phone,
      remarks: form.remarks,
      co_particulars: form.co_particulars,
      is_elisted: form.is_elisted ? 1 : 0,
      status: activeToStatus(form.active),
    }

    if (isEdit.value) {
      await store.updateSupplier(payload)
      ElMessage.success('Supplier updated successfully!')
    } else {
      await store.addSupplier(payload)
      ElMessage.success('Supplier added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchSuppliers(store.pagination?.current_page ?? 1)
  } catch (e) {
    ElMessage.error(e?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this supplier?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteSupplier(id)
    ElMessage.success('Supplier deleted successfully!')
    store.fetchSuppliers(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}

onMounted(async () => {
  await store.fetchSuppliers(1)
})
</script>

<style scoped>
.supplier-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.supplier-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.supplier-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>