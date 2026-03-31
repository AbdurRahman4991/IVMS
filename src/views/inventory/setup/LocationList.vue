<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Location Lists</h2>

      <div class="flex gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button 
            v-can:add="'locationToolStripMenuItem'" 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold" 
            @click="openModal()"
          >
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
            <th v-for="f in locationFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in (store.locations ?? [])" :key="row.id ?? index">
            <td class="td text-center font-semibold">
              {{ index + 1 }}
            </td>

            <td v-for="f in locationFields" :key="f.key" class="td font-mono">
              <template v-if="f.key === 'status'">
                <span
                  :class="String(row?.status) === '1'
                    ? 'text-green-600 font-bold'
                    : 'text-red-600 font-bold'"
                >
                  {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <template v-else>
                {{ row?.[f.key] ?? '' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <el-tooltip content="Edit Location" placement="top">
                  <el-button 
                    v-can:edit="'locationToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Location" placement="top">
                  <el-button 
                    v-can:delete="'locationToolStripMenuItem'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>

          <tr v-if="!store.locations || store.locations.length === 0">
            <td :colspan="locationFields.length + 2" class="td text-center text-gray-500 py-6">
              No locations found.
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

    <!-- MODAL (design same, fields replaced) -->
    <el-dialog
      :title="isEdit ? 'Edit Location' : 'Add Location'"
      v-model="isModalOpen"
      width="760px"
      class="location-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="location-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="24">
              <!-- ✅ ছবির মতো fields -->

              <el-form-item label="Location" prop="locationToolStripMenuItem">
                <el-input v-model="form.location" placeholder="House-17" />
              </el-form-item>

              <el-form-item label="Address" prop="address">
                <el-input
                  v-model="form.address"
                  placeholder="House-17, Sector-5, Uttara, Dhaka-1230"
                />
              </el-form-item>

              <el-form-item label="VAT Number" prop="vat_number">
                <el-input v-model="form.vat_number" placeholder="Enter VAT Number" />
              </el-form-item>

              <el-form-item label="TIN Number" prop="tin_number">
                <el-input v-model="form.tin_number" placeholder="Enter TIN Number" />
              </el-form-item>

              <el-form-item label="Street" prop="street">
                <el-input v-model="form.street" placeholder="Enter Street" />
              </el-form-item>

              <el-form-item label="Block" prop="block">
                <el-input v-model="form.block" placeholder="Enter Block" />
              </el-form-item>

              <el-form-item label="Zip Code" prop="zip_code">
                <el-input v-model="form.zip_code" placeholder="0" />
              </el-form-item>

              <el-form-item label="Thana" prop="thana">
                <el-input v-model="form.thana" placeholder="Enter Thana" />
              </el-form-item>

              <el-form-item label="City" prop="city">
                <el-input v-model="form.city" placeholder="Enter City" />
              </el-form-item>

              <el-form-item label="District" prop="district">
                <el-input v-model="form.district" placeholder="Enter District" />
              </el-form-item>

              <el-form-item label="Division" prop="division">
                <el-input v-model="form.division" placeholder="Enter Division" />
              </el-form-item>

              <el-form-item label="Country" prop="country">
                <el-select v-model="form.country" class="w-full" placeholder="Select Country" filterable>
                  <el-option label="Bangladesh" value="Bangladesh" />
                  <el-option label="India" value="India" />
                  <el-option label="Pakistan" value="Pakistan" />
                  <el-option label="Nepal" value="Nepal" />
                  <el-option label="Sri Lanka" value="Sri Lanka" />
                </el-select>
              </el-form-item>

              <!-- Active ? (maps to status) -->
              <el-form-item label="" prop="active">
                <el-checkbox v-model="form.active">Active ?</el-checkbox>
              </el-form-item>

            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Location' : 'Save Location'" placement="top">
          <el-button class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90" type="primary" @click="saveLocation" :loading="saving">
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
import { useLocationStore } from '@/stores/inventory/setup/locationStore'

const store = useLocationStore()
const title = 'Location'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)

/** ✅ New form (image fields) */
const form = reactive({
  id: null,
  location: '',
  address: '',
  vat_number: '',
  tin_number: '',
  street: '',
  block: '',
  zip_code: '',
  thana: '',
  city: '',
  district: '',
  division: '',
  country: 'Bangladesh',
  active: true, // UI checkbox
})

/** ✅ Active checkbox → status 1/0 for backend */
function activeToStatus(active) {
  return active ? '1' : '0'
}
function statusToActive(status) {
  return String(status ?? '1') === '1'
}

/** ✅ validation rules */
const rules = {
  location: [{ required: true, message: 'Location is required', trigger: 'blur' }],
  address: [{ required: true, message: 'Address is required', trigger: 'blur' }],
  country: [{ required: true, message: 'Country is required', trigger: 'change' }],
}

/** ✅ table fields (আপনার backend key অনুযায়ী change করবেন) */
const locationFields = [
  { key: 'locationToolStripMenuItem', label: 'Location' },
  { key: 'address', label: 'Address' },
  { key: 'vat_number', label: 'VAT' },
  { key: 'tin_number', label: 'TIN' },
  { key: 'city', label: 'City' },
  { key: 'district', label: 'District' },
  { key: 'country', label: 'Country' },
  { key: 'status', label: 'Status' },
]

function resetForm() {
  form.id = null
  form.location = ''
  form.address = ''
  form.vat_number = ''
  form.tin_number = ''
  form.street = ''
  form.block = ''
  form.zip_code = ''
  form.thana = ''
  form.city = ''
  form.district = ''
  form.division = ''
  form.country = 'Bangladesh'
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
    form.location = item.location ?? ''
    form.address = item.address ?? ''
    form.vat_number = item.vat_number ?? ''
    form.tin_number = item.tin_number ?? ''
    form.street = item.street ?? ''
    form.block = item.block ?? ''
    form.zip_code = item.zip_code ?? ''
    form.thana = item.thana ?? ''
    form.city = item.city ?? ''
    form.district = item.district ?? ''
    form.division = item.division ?? ''
    form.country = item.country ?? 'Bangladesh'
    form.active = statusToActive(item.status)
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchLocations(page)
}

async function saveLocation() {
  if (!formRef.value) return

  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      location: form.location,
      address: form.address,
      vat_number: form.vat_number,
      tin_number: form.tin_number,
      street: form.street,
      block: form.block,
      zip_code: form.zip_code,
      thana: form.thana,
      city: form.city,
      district: form.district,
      division: form.division,
      country: form.country,
      status: activeToStatus(form.active),
    }

    if (isEdit.value) {
      await store.updateLocation(payload)
      ElMessage.success('Location updated successfully!')
    } else {
      await store.addLocation(payload)
      ElMessage.success('Location added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchLocations(store.pagination?.current_page ?? 1)
  } catch (e) {
    ElMessage.error(e?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this location?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteLocation(id)
    ElMessage.success('Location deleted successfully!')
    store.fetchLocations(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}

onMounted(async () => {
  await store.fetchLocations(1)
})
</script>

<style scoped>
.location-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.location-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.location-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>
