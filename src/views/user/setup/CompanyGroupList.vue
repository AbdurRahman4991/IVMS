<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Company Group Lists</h2>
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
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-1">
          <tr>
            <th class="th">SL</th>
            <th v-for="f in groupCompanyFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in store.brands" :key="row.id">
            <td class="td text-center font-semibold text-gray-800">{{ index + 1 }}</td>

            <td v-for="f in groupCompanyFields" :key="f.key" class="td font-mono text-gray-800">
              <!-- Icon -->
              <template v-if="f.key === 'icon'">
                <img
                  v-if="row.icon"
                  :src="row.icon"
                  :alt="row.name"
                  height="60"
                  width="60"
                  class="rounded border bg-white"
                />
                <span v-else class="text-gray-400">No Logo</span>
              </template>

              <!-- Status -->
              <template v-else-if="f.key === 'status'">
                <span :class="String(row.status) === '1' ? 'text-green-600 font-bold' : 'text-red-600 font-bold'">
                  {{ String(row.status) === '1' ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <!-- Other -->
              <template v-else>
                {{ row[f.key] }}
              </template>
            </td>

            <td class="td" v-can="'brand-edit'">
              <button @click="openModal(row)" class="px-2 py-1 bg-[var(--primary-btn-bg)] text-white rounded mr-2">
                Edit
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="store.pagination.total > 0" class="mt-4 flex justify-end">
      <el-pagination
        background
        layout="prev, pager, next, total"
        :current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        :total="store.pagination.total"
        @current-change="store.goToPage"
      />
    </div>

    <!-- MODAL -->
    <el-dialog
      :title="isEdit ? 'Edit Company Group' : 'Add Company Group'"
      v-model="isModalOpen"
      width="760px"
      class="company-group-dialog"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="company-group-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <!-- LEFT -->
            <el-col :xs="24" :md="14">
              <el-form-item label="Group Code" prop="code">
                <el-input v-model="form.code" placeholder="e.g. 1" />
              </el-form-item>

              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Enter company group name" />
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

              <el-form-item label="Remarks" prop="remarks">
                <el-input
                  v-model="form.remarks"
                  type="textarea"
                  :rows="3"
                  placeholder="Optional remarks"
                  resize="none"
                />
              </el-form-item>
            </el-col>

            <!-- RIGHT -->
            <el-col :xs="24" :md="10">
              <el-form-item label="Contact No" prop="phone">
                <el-input v-model="form.phone" placeholder="e.g. +8801XXXXXXXXX" />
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

          <el-divider class="soft-divider" />
          <el-form-item label="Description" prop="description">
            <el-input
              type="textarea"
              v-model="form.description"
              placeholder="Enter description"
              :rows="3"
              resize="none"
            />
          </el-form-item>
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
import { useCompanyGroupStore } from '@/stores/user/setup/companyGroupStore'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

const store = useCompanyGroupStore()
const title = 'Company Group'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)

const formRef = ref(null)
const previewIcon = ref('')

const form = reactive({
  id: null,
  code: '',
  name: '',
  address: '',
  remarks: '',
  phone: '',
  email: '',
  web: '',
  icon: null,         // base64 or file depending on backend
  description: '',
  status: '1',
})

const rules = {
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  // code: [{ required: true, message: 'Code is required', trigger: 'blur' }],
}

const groupCompanyFields = [
  { key: 'code', label: 'Group Code' },
  { key: 'name', label: 'Group Name' },
  { key: 'address', label: 'Address' },
  { key: 'phone', label: 'Contact No.' },
  { key: 'icon', label: 'Logo' },
  { key: 'status', label: 'Status' },
]

function beforeUpload(file) {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) ElMessage.error('Only image files allowed!')
  if (!isLt5M) ElMessage.error('Image size should be less than 5MB!')

  return isImage && isLt5M
}

function handleFileChange(file) {
  const rawFile = file.raw || file
  const reader = new FileReader()

  reader.onload = (e) => {
    previewIcon.value = e.target.result
    form.icon = e.target.result // base64
  }

  reader.readAsDataURL(rawFile)
}

function resetForm() {
  form.id = null
  form.code = ''
  form.name = ''
  form.address = ''
  form.remarks = ''
  form.phone = ''
  form.email = ''
  form.web = ''
  form.icon = null
  form.description = ''
  form.status = '1'
  previewIcon.value = ''
  formRef.value?.clearValidate?.()
}

function openModal(item = null) {
  resetForm()

  if (item) {
    isEdit.value = true
    form.id = item.id ?? null
    form.code = item.code ?? item.group_code ?? ''
    form.name = item.name ?? item.group_name ?? ''
    form.address = item.address ?? ''
    form.remarks = item.remarks ?? ''
    form.phone = item.phone ?? item.contact ?? ''
    form.email = item.email ?? ''
    form.web = item.web ?? ''
    form.description = item.description ?? ''
    form.status = String(item.status ?? '1')
    form.icon = item.icon ?? null
    previewIcon.value = item.icon ?? ''
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

async function saveGroup() {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    saving.value = true
    try {
      const payload = { ...form } // reactive -> plain object

      if (isEdit.value) {
        await store.updateGroup(payload)
      } else {
        await store.addGroup(payload)
      }

      isModalOpen.value = false
      resetForm()
    } finally {
      saving.value = false
    }
  })
}

onMounted(() => store.fetchGroups(1))
</script>

<style scoped>
.company-group-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.company-group-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.company-group-form :deep(.el-form-item__label) {
  font-weight: 600;
  color: #2b3a55;
}

/* upload box */
.logo-uploader { width: 100%; }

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

.plus-ic { font-size: 28px; }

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

.soft-divider { margin: 10px 0 12px; }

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