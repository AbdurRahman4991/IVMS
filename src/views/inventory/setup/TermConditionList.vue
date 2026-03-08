```
<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Terms & Condition</h2>

      <div class="flex gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip content="Add New Terms" placement="top">
          <el-button v-can="'user-list'" class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold" @click="openModal()">
            + Add New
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
            <th class="th">Company</th>
            <th class="th">Terms Condition</th>
            <th class="th w-[120px] text-center">Status</th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in (store.poTerms ?? [])" :key="row.id ?? index">
            <td class="td text-center font-semibold">
              {{ index + 1 }}
            </td>

            <td class="td font-mono">
              {{ row?.company_id ?? '' }}
            </td>

            <!-- HTML render from editor -->
            <td class="td">
              <div class="tc-html" v-html="row?.terms_condition ?? ''"></div>
            </td>

            <td class="td text-center">
              <span
                :class="String(row?.status) === '1'
                  ? 'text-green-600 font-bold'
                  : 'text-red-600 font-bold'"
              >
                {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
              </span>
            </td>

            <td class="td text-center">
              <div v-can="'user-edit'" class="flex justify-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                <el-tooltip content="Edit Terms" placement="top">
                  <el-button
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all"
                    @click="handleEdit(row)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Terms" placement="top">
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

          <tr v-if="!store.poTerms || store.poTerms.length === 0">
            <td colspan="5" class="td text-center text-gray-500 py-6">
              No terms found.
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
      :title="isEdit ? 'Edit Terms & Condition' : 'Add Terms & Condition'"
      v-model="isModalOpen"
      width="900px"
      class="po-terms-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"

        class="po-terms-form"
      >
        <!-- Screen shot-like paper -->
        <div class="po-paper">
          <!-- Subject -->
          <div class="po-row">
            <div class="po-label">Subject</div>
            <div class="po-field">
              <el-form-item prop="subject" class="m-0">
                <el-input
                  v-model="form.subject"
                  class="po-input"
                  placeholder="Purchase Order for Supply"
                />
              </el-form-item>
            </div>
          </div>

          <!-- Top Content -->
          <div class="po-row tall">
            <div class="po-label">Top Content</div>
            <div class="po-field">
              <el-form-item prop="top_content" class="m-0">
                <el-input
                  v-model="form.top_content"
                  type="textarea"
                  class="po-textarea"
                  resize="none"
                  placeholder="Write top content..."
                />
              </el-form-item>
            </div>
          </div>

          <!-- T & C -->
          <div class="po-row tall">
            <div class="po-label">T &amp; C</div>
            <div class="po-field">
              <el-form-item prop="terms_condition" class="m-0">
                <div class="editor-wrap">
                  <QuillEditor
                    v-model:content="form.terms_condition"
                    content-type="html"
                    theme="snow"
                    :toolbar="toolbar"
                    class="quill-editor"
                  />
                </div>
              </el-form-item>
            </div>
          </div>

          <!-- Bottom -->
          <div class="po-row tall">
            <div class="po-label">Bottom</div>
            <div class="po-field">
              <el-form-item prop="bottom_text" class="m-0">
                <el-input
                  v-model="form.bottom_text"
                  type="textarea"
                  class="po-textarea"
                  resize="none"
                  placeholder="Write bottom text..."
                />
              </el-form-item>
            </div>
          </div>

          <!-- Signature -->
          <div class="po-row tall">
            <div class="po-label">Signature</div>
            <div class="po-field">
              <el-form-item prop="signature" class="m-0">
                <el-input
                  v-model="form.signature"
                  type="textarea"
                  class="po-textarea"
                  resize="none"
                  placeholder="Thanking you..."
                />
              </el-form-item>
            </div>
          </div>

          <!-- Enclosure -->
          <div class="po-row">
            <div class="po-label">Enclosure</div>
            <div class="po-field">
              <el-form-item prop="enclosure" class="m-0">
                <el-input
                  v-model="form.enclosure"
                  class="po-input"
                  placeholder="Enclosure (if any)..."
                />
              </el-form-item>
            </div>
          </div>

          <!-- Company -->
          <div class="po-row">
            <div class="po-label">Company</div>
            <div class="po-field">
              <el-form-item prop="company_id" class="m-0">
                <el-select
                  v-model="form.company_id"
                  class="w-full"
                  placeholder="Select company"
                  filterable
                  clearable
                >
                  <el-option
                    v-for="c in (store.companies ?? [])"
                    :key="c.id"
                    :label="c.name"
                    :value="c.id"
                  />
                </el-select>
              </el-form-item>
            </div>
          </div>

          <!-- Status -->
          <div class="po-row">
            <div class="po-label">Status</div>
            <div class="po-field">
              <el-form-item prop="status" class="m-0">
                <el-select v-model="form.status" class="w-full" placeholder="Select">
                  <el-option label="Active" value="1" />
                  <el-option label="Inactive" value="0" />
                </el-select>
              </el-form-item>
            </div>
          </div>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Terms' : 'Save Terms'" placement="top">
          <el-button class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90" @click="saveTerms" :loading="saving">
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
import { usePoTermsStore } from '@/stores/inventory/setup/poTermsStore'

/** Quill */
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'

const store = usePoTermsStore()

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)

const toolbar = [
  ['bold', 'italic', 'underline'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  [{ align: [] }],
  ['link'],
  ['clean'],
]

const form = reactive({
  id: null,
  company_id: null,
  subject: '',
  top_content: '',
  terms_condition: '', // HTML
  bottom_text: '',
  signature: '',
  enclosure: '',
  status: '1',
})

const rules = {
  subject: [{ required: true, message: 'Subject is required', trigger: 'blur' }],
  top_content: [{ required: true, message: 'Top content is required', trigger: 'blur' }],
  terms_condition: [{ required: true, message: 'T & C is required', trigger: 'blur' }],
  company_id: [{ required: true, message: 'Company is required', trigger: 'change' }],
  status: [{ required: true, message: 'Status is required', trigger: 'change' }],
}

function resetForm() {
  form.id = null
  form.company_id = null
  form.subject = ''
  form.top_content = ''
  form.terms_condition = ''
  form.bottom_text = ''
  form.signature = ''
  form.enclosure = ''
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
    form.company_id = item.company_id ?? null
    form.subject = item.subject ?? ''
    form.top_content = item.top_content ?? ''
    form.terms_condition = item.terms_condition ?? ''
    form.bottom_text = item.bottom_text ?? ''
    form.signature = item.signature ?? ''
    form.enclosure = item.enclosure ?? ''
    form.status = String(item.status ?? '1')
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchPoTerms(page)
}

async function saveTerms() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      company_id: form.company_id,
      subject: form.subject,
      top_content: form.top_content,
      terms_condition: form.terms_condition,
      bottom_text: form.bottom_text,
      signature: form.signature,
      enclosure: form.enclosure,
      status: form.status,
    }

    if (isEdit.value) {
      await store.updatePoTerms(payload)
      ElMessage.success('Terms & Condition updated successfully!')
    } else {
      await store.addPoTerms(payload)
      ElMessage.success('Terms & Condition added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchPoTerms(store.pagination?.current_page ?? 1)
  } catch (e) {
    ElMessage.error(e?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

const handleEdit = (row) => {
  openModal(row)
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this term?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deletePoTerm(id)
    ElMessage.success('Term deleted successfully!')
    store.fetchPoTerms()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}

onMounted(async () => {
  await store.fetchPoTerms(1)
  await store.fetchCompanies?.()
})
</script>

<style scoped>
.po-terms-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

/* Paper layout */
.po-paper {
  border: 1px solid #cfd8e3;
  border-radius: 6px;
  background: #fff;
  overflow: hidden;
}
.po-row {
  display: grid;
  grid-template-columns: 160px 1fr;
  border-bottom: 1px solid #cfd8e3;
}
.po-row:last-child {
  border-bottom: 0;
}
.po-label {
  background: #f3f6fb;
  border-right: 1px solid #cfd8e3;
  padding: 4px 6px;
  font-weight: 600;
  color: #374151;
  display: flex;
  align-items: center;
}
.po-field {
  padding: 6px 0; /* ✅ left margin 0 */
  width: 100%;
}

/* Remove extra Element spacing */
.po-terms-form :deep(.el-form-item) {
  margin: 0;
}

/* Full width inputs */
.po-input {
  width: 100%;
}
.po-input :deep(.el-input__wrapper) {
  width: 100%;
  border: 1px solid #d1d5db;   /* ✅ FULL BORDER */
  border-radius: 4px;
  box-shadow: none;
}

/* textarea full border + height */
.po-textarea {
  width: 100%;
}
.po-textarea :deep(.el-textarea__inner) {
  width: 100%;
  min-height: 120px;
  border: 1px solid #d1d5db;   /* ✅ FULL BORDER */
  border-radius: 4px;
}

/* focus border */
.po-input :deep(.el-input__wrapper.is-focus) {
  border-color: #409eff;
}
.po-textarea :deep(.el-textarea__inner:focus) {
  border-color: #409eff;
}

/* ✅ FULL WIDTH editor */
.editor-wrap {
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  overflow: hidden;
  background: #fff;
}
.quill-editor {
  width: 100%;
}
.quill-editor :deep(.ql-toolbar) {
  width: 100%;
  border: none;
  border-bottom: 1px solid #e5e7eb;
}
.quill-editor :deep(.ql-container) {
  width: 100%;
  min-height: 180px;
  border: none;
}
.quill-editor :deep(.ql-editor) {
  min-height: 180px;
  font-size: 14px;
  line-height: 1.45;
}

/* select full border */
.po-field :deep(.el-select) {
  width: 100%;
}
.po-field :deep(.el-select .el-input__wrapper) {
  border: 1px solid #d1d5db;
  border-radius: 4px;
  box-shadow: none;
}

/* HTML in table look */
.tc-html :deep(p) {
  margin: 0 0 6px 0;
}
.tc-html :deep(ol),
.tc-html :deep(ul) {
  padding-left: 18px;
  margin: 0;
}
</style>