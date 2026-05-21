<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">PO Terms & Conditions</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="po-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input v-model="store.filters.SearchTerm" placeholder="Subject / Terms" clearable class="!w-60" />
          </el-form-item>
          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-44" @change="applyFilters">
              <el-option label="Subject" value="subject" />
              <el-option label="Company" value="company_id" />
              <el-option label="Status" value="status" />
            </el-select>
          </el-form-item>
          <el-form-item label="Order" class="!mb-0">
            <el-select v-model="store.filters.SortDirection" placeholder="Order" clearable class="!w-28" @change="applyFilters">
              <el-option label="Asc" value="asc" />
              <el-option label="Desc" value="desc" />
            </el-select>
          </el-form-item>
          <el-form-item class="!mb-0">
            <el-button class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-3" @click="resetFilters">
              Reset
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- Actions Wrapper -->
      <div class="flex gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold px-3" size="small" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip content="Add New PO Terms" placement="top">
          <el-button 
            v-can:add="'styleDetailToolStripMenuItem'" 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold px-3" 
            size="small"
            @click="openModal()"
          >
            + Add New
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table (same design) -->
    <div v-loading="store.loading" class="po-table-shell border border-gray-100 rounded-xl shadow-sm mt-2">
      <table class="po-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10 uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center">SL</th>
            <th class="th">Company</th>
            <th class="th">Terms Condition</th>
            <th class="th w-[120px] text-center">Status</th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in poTermsRows" :key="row.id ?? index" class="po-table-row">
            <td class="td text-center font-semibold">
              {{ index + 1 }}
            </td>

            <td class="td font-mono">
              {{ row?.company_name || row?.company_id || 'N/A' }}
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
              <div class="flex justify-center gap-1">
                <el-tooltip content="Edit PO Terms" placement="top">
                  <el-button 
                    v-can:edit="'styleDetailToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete PO Terms" placement="top">
                  <el-button 
                    v-can:delete="'styleDetailToolStripMenuItem'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && poTermsRows.length === 0">
            <td colspan="5" class="td text-center text-gray-500 py-6">
              No PO terms found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="(store.pagination?.total ?? 0) > 0" class="mt-4 flex justify-end">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        :current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        @size-change="onPageSizeChange"
        :total="store.pagination.total"
        @current-change="onPageChange"
      />
    </div>

    <!-- MODAL -->
    <el-dialog
      :title="isEdit ? 'Edit PO Terms' : 'Add PO Terms'"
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
        <el-tooltip :content="isEdit ? 'Update PO Terms' : 'Save PO Terms'" placement="top">
          <el-button class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90" @click="saveTerms" :loading="saving || store.submitting">
            {{ isEdit ? 'Update' : 'Save' }}
          </el-button>
        </el-tooltip>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit, Delete, Search, Refresh } from '@element-plus/icons-vue'
import { usePoTermsStore } from '@/stores/inventory/setup/poTermsStore'
import { showApiError } from '@/utils/errorHandler'

/** Quill */
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'

const store = usePoTermsStore()

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
const poTermsRows = computed(() => store.poTerms || [])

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

async function openModal(item = null) {
  resetForm()

  if (item) {
    isEdit.value = true
    const detail = item.id ? await store.fetchPoTerm(item.id).catch(() => item) : item
    form.id = detail.id ?? null
    form.company_id = detail.company_id ?? null
    form.subject = detail.subject ?? ''
    form.top_content = detail.top_content ?? ''
    form.terms_condition = detail.terms_condition ?? ''
    form.bottom_text = detail.bottom_text ?? ''
    form.signature = detail.signature ?? ''
    form.enclosure = detail.enclosure ?? ''
    form.status = String(detail.status ?? '1')
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchPoTerms(page)
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  onPageChange(1)
}

function applyFilters() {
  store.fetchPoTerms(1)
}

function resetFilters() {
  store.resetFilters()
  store.fetchPoTerms(1)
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
      ElMessage.success('PO terms updated successfully!')
    } else {
      await store.addPoTerms(payload)
      ElMessage.success('PO terms added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchPoTerms(store.pagination?.current_page ?? 1)
  } catch (e) {
    showApiError(e)
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this PO terms?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deletePoTerms(id)
    ElMessage.success('PO terms deleted successfully!')
    await store.fetchPoTerms(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      showApiError(error, 'Delete failed')
    }
  }
}

let liveSearchTimer = null

onMounted(async () => {
  await store.fetchPoTerms(1)
  await store.fetchCompanies?.()
})

onBeforeUnmount(() => {
  clearTimeout(liveSearchTimer)
})

watch(
  () => store.filters.SearchTerm,
  () => {
    clearTimeout(liveSearchTimer)
    liveSearchTimer = setTimeout(() => {
      applyFilters()
    }, 350)
  }
)
</script>

<style scoped>
.po-terms-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.th {
  border: 1px solid #e2e8f0;
  padding: 0.55rem 0.7rem;
  white-space: nowrap;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
  text-transform: uppercase;
  font-weight: 800;
  font-size: 12px;
  line-height: 1.25;
  letter-spacing: 0;
  word-break: break-word;
}

.td {
  border: 1px solid #f1f5f9;
  padding: 0.55rem 0.7rem;
  white-space: normal;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
  font-size: 12px;
  line-height: 1.35;
  word-break: break-word;
  overflow-wrap: anywhere;
}

.po-table-shell {
  width: 100%;
  max-height: calc(100vh - 11em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.po-list-table {
  table-layout: fixed;
  width: 100%;
  font-size: 12px;
}

.po-list-table .th,
.po-list-table .td,
.po-list-table :deep(.el-button),
.po-list-table :deep(.el-icon) {
  font-size: 12px;
}

.po-filter-form :deep(.el-form-item) {
  margin-right: 8px;
  margin-bottom: 0 !important;
}

.po-filter-form :deep(.el-form-item__label) {
  padding-right: 4px;
  font-size: 12px;
  font-weight: 600;
}

.po-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.po-table-row:hover .td {
  background-color: #eff6ff;
}

.tc-html {
  font-size: 12px;
  line-height: 1.35;
  overflow-wrap: anywhere;
  word-break: break-word;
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

@media (max-width: 768px) {
  .po-terms-dialog :deep(.el-dialog) {
    width: 96vw !important;
    max-width: 96vw;
    margin: 2vh auto !important;
    max-height: 96vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .po-terms-dialog :deep(.el-dialog__header) {
    padding: 14px 14px 8px;
  }

  .po-terms-dialog :deep(.el-dialog__body) {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 8px 14px 12px;
  }

  .po-terms-dialog :deep(.el-dialog__footer) {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    padding: 10px 14px 14px;
  }

  .po-terms-dialog :deep(.el-dialog__footer .el-button) {
    margin-left: 0;
  }

  .po-row {
    grid-template-columns: 1fr;
  }

  .po-label {
    border-right: 0;
    border-bottom: 1px solid #cfd8e3;
    min-height: 34px;
  }

  .po-field {
    padding: 8px;
  }

  .po-textarea :deep(.el-textarea__inner) {
    min-height: 100px;
  }

  .quill-editor :deep(.ql-toolbar) {
    white-space: normal;
  }

  .quill-editor :deep(.ql-container),
  .quill-editor :deep(.ql-editor) {
    min-height: 150px;
  }
}

@media (max-width: 480px) {
  .po-terms-dialog :deep(.el-dialog) {
    width: 98vw !important;
    max-width: 98vw;
    margin: 1vh auto !important;
    max-height: 98vh;
  }

  .po-terms-dialog :deep(.el-dialog__header) {
    padding: 12px 12px 6px;
  }

  .po-terms-dialog :deep(.el-dialog__body) {
    padding: 8px 10px 10px;
  }

  .po-terms-dialog :deep(.el-dialog__footer) {
    padding: 10px;
  }

  .po-terms-dialog :deep(.el-dialog__footer .el-button) {
    flex: 1 1 120px;
    min-width: 0;
  }

  .po-field {
    padding: 7px;
  }

  .quill-editor :deep(.ql-container),
  .quill-editor :deep(.ql-editor) {
    min-height: 130px;
  }
}
</style>
