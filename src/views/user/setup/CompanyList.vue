<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Company Lists</h2>

      <div class="flex gap-2">
        <el-button class="!bg-[var(--info-btn-bg)] !text-[var(--info-btn-color)] border-none hover:opacity-90 font-bold" @click="$router.back()">Back</el-button>
        <el-button v-can="'userInfoToolStripMenuItem'" class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex" @click="openModal()">
          + Add {{ title }}
        </el-button>
      </div>
    </div>

    <!-- Table -->
    <div class="hidden md:block max-h-[550px] overflow-y-auto overflow-x-auto border rounded shadow mt-6 bg-white">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10">
          <tr>
            <th class="th">SL</th>
            <th v-for="f in companyFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in store.companies" :key="row.id">
            <td class="td text-center font-semibold text-gray-800">
              {{ index + 1 }}
            </td>

            <td v-for="f in companyFields" :key="f.key" class="td font-mono text-gray-800">
              <!-- Icon -->
              <template v-if="f.key === 'icon'">
                <img
                  v-if="row?.icon"
                  :src="row.icon"
                  :alt="row?.name || 'Company Logo'"
                  height="60"
                  width="60"
                  class="rounded border bg-white"
                />
                <span v-else class="text-gray-400">No Logo</span>
              </template>

              <!-- Status -->
              <template v-else-if="f.key === 'status'">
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

            <td class="td" v-can="'costCenterToolStripMenuItem'">
              <button
                type="button"
                @click="openModal(row)"
                class="px-3 py-1 bg-[var(--primary-btn-bg)] text-[var(--primary-btn-color)] font-bold rounded mr-2 hover:opacity-90 transition-all shadow-sm"
              >
                Edit
              </button>
            </td>
          </tr>

          <tr v-if="!store.companies || store.companies.length === 0">
            <td :colspan="companyFields.length + 2" class="td text-center text-gray-500 py-6">
              No companies found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in store.companies" :key="'card-'+row.id"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ index + 1 }}</span>
          <span :class="String(row?.status) === '1' ? 'px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700' : 'px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700'">
            {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
          </span>
        </div>
        
        <div class="flex gap-4 items-center">
            <template v-if="row?.icon">
                <img :src="row.icon" height="50" width="50" class="rounded border bg-white object-contain" />
            </template>
            <div v-else class="w-[50px] h-[50px] rounded border bg-gray-50 flex items-center justify-center text-xs text-gray-400 font-medium">
                No Logo
            </div>
            
            <div class="flex flex-col">
                <h3 class="font-bold text-gray-800 text-lg">{{ row?.name }}</h3>
                <span class="text-sm font-mono text-gray-500">{{ row?.code }}</span>
            </div>
        </div>
        
        <div class="text-sm text-gray-600 flex flex-col gap-1 mt-1">
            <div v-if="row?.phone" class="flex items-center gap-2"><strong class="text-gray-400">Phone:</strong> {{ row.phone }}</div>
            <div v-if="row?.address" class="flex items-start gap-2"><strong class="text-gray-400">Address:</strong> <span class="leading-tight">{{ row.address }}</span></div>
        </div>

        <div class="mt-2 flex justify-end" v-can="'user-edit'">
          <el-button 
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--primary-btn-bg) !important; color: var(--primary-btn-color) !important;"
            @click="openModal(row)"
          >
            Edit
          </el-button>
        </div>
      </div>
      <div v-if="!store.companies || store.companies.length === 0" class="text-center text-gray-500 py-6">
        No companies found.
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

    <!-- MODAL -->
    <el-dialog
      :title="isEdit ? 'Edit Company ' : 'Add Company'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '760px' }"
      class="company-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        label-position="top"
        class="company-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <!-- LEFT -->
            <el-col :xs="24" :md="14">
              
              <el-form-item label="Company Group" prop="cmnGroupId">
                <el-select
                  v-model="form.cmnGroupId"
                  placeholder="Select company Group"
                  class="w-full"
                  clearable
                  filterable
                >
                  <el-option label="Group A" :value="1" />
                  <el-option label="Group B" :value="2" />
                  <el-option label="Group C" :value="3" />
                  <el-option label="Group D" :value="4" />
                </el-select>
              </el-form-item>
                <p v-if="store.errors?.cmnGroupId" class="text-xs text-red-500 mt-1"> {{ store.errors.cmnGroupId[0] }} </p>
              

              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Enter company name" />
              </el-form-item>
              <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1"> {{ store.errors.name[0] }} </p>

              <el-form-item label="Prefix" prop="prefix">
                <el-input v-model="form.prefix" placeholder="e.g. CMPNY" />
              </el-form-item>

              <el-form-item label="Address" prop="address">
                <el-input
                  v-model="form.address"
                  type="textarea"
                  :rows="4"
                  placeholder="Enter address"
                  resize="none"
                />
              </el-form-item>

              <el-form-item label="Factory Address" prop="factoryAddress">
                <el-input
                  v-model="form.factoryAddress"
                  type="textarea"
                  :rows="4"
                  placeholder="Enter factory address"
                  resize="none"
                />
              </el-form-item>
              <el-form-item label="Remarks" prop="remarks">
                <el-input
                  v-model="form.remarks"
                  type="textarea"
                  :rows="4"
                  placeholder="Enter remarks"
                  resize="none"
                />
              </el-form-item>
            </el-col>

            <!-- RIGHT -->
            <el-col :xs="24" :md="10">
              <el-form-item label="Contact No" prop="contactNo">
                <el-input v-model="form.contactNo" placeholder="e.g. +8801XXXXXXXXX" />
              </el-form-item>

              <el-form-item label="Email" prop="email">
                <el-input v-model="form.email" placeholder="e.g. info@domain.com" />
              </el-form-item>

              <el-form-item label="Web" prop="web">
                <el-input v-model="form.web" placeholder="e.g. www.domain.com" />
              </el-form-item>

              <el-form-item label="Logo" prop="icon">
                <el-upload
                  class="logo-uploader"
                  :before-upload="beforeUpload"
                  :on-change="handleFileChange"
                  :auto-upload="false"
                  :show-file-list="false"
                  accept="image/*"
                >
                  <div class="logo-box">
                    <img v-if="previewIcon" :src="previewIcon" class="logo-img" />
                    <div v-else class="logo-placeholder">
                      <el-icon class="plus-ic"><Plus /></el-icon>
                      <div class="hint">Upload Logo</div>
                      <div class="sub-hint">PNG/JPG • Max 5MB</div>
                    </div>
                  </div>
                </el-upload>
              </el-form-item>

              <el-form-item label="Status" prop="status" class="status-row">
                <el-switch
                  v-model="form.status"
                  active-text="Active"
                  active-value="1"
                  inactive-value="0"
                  inactive-text="Inactive"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-button class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] border-none hover:opacity-90 font-bold px-6 shadow-sm" @click="isModalOpen = false">Cancel</el-button>
        <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveCompany" :loading="saving">
          {{ isEdit ? 'Update' : 'Save' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- Mobile FAB for Add Company -->
    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can="'userInfoToolStripMenuItem'">
        <button
            @click="openModal()"
            class="w-14 h-14 rounded-full shadow-2xl flex items-center justify-center text-white transition-transform active:scale-90 hover:scale-105"
            style="background-color: var(--add-btn-bg) !important;"
        >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-[var(--add-btn-color)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 4v16m8-8H4" />
            </svg>
        </button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { useCompanyStore } from '@/stores/user/setup/companyStore'
import { issueReturnRules } from '@/validation/Rules'

const store = useCompanyStore()
const title = 'Company'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)

const formRef = ref()
const previewIcon = ref('')
const rules = issueReturnRules

const form = reactive({
  id: null,
  name: '',
  address: '',
  factoryAddress: '',
  contactNo: '',
  email: '',
  web: '',
  remarks: '',
  prefix: '',
  cmnGroupId: null, // ✅ number হবে
})


const companyFields = [
  { key: 'name', label: 'Company Name' },
  { key: 'address', label: 'Address' },
  { key: 'factoryAddress', label: 'Factory Address' },
  { key: 'contactNo', label: 'Contact Number' },
  { key: 'email', label: 'Email' },
  { key: 'web', label: 'Website' },
  { key: 'remarks', label: 'Remarks' },
  { key: 'prefix', label: 'Prefix' },
  { key: 'cmnGroupId', label: 'Company Group' },
  // { key: 'icon', label: 'Logo' },
  // { key: 'status', label: 'Status' },
  
]

function beforeUpload(file) {
  const isImage = !!file?.type?.startsWith?.('image/')
  const isLt5M = (file?.size ?? 0) / 1024 / 1024 < 5

  if (!isImage) ElMessage.error('Only image files allowed!')
  if (!isLt5M) ElMessage.error('Image size should be less than 5MB!')

  return isImage && isLt5M
}

function handleFileChange(uploadFile) {
  const rawFile = uploadFile?.raw || uploadFile
  if (!rawFile) return

  // Validate again for safety
  if (!beforeUpload(rawFile)) return

  const reader = new FileReader()
  reader.onload = (e) => {
    const base64 = e?.target?.result
    previewIcon.value = typeof base64 === 'string' ? base64 : ''
    form.icon = previewIcon.value || null
  }
  reader.readAsDataURL(rawFile)
}

function resetForm() {
  form.id = null 
  form.name = ''
  form.address = ''
  form.factoryAddress = ''
  form.contactNo = ''
  form.email = ''
  form.web = ''
  form.remarks = ''
  form.prefix = ''
  form.cmnGroupId = ''
  // form.icon = null
  // form.status = '1'
  previewIcon.value = ''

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
    form.cmnGroupId = item.cmnGroupId ?? ''
    form.name = item.name ?? ''
    form.prefix = item.prefix ?? ''
    form.address = item.address ?? ''
    form.factoryAddress = item.factoryAddress ?? ''
    form.contactNo  = item.phone ?? ''
    form.email = item.email ?? ''
    form.web = item.web ?? ''
    form.remarks = item.remarks ?? ''
    // form.status = String(item.status ?? '1')
    // previewIcon.value = item.icon ?? ''
   // form.icon = item.icon ?? null
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  // safest: call store fetch directly
  store.fetchCompanies(page)
}

async function saveCompany() {
  if (!formRef.value) return

  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      name: form.name,
      address: form.address,
      cmnGroupId: Number(form.cmnGroupId), // ✅ important
      factoryAddress: form.factoryAddress,
      contactNo: form.contactNo,
      email: form.email,
      web: form.web,
      remarks: form.remarks,
      prefix: form.prefix,
    }

    if (isEdit.value) {
      await store.updateCompany({ ...payload, id: form.id })
      ElMessage.success('Company updated successfully!')
    } else {
      await store.addCompany(payload)
      ElMessage.success('Company added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    store.fetchCompanies(store.pagination?.current_page ?? 1)

  } catch (e) {
    console.log(e.response)
    ElMessage.error(e?.response?.data?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  store.fetchCompanies(1)
})
</script>

<style scoped>
.company-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.company-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.company-form :deep(.el-form-item__label) {
  font-weight: 600;
  color: #2b3a55;
}

/* upload box */
.logo-uploader {
  width: 100%;
}

.logo-box {
  width: 100%;
  height: 150px;
  border: 1px dashed #9db7e8;
  border-radius: 10px;
  background: #f6fbff;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  cursor: pointer;
}

.logo-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #fff;
}

.logo-placeholder {
  text-align: center;
  padding: 10px;
}

.plus-ic {
  font-size: 28px;
}

.hint {
  margin-top: 6px;
  font-weight: 700;
  color: #2b3a55;
}

.sub-hint {
  margin-top: 2px;
  font-size: 12px;
  color: #6b7a99;
}

.status-row :deep(.el-form-item__content) {
  display: flex;
  align-items: center;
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
