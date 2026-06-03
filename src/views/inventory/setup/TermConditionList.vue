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
              <div class="tc-html text-gray-600" v-html="row?.tcdescription || row?.terms_condition || ''"></div>
            </td>

            <td class="td font-bold text-slate-800 whitespace-normal break-words leading-snug">
              {{ row?.subject || 'N/A' }}
            </td>

            <td class="td whitespace-normal break-words leading-snug">
              {{ row?.top_content || row?.topContent || '' }}
            </td>

            <td class="td whitespace-normal break-words leading-snug">
              {{ row?.bottom_text || row?.bottomContent || '' }}
            </td>

            <td class="td whitespace-normal break-words">
              <span class="text-gray-600 italic text-[11px]">{{ row?.signature || row?.signatureContent || '-' }}</span>
            </td>

            <td class="td whitespace-normal break-words">
              <span class="text-gray-600 italic text-[11px]">{{ row?.enclosure || row?.enclosureContent || '-' }}</span>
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

        <div class="tc-html text-sm text-gray-600 line-clamp-4 border-t border-gray-50 pt-3" v-html="row?.tcdescription || row?.terms_condition || ''"></div>
        <div class="text-xs text-gray-500 space-y-1">
          <p><span class="font-bold">Top:</span> {{ row.top_content || row.topContent || '' }}</p>
          <p><span class="font-bold">Bottom:</span> {{ row.bottom_text || row.bottomContent || '' }}</p>
          <p><span class="font-bold">Signature:</span> {{ row.signature || row.signatureContent || '' }}</p>
          <p><span class="font-bold">Enclosure:</span> {{ row.enclosure || row.enclosureContent || '' }}</p>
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
      :width="windowWidth < 768 ? '95%' : '900px'"
      class="po-terms-dialog premium-modal"
      :close-on-click-modal="false"
      @close="handleDialogClose"
      :show-close="false"
    >
      <template #header>
        <div class="flex justify-between items-center bg-gray-50/50 p-6 border-b border-gray-100 rounded-t-2xl">
          <div>
            <h3 class="text-xl font-black text-gray-800 flex items-center gap-2">
              <el-icon class="text-indigo-600"><component :is="isEdit ? Edit : Plus" /></el-icon>
              {{ isEdit ? 'Edit Terms & Condition' : 'Add New Terms' }}
            </h3>
            <p class="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Compose your terms below</p>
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
        class="po-terms-form p-4 md:p-6"
      >
        <!-- Screen shot-like paper -->
        <div class="po-paper shadow-2xl rounded-2xl overflow-hidden border border-gray-100">
          <!-- Subject -->
          <div class="po-row">
            <div class="po-label">Subject</div>
            <div class="po-field">
              <el-form-item prop="subject" class="m-0">
                <el-input
                  v-model="form.subject"
                  class="po-input"
                  placeholder="e.g. Purchase Order for Supply"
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
                  placeholder="Introductory paragraph..."
                  :rows="3"
                />
              </el-form-item>
            </div>
          </div>

          <!-- T & C -->
          <div class="po-row tall">
            <div class="po-label">T &amp; C</div>
            <div class="po-field">
              <el-form-item prop="terms_condition" class="m-0 p-2">
                <div class="editor-wrap !border-gray-200">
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
                  placeholder="Closing clauses..."
                  :rows="2"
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
                  placeholder="Designation, Signature info..."
                  :rows="2"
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
                  placeholder="e.g. Catalog, Price List"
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
                  class="w-full premium-select"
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
              <el-form-item prop="status" class="m-0 p-2">
                <el-radio-group v-model="form.status" class="premium-radio">
                  <el-radio-button label="1">Active</el-radio-button>
                  <el-radio-button label="0">Inactive</el-radio-button>
                </el-radio-group>
              </el-form-item>
            </div>
          </div>
        </div>
      </el-form>

      <template #footer>
        <div class="flex justify-end gap-3 p-6 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl">
          <el-tooltip content="Cancel and Close" placement="top">
            <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-8 !h-12 !rounded-xl shadow-lg shadow-red-100 transition-all active:scale-95" @click="isModalOpen = false">Cancel</el-button>
          </el-tooltip>
          <el-tooltip :content="isEdit ? 'Update Terms' : 'Save Terms'" placement="top">
            <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-12 !h-12 !rounded-xl shadow-lg shadow-indigo-100 transition-all active:scale-95" @click="saveTerms" :loading="saving || store.submitting">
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
import SetupPdfDownloadButton from '@/components/inventory/setup/SetupPdfDownloadButton.vue'
import SetupRecordViewButton from '@/components/inventory/setup/SetupRecordViewButton.vue'
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete, Close, Check } from '@element-plus/icons-vue'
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

function getTermTitle(row) {
  return row?.title ?? row?.Title ?? ''
}

function getTermDescription(row) {
  return row?.tcdescription ?? row?.tcDescription ?? row?.TCDescription ?? row?.terms_condition ?? ''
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
    const detail = item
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

.po-terms-dialog :deep(.el-dialog) {
    @apply rounded-3xl overflow-hidden border-none shadow-2xl;
}

.po-terms-dialog :deep(.el-dialog__header) {
    @apply p-0;
}

.po-terms-dialog :deep(.el-dialog__body) {
    @apply p-0;
}

/* Paper layout */
.po-paper {
  @apply bg-white border border-gray-100 rounded-2xl overflow-hidden;
}

.po-row {
  @apply flex flex-col md:grid md:grid-cols-[200px,1fr] border-b border-gray-100 last:border-b-0;
}

.po-label {
  @apply bg-gray-50/80 p-3 md:p-4 font-bold text-gray-600 text-xs md:text-sm uppercase tracking-wider flex items-center md:border-r border-gray-100;
}

.po-field {
  @apply p-3 md:p-4 bg-white flex items-center;
}

.po-field :deep(.el-form-item) {
    @apply w-full;
}

.premium-input :deep(.el-input__wrapper) {
    @apply rounded-xl bg-white border-gray-100 shadow-none hover:border-indigo-300 transition-all;
}

.premium-select :deep(.el-input__wrapper) {
    @apply rounded-xl bg-white border-gray-100 shadow-none hover:border-indigo-300 transition-all;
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
    @apply bg-indigo-600 !text-white shadow-lg shadow-indigo-200;
}

/* quill editor inside paper */
.editor-wrap {
  @apply border rounded-xl overflow-hidden bg-white w-full;
}

.quill-editor :deep(.ql-toolbar) {
  @apply border-none border-b border-gray-100 bg-gray-50/50;
  white-space: normal;
}

.quill-editor :deep(.ql-toolbar .ql-formats) {
  margin-bottom: 4px;
}

.quill-editor :deep(.ql-container) {
  @apply border-none min-h-[260px];
}

.quill-editor :deep(.ql-editor) {
  min-height: 260px;
  font-size: 13px;
  line-height: 1.6;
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

/* Scrollbar Style */
.max-h-\[600px\]::-webkit-scrollbar {
    width: 6px;
    height: 6px;
}

.max-h-\[600px\]::-webkit-scrollbar-thumb {
    @apply bg-gray-200 rounded-full hover:bg-gray-300;
}

@media (max-width: 768px) {
    .po-label {
        @apply bg-gray-50/50 py-2;
    }
}
</style>
