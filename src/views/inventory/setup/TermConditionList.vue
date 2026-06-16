<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Terms & Condition</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="term-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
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
      <div class="inventory-setup-header-actions flex flex-wrap items-center gap-2">
        <SetupPdfDownloadButton entity-name="termCondition" :title="title" />
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold px-3" size="small" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip content="Add New Terms" placement="top">
          <el-button 
            v-can:add="'termConditionToolStripMenuItem'"
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold px-3" 
            size="small"
            @click="openModal()"
          >
            + Add New
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table Section (Desktop) -->
    <div v-loading="store.loading" class="term-table-shell hidden md:block mt-2">
      <table class="term-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center border-gray-100">SL</th>
            <th class="th w-[140px] border-gray-100">Title</th>
            <th class="th w-[160px] border-gray-100">TC Description</th>
            <th class="th w-[140px] border-gray-100">Subject</th>
            <th class="th border-gray-100">Top Content</th>
            <th class="th border-gray-100">Bottom Content</th>
            <th class="th w-[150px] border-gray-100">Signature</th>
            <th class="th w-[150px] border-gray-100">Enclosure</th>
            <th class="th w-[120px] text-center border-gray-100">Status</th>
            <th class="th w-[120px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in termRows" :key="row.id ?? index" class="term-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td class="td font-bold text-slate-800 whitespace-normal break-words leading-snug">
              {{ row?.title || 'N/A' }}
            </td>

            <td class="td whitespace-normal break-words leading-snug">
              <el-tooltip v-if="shouldTruncateDescription(row, 100)" placement="top" effect="dark">
                <template #content>
                  <div class="max-w-[400px] whitespace-pre-wrap leading-relaxed tc-html" v-html="getTermDescription(row)"></div>
                </template>
                <div class="tc-html text-gray-600 cursor-pointer">
                  {{ getTruncatedDescription(row, 100) }}
                </div>
              </el-tooltip>
              <div v-else class="tc-html text-gray-600" v-html="getTermDescription(row)"></div>
            </td>

            <td class="td font-bold text-slate-800 whitespace-normal break-words leading-snug">
              {{ row?.subject || 'N/A' }}
            </td>

            <td class="td whitespace-normal break-words leading-snug">
              <div class="tc-html text-gray-600" v-html="row?.top_content || row?.topContent || ''"></div>
            </td>

            <td class="td whitespace-normal break-words leading-snug">
              <div class="tc-html text-gray-600" v-html="row?.bottom_text || row?.bottomContent || ''"></div>
            </td>

            <td class="td whitespace-normal break-words">
              <div
                v-if="row?.signature || row?.signatureContent"
                class="tc-html text-gray-600 italic text-[11px]"
                v-html="row?.signature || row?.signatureContent"
              ></div>
              <span v-else class="text-gray-600 italic text-[11px]">-</span>
            </td>

            <td class="td whitespace-normal break-words">
              <div
                v-if="row?.enclosure || row?.enclosureContent"
                class="tc-html text-gray-600 italic text-[11px]"
                v-html="row?.enclosure || row?.enclosureContent"
              ></div>
              <span v-else class="text-gray-600 italic text-[11px]">-</span>
            </td>

            <td class="td text-center">
              <span
                class="term-table-chip px-3 py-1 rounded-full font-semibold text-[11px]"
                :class="String(row?.status) === '1' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
              >
                {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
              </span>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-2">
                <SetupRecordViewButton entity-name="termCondition" :record-id="row.id ?? row.Id" :title="title" />
                <el-tooltip content="Edit Terms" placement="top">
                  <el-button
                    v-can:edit="'termConditionToolStripMenuItem'"
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="handleEdit(row)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Terms" placement="top">
                  <el-button
                    v-can:delete="'termConditionToolStripMenuItem'"
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && termRows.length === 0">
            <td colspan="10" class="td text-center text-gray-500 py-10 italic">
              No terms found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in termRows" :key="'card-'+(row.id ?? index)"
        class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</span>
          <div class="flex gap-2">
            <span :class="String(row?.status) === '1' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'" class="px-2 py-0.5 rounded-full text-[10px] font-bold">
              {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
            </span>
          </div>
        </div>

        <div class="flex flex-col">
          <h3 class="font-bold text-gray-800 text-lg tracking-tight leading-tight uppercase">{{ row.title || 'No Title' }}</h3>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1">{{ row.subject || 'N/A' }}</p>
        </div>

        <div class="tc-html text-sm text-gray-600 border-t border-gray-50 pt-3">
          <el-tooltip v-if="shouldTruncateDescription(row, 100)" placement="top" effect="dark">
            <template #content>
              <div class="max-w-[80vw] whitespace-pre-wrap leading-relaxed tc-html" v-html="getTermDescription(row)"></div>
            </template>
            <div class="cursor-pointer">
              {{ getTruncatedDescription(row, 100) }}
            </div>
          </el-tooltip>
          <div v-else v-html="getTermDescription(row)"></div>
        </div>
        <div class="text-xs text-gray-500 space-y-1">
          <div class="flex gap-1">
            <span class="font-bold">Top:</span>
            <div class="tc-html flex-1" v-html="row.top_content || row.topContent || ''"></div>
          </div>
          <div class="flex gap-1">
            <span class="font-bold">Bottom:</span>
            <div class="tc-html flex-1" v-html="row.bottom_text || row.bottomContent || ''"></div>
          </div>
          <div class="flex gap-1">
            <span class="font-bold">Signature:</span>
            <div class="tc-html flex-1" v-html="row.signature || row.signatureContent || ''"></div>
          </div>
          <div class="flex gap-1">
            <span class="font-bold">Enclosure:</span>
            <div class="tc-html flex-1" v-html="row.enclosure || row.enclosureContent || ''"></div>
          </div>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <SetupRecordViewButton entity-name="termCondition" :record-id="row.id ?? row.Id" :title="title" />
          <el-button 
            v-can:edit="'termConditionToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
            @click="handleEdit(row)"
          >
            Edit
          </el-button>
          <el-button 
            v-can:delete="'termConditionToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
            @click="handleDelete(row.id)"
          >
            Delete
          </el-button>
        </div>
      </div>

      <div v-if="!store.loading && termRows.length === 0" class="text-center text-gray-500 py-10 italic">
        No terms found.
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="termPaginationTotal > 0" class="mt-4 flex justify-end pb-4">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        :current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        @size-change="onPageSizeChange"
        :total="termPaginationTotal"
        @current-change="onPageChange"
      />
    </div>

    <!-- Mobile FAB for Add Terms -->
    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can:add="'termConditionToolStripMenuItem'">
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
      :title="isEdit ? 'Edit Terms & Condition' : 'Add Terms & Condition'"
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '900px' }"
      class="term-dialog !rounded-xl"
      :close-on-click-modal="false"
      @close="handleDialogClose"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        class="term-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :span="24">
              <el-form-item label="Subject" prop="subject">
                <el-input v-model="form.subject" placeholder="Enter subject" clearable />
              </el-form-item>
            </el-col>

            <el-col :span="24">
              <el-form-item label="Top Content" prop="top_content">
                <div class="editor-wrap compact-editor-wrap">
                  <QuillEditor
                    v-model:content="form.top_content"
                    content-type="html"
                    theme="snow"
                    :toolbar="compactToolbar"
                    placeholder="Enter top content"
                    class="quill-editor compact-quill-editor"
                  />
                </div>
              </el-form-item>
            </el-col>

            <el-col :span="24">
              <el-form-item label="T & C" prop="terms_condition">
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
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Bottom Content" prop="bottom_text">
                <div class="editor-wrap compact-editor-wrap">
                  <QuillEditor
                    v-model:content="form.bottom_text"
                    content-type="html"
                    theme="snow"
                    :toolbar="compactToolbar"
                    placeholder="Enter bottom content"
                    class="quill-editor compact-quill-editor"
                  />
                </div>
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Signature" prop="signature">
                <div class="editor-wrap compact-editor-wrap">
                  <QuillEditor
                    v-model:content="form.signature"
                    content-type="html"
                    theme="snow"
                    :toolbar="compactToolbar"
                    placeholder="Enter signature"
                    class="quill-editor compact-quill-editor"
                  />
                </div>
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Enclosure" prop="enclosure">
                <div class="editor-wrap compact-editor-wrap">
                  <QuillEditor
                    v-model:content="form.enclosure"
                    content-type="html"
                    theme="snow"
                    :toolbar="compactToolbar"
                    placeholder="Enter enclosure"
                    class="quill-editor compact-quill-editor"
                  />
                </div>
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="12">
              <el-form-item label="Status" prop="status">
                <div class="w-full rounded-xl border border-blue-100 bg-white px-4 py-2 flex items-center justify-between shadow-sm">
                  <div>
                    <p class="font-bold text-slate-800 text-sm">{{ form.status === '1' ? 'Active Terms' : 'Inactive Terms' }}</p>
                    <p class="text-[10px] text-slate-500">Enable or disable this terms setup.</p>
                  </div>
                  <el-switch
                    v-model="form.status"
                    inline-prompt
                    active-text="ON"
                    inactive-text="OFF"
                    active-value="1"
                    inactive-value="0"
                  />
                </div>
              </el-form-item>
            </el-col>
          </el-row>

          <div v-if="Object.keys(store.errors || {}).length > 0" class="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg">
            <p class="text-xs font-bold text-red-600 mb-1">Please correct the following errors:</p>
            <ul class="list-disc list-inside">
              <li v-for="(err, key) in store.errors" :key="key" class="text-[11px] text-red-500 font-medium capitalize">
                {{ key }}: {{ Array.isArray(err) ? err[0] : err }}
              </li>
            </ul>
          </div>
        </div>
      </el-form>

      <template #footer>
        <div class="flex justify-end gap-2">
          <el-tooltip content="Cancel and Close" placement="top">
            <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6 shadow-sm" @click="isModalOpen = false">Cancel</el-button>
          </el-tooltip>
          <el-tooltip :content="isEdit ? 'Update Terms' : 'Save Terms'" placement="top">
            <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="saveTerms" :loading="saving || store.submitting">
              {{ isEdit ? 'Update' : 'Save' }}
            </el-button>
          </el-tooltip>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import SetupPdfDownloadButton from '@/components/inventory/setup/SetupPdfDownloadButton.vue'
import SetupRecordViewButton from '@/components/inventory/setup/SetupRecordViewButton.vue'
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { usePrcPurchaseOrderTcStore } from '@/stores/prcPurchaseOrderTcStore'
import { showApiError } from '@/utils/errorHandler'

/** Quill */
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'

const store = usePrcPurchaseOrderTcStore()
const title = 'Terms & Condition'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
const termRows = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()
  let rows = [...(store.items || [])]

  if (search) {
    rows = rows.filter((row) => [
      getTermTitle(row),
      getTermDescription(row),
      getTermSubject(row),
      getTermTopContent(row),
      getTermBottomContent(row),
      getTermSignature(row),
      getTermEnclosure(row),
      getTermCompany(row),
      isActiveTerm(row) ? 'active' : 'inactive',
    ].some((value) => String(value ?? '').toLowerCase().includes(search)))
  }

  if (sortColumn && sortDirection) {
    rows.sort((a, b) => {
      const result = String(getSortableValue(a, sortColumn) ?? '').localeCompare(String(getSortableValue(b, sortColumn) ?? ''), undefined, {
        numeric: true,
        sensitivity: 'base',
      })
      return sortDirection === 'desc' ? -result : result
    })
  }

  return rows
})

const termPaginationTotal = computed(() => {
  return String(store.filters.SearchTerm || '').trim()
    ? termRows.value.length
    : Number(store.pagination?.total || 0) || termRows.value.length || 0
})

const toolbar = [
  [{ header: [1, 2, 3, 4, 5, 6, false] }],
  [{ font: [] }],
  [{ size: ['small', false, 'large', 'huge'] }],
  ['bold', 'italic', 'underline', 'strike'],
  [{ color: [] }, { background: [] }],
  [{ script: 'sub' }, { script: 'super' }],
  [{ list: 'ordered' }, { list: 'bullet' }],
  [{ indent: '-1' }, { indent: '+1' }],
  [{ direction: 'rtl' }],
  [{ align: [] }],
  ['blockquote', 'code-block'],
  ['link', 'image'],
  ['clean'],
]

const compactToolbar = [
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
  status: [{ required: true, message: 'Status is required', trigger: 'change' }],
}

function getCurrentCompanyId() {
  const value = localStorage.getItem('companyId') || localStorage.getItem('selectedCompanyId')
  const numberValue = Number(value)
  return Number.isFinite(numberValue) && numberValue > 0 ? numberValue : null
}

function getTermTitle(row) {
  return row?.title ?? row?.Title ?? ''
}

function getTermDescription(row) {
  return row?.tcdescription ?? row?.tcDescription ?? row?.TCDescription ?? row?.terms_condition ?? ''
}

function stripHtml(html) {
  if (!html) return '';
  return String(html).replace(/<[^>]*>?/gm, '').replace(/&nbsp;/g, ' ').trim();
}

function shouldTruncateDescription(row, length = 100) {
  const desc = getTermDescription(row);
  return stripHtml(desc).length > length;
}

function getTruncatedDescription(row, length = 100) {
  const text = stripHtml(getTermDescription(row));
  return text.length > length ? text.substring(0, length) + '...' : text;
}

function getTermSubject(row) {
  return row?.subject ?? row?.Subject ?? ''
}

function getTermTopContent(row) {
  return row?.top_content ?? row?.topContent ?? row?.TopContent ?? ''
}

function getTermBottomContent(row) {
  return row?.bottom_text ?? row?.bottomContent ?? row?.BottomContent ?? ''
}

function getTermSignature(row) {
  return row?.signature ?? row?.signatureContent ?? row?.SignatureContent ?? ''
}

function getTermEnclosure(row) {
  return row?.enclosure ?? row?.enclosureContent ?? row?.EnclosureContent ?? ''
}

function getTermCompany(row) {
  const companyId = row?.company_id ?? row?.companyId ?? row?.CompanyId
  const company = (store.companies || []).find((item) => String(item.id) === String(companyId))
  return row?.company_name ?? row?.companyName ?? row?.CompanyName ?? company?.name ?? companyId ?? ''
}

function isActiveTerm(row) {
  const status = row?.status ?? row?.Status ?? row?.isActive ?? row?.IsActive
  return String(status ?? '1') === '1' || status === true || String(status).toLowerCase() === 'true'
}

function getSortableValue(row, key) {
  if (key === 'subject') return getTermSubject(row)
  if (key === 'company_id') return getTermCompany(row)
  if (key === 'status') return isActiveTerm(row) ? 'active' : 'inactive'
  return row?.[key]
}

function resetForm() {
  form.id = null
  form.company_id = getCurrentCompanyId()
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
    const detail = item
    form.id = detail.id ?? null
    form.company_id = detail.company_id ?? detail.companyId ?? detail.CompanyId ?? null
    form.subject = getTermSubject(detail)
    form.top_content = getTermTopContent(detail)
    form.terms_condition = getTermDescription(detail)
    form.bottom_text = getTermBottomContent(detail)
    form.signature = getTermSignature(detail)
    form.enclosure = getTermEnclosure(detail)
    form.status = String(detail.status ?? detail.Status ?? (detail.isActive === false || detail.IsActive === false ? '0' : '1'))
  } else {
    isEdit.value = false
  }

  form.company_id = form.company_id || getCurrentCompanyId()

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchItems(page)
}

function onPageSizeChange(size) {
  store.params.PageSize = size
  onPageChange(1)
}

async function applyFilters() {
  await store.fetchItems(1)
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await store.fetchItems(1)
}

async function saveTerms() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    form.company_id = form.company_id || getCurrentCompanyId()

    if (isEdit.value) {
      await store.updateItem(form.id, form)
      ElMessage.success('Terms & Condition updated successfully!')
    } else {
      await store.createItem(form)
      ElMessage.success('Terms & Condition added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchItems(store.params.PageNumber ?? 1)
  } catch (e) {
    showApiError(e)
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
    await store.deleteItem(id)
    ElMessage.success('Term deleted successfully!')
    store.fetchItems(store.params.PageNumber ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      showApiError(error, 'Delete failed')
    }
  }
}

let liveSearchTimer = null
let suppressNextFilterFetch = false

onMounted(async () => {
  await store.fetchItems(1)
  await store.fetchCompanies?.()
})

onBeforeUnmount(() => {
  clearTimeout(liveSearchTimer)
})

watch(
  () => ({ ...store.filters }),
  () => {
    if (suppressNextFilterFetch) {
      suppressNextFilterFetch = false
      return
    }

    clearTimeout(liveSearchTimer)
    liveSearchTimer = setTimeout(() => {
      applyFilters()
    }, 350)
  },
  { deep: true }
)
</script>

<style scoped>
.th {
  border: 1px solid #e2e8f0;
  padding: 8px 10px;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
  text-transform: uppercase;
  font-weight: 700;
  position: sticky;
  top: 0;
  z-index: 20;
  white-space: nowrap;
}

.td {
  border: 1px solid #f1f5f9;
  padding: 6px 10px;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
  vertical-align: middle;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  line-height: 1.45;
}

.term-table-shell {
  width: 100%;
  max-height: calc(100vh - 11em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.term-list-table {
  width: 100%;
  min-width: 1200px;
  font-size: 12px;
  line-height: 1.4;
}

.term-list-table .th,
.term-list-table .td,
.term-list-table :deep(.el-button),
.term-list-table :deep(.el-icon),
.term-list-table .tc-html {
  font-size: 12px;
  line-height: 1.4;
}

.term-filter-form :deep(.el-form-item) {
  margin-right: 8px;
  margin-bottom: 0 !important;
}

.term-filter-form :deep(.el-form-item__label) {
  padding-right: 4px;
  font-size: 12px;
  font-weight: 600;
}

.term-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.term-table-row:hover .td {
  background-color: #eff6ff;
}

.term-table-chip {
  white-space: nowrap;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 16px;
}

.term-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
  padding-bottom: 20px;
}

.term-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.term-form :deep(.el-form-item__label) {
  font-weight: 600;
}

.editor-wrap {
  width: 100%;
  overflow: hidden;
  border: 1px solid #dbe3ef;
  border-radius: 10px;
  background: #ffffff;
}

.compact-editor-wrap {
  border-radius: 8px;
}

.quill-editor :deep(.ql-toolbar) {
  border: 0;
  border-bottom: 1px solid #e5e7eb;
  background: #f8fafc;
  white-space: normal;
}

.quill-editor :deep(.ql-toolbar .ql-formats) {
  margin-bottom: 4px;
}

.quill-editor :deep(.ql-container) {
  border: 0;
  min-height: 220px;
}

.quill-editor :deep(.ql-editor) {
  min-height: 220px;
  font-size: 13px;
  line-height: 1.6;
}

.compact-quill-editor :deep(.ql-container) {
  min-height: 120px;
}

.compact-quill-editor :deep(.ql-editor) {
  min-height: 120px;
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
  .term-dialog :deep(.el-dialog) {
    width: 96vw !important;
    max-width: 96vw;
    margin: 2vh auto !important;
    max-height: 96vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .term-dialog :deep(.el-dialog__header) {
    padding: 14px 14px 8px;
  }

  .term-dialog :deep(.el-dialog__body) {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 8px 14px 12px;
  }

  .term-dialog :deep(.el-dialog__footer) {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    padding: 10px 14px 14px;
  }

  .term-dialog :deep(.el-dialog__footer .el-button) {
    margin-left: 0;
  }

  .form-card {
    padding: 12px;
  }
}

@media (max-width: 480px) {
  .term-dialog :deep(.el-dialog) {
    width: 98vw !important;
    max-width: 98vw;
    margin: 1vh auto !important;
    max-height: 98vh;
  }

  .term-dialog :deep(.el-dialog__body) {
    padding: 8px 10px 10px;
  }

  .term-dialog :deep(.el-dialog__footer) {
    padding: 10px;
  }

  .term-dialog :deep(.el-dialog__footer .el-button) {
    flex: 1 1 120px;
    min-width: 0;
  }

  .form-card {
    padding: 10px;
    border-radius: 8px;
  }
}
</style>
