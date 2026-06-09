<template>
  <div class="mob !pt-2 pb-10">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Item Lists</h2>

        <!-- Filters Form -->
        <el-form :inline="true" :model="store.filters" size="small" class="item-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Search" class="!mb-0">
            <el-input
              v-model="store.filters.SearchTerm"
              placeholder="Code / Name / Category / Group / Barcode"
              clearable
              class="!w-64"
            />
          </el-form-item>

          <el-form-item label="Group" class="!mb-0">
            <el-select
              v-model="store.filters.GroupId"
              placeholder="All groups"
              clearable
              filterable
              class="!w-44"
            >
              <el-option
                v-for="g in groupFilterOptions"
                :key="g.id"
                :label="g.name"
                :value="g.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="Category" class="!mb-0">
            <el-select
              v-model="store.filters.CategoryId"
              placeholder="All categories"
              clearable
              filterable
              class="!w-44"
            >
              <el-option
                v-for="c in (store.categories ?? [])"
                :key="c.id"
                :label="c.name"
                :value="c.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="Sort By" class="!mb-0">
            <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-44">
              <el-option label="Code" value="code" />
              <el-option label="Name" value="name" />
              <el-option label="Category" value="category_name" />
              <el-option label="Group" value="group_name" />
              <el-option label="Unit" value="unit_name" />
              <el-option label="Barcode" value="barcode" />
              <el-option label="Status" value="status" />
            </el-select>
          </el-form-item>

          <el-form-item label="Order" class="!mb-0">
            <el-select v-model="store.filters.SortDirection" placeholder="Order" clearable class="!w-28">
              <el-option label="Ascending" value="asc" />
              <el-option label="Descending" value="desc" />
            </el-select>
          </el-form-item>

          <el-form-item class="!mb-0">
            <el-tooltip content="Clear All Filters" placement="top">
              <el-button
                class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-3"
                @click="resetFilters"
              >
                Reset
              </el-button>
            </el-tooltip>
          </el-form-item>
        </el-form>
      </div>

      <!-- Actions Wrapper -->
      <div class="inventory-setup-header-actions flex flex-wrap items-center gap-2">
        <SetupPdfDownloadButton entity-name="item" :title="title" />
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold px-3" size="small" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button 
            v-can:add="'itemToolStripMenuItem'" 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold px-3" 
            size="small"
            @click="$router.push('/item-create')"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table (Desktop) -->
    <div v-loading="store.loading" class="item-table-shell hidden md:block mt-2">
      <table class="item-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[80px] text-center border-gray-100">SL</th>
            <th v-for="f in itemFields" :key="f.key" class="th border-gray-100">
              {{ f.label }}
            </th>
            <th class="th w-[130px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredItems" :key="row.id ?? index" class="item-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="f in itemFields" :key="f.key" class="td">
              <!-- Active -->
              <template v-if="f.key === 'status'">
                <span
                  class="item-table-chip px-3 py-1 rounded-full font-semibold"
                  :class="isActiveStatus(row?.status) ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                >
                  {{ isActiveStatus(row?.status) ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <!-- Service -->
              <template v-else-if="f.key === 'is_service_item'">
                <span
                  class="item-table-chip px-3 py-1 rounded-full font-semibold"
                  :class="isServiceItem(row?.is_service_item) ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'"
                >
                  {{ isServiceItem(row?.is_service_item) ? 'Yes' : 'No' }}
                </span>
              </template>

              <!-- Other -->
              <template v-else>
                {{ row?.[f.key] ?? 'N/A' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <SetupRecordViewButton entity-name="item" :record-id="row.id ?? row.Id" :title="title" />
                <el-tooltip content="Edit Item" placement="top">
                  <el-button 
                    v-can:edit="'itemToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Item" placement="top">
                  <el-button 
                    v-can:delete="'itemToolStripMenuItem'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredItems.length === 0">
            <td :colspan="itemFields.length + 2" class="td text-center text-gray-500 py-6">
              No items found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div
        v-for="(row, index) in filteredItems"
        :key="'card-' + (row.id ?? index)"
        class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3"
      >
        <div class="flex justify-between items-start gap-3">
          <span class="text-xs font-bold text-gray-400">
            #{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
          </span>
          <div class="flex flex-wrap justify-end gap-1">
            <span
              class="px-2 py-0.5 rounded-full text-[10px] font-black uppercase"
              :class="isActiveStatus(row?.status) ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
            >
              {{ isActiveStatus(row?.status) ? 'Active' : 'Inactive' }}
            </span>
            <span
              class="px-2 py-0.5 rounded-full text-[10px] font-black uppercase"
              :class="isServiceItem(row?.is_service_item) ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'"
            >
              {{ isServiceItem(row?.is_service_item) ? 'Service' : 'Stock' }}
            </span>
          </div>
        </div>

        <div class="flex flex-col gap-1">
          <h3 class="font-bold text-gray-800 text-lg leading-tight break-words">{{ row.name || 'N/A' }}</h3>
          <p class="text-xs font-semibold text-blue-600 break-words">{{ row.code || 'N/A' }}</p>
          <p class="text-xs text-gray-500 break-words">{{ row.category_name || 'N/A' }} / {{ row.group_name || 'N/A' }}</p>
          <p v-if="row.barcode" class="text-xs text-gray-600 break-words">{{ row.barcode }}</p>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <SetupRecordViewButton entity-name="item" :record-id="row.id ?? row.Id" :title="title" />
          <el-button
            v-can:edit="'itemToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
            @click="openModal(row)"
          >
            Edit
          </el-button>
          <el-button
            v-can:delete="'itemToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
            @click="handleDelete(row.id)"
          >
            Delete
          </el-button>
        </div>
      </div>

      <div v-if="!store.loading && filteredItems.length === 0" class="text-center text-gray-500 py-6">
        No items found.
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="(store.pagination?.total ?? 0) > 0" class="item-pagination mt-4 mb-8 pb-6 flex justify-end">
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

    <!-- MODAL (same design, fields like image) -->
    <el-dialog
      :title="isEdit ? 'Edit Item' : 'Add Item'"
      v-model="isModalOpen"
      width="980px"
      class="item-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="item-form"
      >
        <div class="form-card">
          <!-- Tabs like image -->
          <el-tabs v-model="activeTab" type="card" class="item-tabs">
            <!-- General -->
            <el-tab-pane label="General" name="general">
              <el-row :gutter="16">
                <el-col :xs="24" :md="12">
                  <el-form-item label="Code" prop="code">
                    <el-input
                      v-model="form.code"
                      :placeholder="codeLoading ? 'Generating...' : 'Auto Generated'"
                      readonly
                      class="font-mono"
                    />
                  </el-form-item>

                  <el-form-item label="Name" prop="name">
                    <el-input v-model="form.name" placeholder="Ball Pen (Blue)" />
                  </el-form-item>
                  <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1">{{ store.errors.name[0] }} </p>

                  <el-form-item label="Category" prop="category_id">
                    <div class="flex gap-2 w-full">
                      <el-select v-model="form.category_id" class="flex-1" placeholder="Select category" filterable>
                        <el-option
                          v-for="c in categoryOptions"
                          :key="c.id"
                          :label="c.name"
                          :value="c.id"
                        />
                      </el-select>
                      <el-tooltip content="Add Category" placement="top">
                        <el-button :icon="Plus" circle @click="openSubModal('category')" />
                      </el-tooltip>
                    </div>
                  </el-form-item>

                  <el-form-item label="Group" prop="group_id">
                    <div class="flex gap-2 w-full">
                      <el-select v-model="form.group_id" class="flex-1" placeholder="Select group" filterable>
                        <el-option
                          v-for="g in groupOptions"
                          :key="g.id"
                          :label="g.name"
                          :value="g.id"
                        />
                      </el-select>
                      <el-tooltip content="Add Group" placement="top">
                        <el-button :icon="Plus" circle @click="openSubModal('group')" />
                      </el-tooltip>
                    </div>
                  </el-form-item>

                  <el-form-item label="Unit" prop="unit_id">
                    <el-select v-model="form.unit_id" class="w-full" placeholder="Select unit" filterable>
                      <el-option
                        v-for="u in (store.units ?? [])"
                        :key="u.id"
                        :label="u.name"
                        :value="u.id"
                      />
                    </el-select>
                  </el-form-item>
                </el-col>

                <el-col :xs="24" :md="12">
                  <el-form-item label="Specification" prop="specification">
                    <el-input v-model="form.specification" placeholder="Specification" />
                  </el-form-item>

                  <el-form-item label="Color" prop="colorToolStripMenuItem">
                    <el-input v-model="form.color" placeholder="Color" />
                  </el-form-item>

                  <el-form-item label="Type/Style" prop="type_style">
                    <el-select v-model="form.type_style" class="w-full" placeholder="Select type/style" filterable>
                      <el-option v-for="t in (store.typeStyles ?? [])" :key="t.id ?? t" :label="t.name ?? t" :value="t.id ?? t" />
                    </el-select>
                  </el-form-item>

                  <el-form-item label="Brand" prop="brand_id">
                    <el-select v-model="form.brand_id" class="w-full" placeholder="Select brand" filterable>
                      <el-option
                        v-for="b in (store.brands ?? [])"
                        :key="b.id"
                        :label="b.name"
                        :value="b.id"
                      />
                    </el-select>
                  </el-form-item>

                  <el-form-item label="Model" prop="modelToolStripMenuItem">
                    <el-select v-model="form.model" class="w-full" placeholder="Select model" filterable>
                      <el-option v-for="m in (store.models ?? [])" :key="m.id ?? m" :label="m.name ?? m" :value="m.id ?? m" />
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row :gutter="16">
                <el-col :xs="24" :md="12">
                  <el-form-item label="Size" prop="sizeToolStripMenuItem">
                    <el-select v-model="form.size" class="w-full" placeholder="Select size" filterable>
                      <el-option v-for="s in (store.sizes ?? sizes)" :key="s.id ?? s" :label="s.name ?? s" :value="s.id ?? s" />
                    </el-select>
                  </el-form-item>

                  <el-form-item label="Grade" prop="gradeToolStripMenuItem">
                    <el-select v-model="form.grade" class="w-full" placeholder="Select grade" filterable>
                      <el-option v-for="g in (store.grades ?? grades)" :key="g.id ?? g" :label="g.name ?? g" :value="g.id ?? g" />
                    </el-select>
                  </el-form-item>
                </el-col>

                <el-col :xs="24" :md="12">
                  <el-form-item label="Origin" prop="originToolStripMenuItem">
                    <el-select v-model="form.origin" class="w-full" placeholder="Select origin" filterable>
                      <el-option v-for="o in (store.origins ?? origins)" :key="o.id ?? o" :label="o.name ?? o" :value="o.id ?? o" />
                    </el-select>
                  </el-form-item>

                  <el-form-item label="Barcode" prop="barcode">
                    <el-input v-model="form.barcode" placeholder="Barcode" />
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row :gutter="16">
                <el-col :xs="24" :md="12">
                  <el-form-item label="Active ?" prop="active">
                    <el-switch 
                      v-model="form.active" 
                      inline-prompt
                      active-text="Yes"
                      inactive-text="No"
                      style="--el-switch-on-color: var(--primary-btn-bg); --el-switch-off-color: var(--danger-btn-bg)"
                    />
                  </el-form-item>
                </el-col>

                <el-col :xs="24" :md="12">
                  <el-form-item label="Is Service Item ?" prop="is_service_item">
                    <el-switch 
                      v-model="form.is_service_item" 
                      inline-prompt
                      active-text="Yes"
                      inactive-text="No"
                      style="--el-switch-on-color: var(--primary-btn-bg); --el-switch-off-color: var(--danger-btn-bg)"
                    />
                  </el-form-item>
                </el-col>
              </el-row>
            </el-tab-pane>

            <!-- Inventory (placeholder, you can add fields later) -->
            <el-tab-pane label="Inventory" name="inventory">
              <div class="text-sm text-gray-600 px-2 py-2">
                Inventory fields can be added here.
              </div>
            </el-tab-pane>

            <!-- Production (placeholder) -->
            <el-tab-pane label="Production" name="production">
              <div class="text-sm text-gray-600 px-2 py-2">
                Production fields can be added here.
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="border-none hover:opacity-90 font-bold px-6" style="background-color: var(--cancel-btn-bg) !important; color: var(--cancel-btn-color) !important;" @click="isModalOpen = false">Cancel</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Item' : 'Save Item'" placement="top">
          <el-button 
            v-if="isEdit"
            v-can:edit="'itemToolStripMenuItem'"
            class="border-none hover:opacity-90 font-bold px-8" 
            style="background-color: var(--primary-btn-bg) !important; color: var(--primary-btn-color) !important;" 
            @click="saveItem" 
            :loading="saving || store.submitting"
          >
            Update
          </el-button>
          <el-button 
            v-else
            v-can:add="'itemToolStripMenuItem'"
            class="border-none hover:opacity-90 font-bold px-8" 
            style="background-color: var(--primary-btn-bg) !important; color: var(--primary-btn-color) !important;" 
            @click="saveItem" 
            :loading="saving || store.submitting"
          >
            Save
          </el-button>
        </el-tooltip>
      </template>
    </el-dialog>

    <el-dialog
      v-model="subModal.isOpen"
      :title="'Add New ' + subModal.title"
      width="520px"
      :close-on-click-modal="false"
      @close="closeSubModal"
    >
      <el-form ref="subFormRef" :model="subModal.form" :rules="subModal.rules" label-width="110px">
        <el-form-item v-if="subModal.type === 'category'" label="Prefix">
          <el-input v-model="subModal.form.prefix" placeholder="Enter prefix" />
        </el-form-item>

        <el-form-item :label="subModal.nameLabel" prop="name">
          <el-input v-model="subModal.form.name" :placeholder="'Enter ' + subModal.nameLabel.toLowerCase()" />
        </el-form-item>

        <el-form-item v-if="subModal.type === 'category'" label="Post Fix">
          <el-input v-model="subModal.form.postFix" placeholder="Enter post fix" />
        </el-form-item>

        <el-form-item v-if="subModal.type === 'group'" label="Category">
          <el-select v-model="subModal.form.category_id" placeholder="Select category" filterable clearable class="w-full">
            <el-option
              v-for="c in (store.categories ?? [])"
              :key="c.id"
              :label="c.name"
              :value="c.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="Active">
          <el-switch
            v-model="subModal.form.active"
            inline-prompt
            active-text="Yes"
            inactive-text="No"
            style="--el-switch-on-color: var(--primary-btn-bg); --el-switch-off-color: var(--danger-btn-bg)"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button
          class="border-none hover:opacity-90 font-bold px-6"
          style="background-color: var(--cancel-btn-bg) !important; color: var(--cancel-btn-color) !important;"
          @click="closeSubModal"
        >
          Cancel
        </el-button>
        <el-button
          class="border-none hover:opacity-90 font-bold px-8"
          style="background-color: var(--add-btn-bg) !important; color: var(--add-btn-color) !important;"
          :loading="subModal.saving"
          @click="saveSubEntity"
        >
          Save
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import SetupPdfDownloadButton from '@/components/inventory/setup/SetupPdfDownloadButton.vue'
import SetupRecordViewButton from '@/components/inventory/setup/SetupRecordViewButton.vue'
import PaginatedSelect from '@/components/PaginatedSelect.vue'
import { computed, ref, reactive, onBeforeUnmount, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit, Delete, Plus } from '@element-plus/icons-vue'
import { useItemStore } from '@/stores/inventory/setup/itemStore'
import { useItemCategoryStore } from '@/stores/inventory/setup/itemCategoryStore'
import { useItemGroupStore } from '@/stores/inventory/setup/itemGroupStore'
import { showApiError } from '@/utils/errorHandler'

const store = useItemStore()
const categoryStore = useItemCategoryStore()
const groupStore = useItemGroupStore()
const title = 'Item'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
const codeLoading = ref(false)
let codeRequestId = 0
const rules = {
  company_id: [{ required: true, message: 'Company is required', trigger: 'change' }],
  code: [{ required: true, message: 'Code is required', trigger: 'blur' }],
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  category_id: [{ required: true, message: 'Category is required', trigger: 'change' }],
  group_id: [{ required: true, message: 'Group is required', trigger: 'change' }],
  unit_id: [{ required: true, message: 'Unit is required', trigger: 'change' }],
}
let liveSearchTimer = null
let suppressNextFilterFetch = false

const activeTab = ref('general')
const subFormRef = ref(null)

/** fallback lists (store না থাকলে এগুলো চলবে) */
const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const grades = ['A', 'B', 'C']
const origins = []

const form = reactive({
  id: null,
  code: '',
  name: '',
  company_id: null,
  category_id: null,
  category_name: '',
  group_id: null,
  group_name: '',
  unit_id: null,

  specification: '',
  color: '',
  type_style: null, // can be id/string
  brand_id: null,
  model: null,

  size: null,
  grade: null,
  origin: null,
  barcode: '',

  active: true,          // UI checkbox -> status
  is_service_item: false // UI checkbox
})

const subModal = reactive({
  isOpen: false,
  type: '',
  title: '',
  nameLabel: 'Name',
  saving: false,
  form: {
    name: '',
    prefix: '',
    postFix: '',
    category_id: null,
    active: true,
  },
  rules: {
    name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  },
})

function activeToStatus(active) {
  return active ? '1' : '0'
}
function statusToActive(status) {
  return isActiveStatus(status)
}

function isActiveStatus(status) {
  return String(status ?? '1') === '1' || status === true || String(status).toLowerCase() === 'true'
}

function isServiceItem(value) {
  return value === true || String(value).toLowerCase() === 'true' || String(value) === '1'
}

const itemFields = [
  { key: 'code', label: 'Code' },
  { key: 'name', label: 'Name' },
  { key: 'category_name', label: 'Category' },
  { key: 'group_name', label: 'Group' },
  { key: 'unit_name', label: 'Unit' },
  { key: 'company_name', label: 'Company' },
  { key: 'barcode', label: 'Barcode' },
  { key: 'status', label: 'Active' },
  { key: 'is_service_item', label: 'Service?' },
]

const mergeSelectedLookupOption = (items = [], id, name) => {
  if (!id || items.some((item) => String(item.id) === String(id))) return items

  return [
    {
      id,
      name: name || `Selected #${id}`,
    },
    ...items,
  ]
}

const categoryOptions = computed(() => mergeSelectedLookupOption(store.categories ?? [], form.category_id, form.category_name))
const groupOptions = computed(() => mergeSelectedLookupOption(store.groups ?? [], form.group_id, form.group_name))

const groupFilterOptions = computed(() => {
  const categoryId = store.filters.CategoryId
  const groups = store.groups ?? []

  if (!categoryId) return groups

  const filteredGroups = groups.filter((group) => {
    const groupCategoryId = getFilterId(group, [
      'category_id',
      'categoryId',
      'CategoryId',
      'itemCategoryId',
      'ItemCategoryId',
      'invItemCategoryId',
      'InvItemCategoryId',
    ])

    return groupCategoryId && String(groupCategoryId) === String(categoryId)
  })

  return filteredGroups.length ? filteredGroups : groups
})

const filteredItems = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const categoryId = store.filters.CategoryId
  const groupId = store.filters.GroupId
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()
  let rows = [...(store.items || [])]

  if (search) {
    rows = rows.filter((row) => [
      row?.code,
      row?.name,
      row?.category_name,
      row?.group_name,
      row?.unit_name,
      row?.barcode,
      isActiveStatus(row?.status) ? 'active' : 'inactive',
      isServiceItem(row?.is_service_item) ? 'service' : 'stock',
    ].some((value) => String(value ?? '').toLowerCase().includes(search)))
  }

  if (categoryId) {
    rows = rows.filter((row) => String(getFilterId(row, ['category_id', 'categoryId', 'CategoryId', 'invItemCategoryId', 'InvItemCategoryId']) ?? '') === String(categoryId))
  }

  if (groupId) {
    rows = rows.filter((row) => String(getFilterId(row, ['group_id', 'groupId', 'GroupId', 'invItemGroupId', 'InvItemGroupId']) ?? '') === String(groupId))
  }

  if (sortColumn && sortDirection) {
    rows.sort((a, b) => {
      const result = String(getSortableValue(a, sortColumn) ?? '').localeCompare(
        String(getSortableValue(b, sortColumn) ?? ''),
        undefined,
        { numeric: true, sensitivity: 'base' },
      )

      return sortDirection === 'desc' ? -result : result
    })
  }

  return rows
})

function getSortableValue(row, key) {
  if (key === 'status') return isActiveStatus(row?.status) ? 'active' : 'inactive'
  if (key === 'is_service_item') return isServiceItem(row?.is_service_item) ? 'service' : 'stock'
  return row?.[key]
}

function getFilterId(source = {}, keys = []) {
  for (const key of keys) {
    const value = source?.[key]
    if (value !== undefined && value !== null && value !== '') return value
  }

  return null
}

async function generateNextCodeForCategory(categoryId) {
  const requestId = ++codeRequestId

  if (!categoryId) {
    form.code = ''
    return ''
  }

  form.code = ''
  codeLoading.value = true

  try {
    const nextCode = await store.fetchNextCode(categoryId)
    if (requestId !== codeRequestId) return ''

    if (nextCode) {
      form.code = nextCode
      return nextCode
    }

    ElMessage.warning('Selected category has no code prefix configured.')
    return ''
  } catch (error) {
    if (requestId === codeRequestId) {
      ElMessage.error('Failed to generate item code.')
    }
    return ''
  } finally {
    if (requestId === codeRequestId) {
      codeLoading.value = false
    }
  }
}

function resetForm() {
  store.clearErrors()
  form.id = null
  form.code = ''
  form.name = ''
  form.company_id = null
  form.category_id = null
  form.category_name = ''
  form.group_id = null
  form.group_name = ''
  form.unit_id = null

  form.specification = ''
  form.color = ''
  form.type_style = null
  form.brand_id = null
  form.model = null

  form.size = null
  form.grade = null
  form.origin = null
  form.barcode = ''

  form.active = true
  form.is_service_item = false

  activeTab.value = 'general'
  formRef.value?.clearValidate?.()
}

function handleDialogClose() {
  resetForm()
  isEdit.value = false
}

function openSubModal(type) {
  const config = {
    category: { title: 'Category', nameLabel: 'Category Name' },
    group: { title: 'Group', nameLabel: 'Group Name' },
  }[type]

  if (!config) return

  subModal.type = type
  subModal.title = config.title
  subModal.nameLabel = config.nameLabel
  subModal.form.name = ''
  subModal.form.prefix = ''
  subModal.form.postFix = ''
  subModal.form.category_id = form.category_id
  subModal.form.active = true
  subModal.isOpen = true
  subFormRef.value?.clearValidate?.()
}

function closeSubModal() {
  subModal.isOpen = false
  subFormRef.value?.clearValidate?.()
}

function getCreatedId(res, collection = []) {
  return res?.id ?? res?.Id ?? res?.data?.id ?? res?.data?.Id ?? collection?.[0]?.id ?? null
}

function toNullableNumber(value) {
  if (value === '' || value === null || value === undefined) return null

  const numberValue = Number(value)
  return Number.isFinite(numberValue) && numberValue > 0 ? numberValue : null
}

function firstValue(source = {}, keys = []) {
  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null && source[key] !== '') {
      return source[key]
    }
  }
  return null
}

function getDetailId(detail = {}, keys = []) {
  return toNullableNumber(firstValue(detail, keys))
}

async function refreshCategoryGroupLists() {
  await Promise.all([
    categoryStore.fetchCategories?.(),
    groupStore.fetchItemGroups?.(),
    store.fetchCategories?.(),
    store.fetchGroups?.(),
  ])
}

async function saveSubEntity() {
  if (!subFormRef.value) return
  const valid = await subFormRef.value.validate().catch(() => false)
  if (!valid) return

  subModal.saving = true
  try {
    let res = null

    if (subModal.type === 'category') {
      res = await categoryStore.addCategory({
        name: subModal.form.name,
        prefix: subModal.form.prefix,
        postFix: subModal.form.postFix,
        isActive: subModal.form.active,
      })
      await refreshCategoryGroupLists()
      form.category_id = getCreatedId(res, categoryStore.categories)
    } else if (subModal.type === 'group') {
      res = await groupStore.addItemGroup({
        groupName: subModal.form.name,
        categoryId: subModal.form.category_id || form.category_id || null,
        isActive: subModal.form.active,
      })
      await refreshCategoryGroupLists()
      form.group_id = getCreatedId(res, groupStore.items_groups)
    }

    ElMessage.success(`${subModal.title} added successfully!`)
    closeSubModal()
  } catch (error) {
    showApiError(error, `Failed to add ${subModal.title}`)
  } finally {
    subModal.saving = false
  }
}

async function openModal(item = null) {
  resetForm()

  if (item) {
    isEdit.value = true
    let detail = item

    try {
      detail = await store.fetchItem(item.id)
    } catch (error) {
      showApiError(error, 'Failed to load item')
      return
    }

    form.id = detail.id ?? detail.Id
    form.code = detail.code ?? detail.Code ?? ''
    form.name = detail.name ?? detail.Name ?? ''
    form.company_id = getDetailId(detail, ['company_id', 'companyId', 'CompanyId', 'cmnCompanyId', 'CmnCompanyId'])
    form.category_id = getDetailId(detail, ['category_id', 'categoryId', 'CategoryId', 'invItemCategoryId', 'InvItemCategoryId'])
    form.category_name = firstValue(detail, ['category_name', 'categoryName', 'CategoryName', 'itemCategoryName', 'ItemCategoryName']) ?? ''
    form.group_id = getDetailId(detail, ['group_id', 'groupId', 'GroupId', 'invItemGroupId', 'InvItemGroupId'])
    form.group_name = firstValue(detail, ['group_name', 'groupName', 'GroupName', 'itemGroupName', 'ItemGroupName']) ?? ''
    form.unit_id = getDetailId(detail, ['unit_id', 'unitId', 'UnitId', 'invUnitId', 'InvUnitId'])

    form.specification = detail.specification ?? ''
    form.color = detail.color ?? detail.color_id ?? ''
    form.type_style = detail.type_style ?? detail.style_id ?? null
    form.brand_id = getDetailId(detail, [
      'brand_id',
      'brandId',
      'BrandId',
      'itemBrandId',
      'ItemBrandId',
      'invItemBrandId',
      'InvItemBrandId',
    ]) ?? toNullableNumber(detail.brand?.id ?? detail.brand?.Id)
    form.model = detail.model ?? detail.model_id ?? null

    form.size = detail.size ?? detail.size_id ?? null
    form.grade = detail.grade ?? detail.grade_id ?? null
    form.origin = null
    form.barcode = detail.barcode ?? ''

    form.active = statusToActive(detail.status)
    form.is_service_item = isServiceItem(detail.is_service_item)
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchItems(page)
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  onPageChange(1)
}

async function resetFilters() {
  suppressNextFilterFetch = true
  store.resetFilters()
  await store.fetchItems(1)
}

async function saveItem() {
  if (!formRef.value) return

  if (!isEdit.value && form.category_id && !form.code) {
    await generateNextCodeForCategory(form.category_id)
  }

  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      ...form,
      origin: null,
      status: activeToStatus(form.active), // backend expects 1/0
    }

    // UI-only field active remove optional:
    // delete payload.active

    if (isEdit.value) {
      await store.updateItem(payload)
      ElMessage.success('Item updated successfully!')
    } else {
      await store.addItem(payload)
      ElMessage.success('Item added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchItems(store.pagination?.current_page ?? 1)
  } catch (e) {
    showApiError(e, 'Failed to save Item')
  } finally {
    saving.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this item?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteItem(id)
    ElMessage.success('Item deleted successfully!')
    store.fetchItems(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      showApiError(error, 'Delete failed')
    }
  }
}

onMounted(async () => {
  await store.fetchItems(1)

  // dropdown lists (if your store has these)
  await store.fetchCategories?.()
  await store.fetchGroups?.()
  await store.fetchUnits?.()
  await store.fetchBrands?.()
  await store.fetchTypeStyles?.()
  await store.fetchSizes?.()
  await store.fetchGrades?.()
  await store.fetchModels?.()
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
      store.fetchItems(1)
    }, 350)
  },
  { deep: true },
)

watch(
  () => store.filters.CategoryId,
  () => {
    if (!store.filters.GroupId) return

    const selectedGroupAvailable = groupFilterOptions.value.some((group) => String(group.id) === String(store.filters.GroupId))
    if (!selectedGroupAvailable) {
      store.filters.GroupId = ''
    }
  },
)

watch(
  () => form.category_id,
  async (categoryId) => {
    if (isEdit.value || !isModalOpen.value) return
    await generateNextCodeForCategory(categoryId)
  },
)
</script>

<style scoped>
.item-table-shell {
  width: 100%;
  max-height: calc(100vh - 11em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.item-list-table {
  width: 100%;
  min-width: 1100px;
  font-size: 12px;
  line-height: 1.4;
}

.item-list-table .th,
.item-list-table .td,
.item-list-table .item-table-chip,
.item-list-table :deep(.el-button),
.item-list-table :deep(.el-icon) {
  font-size: 12px;
  line-height: 1.4;
}

.item-filter-form :deep(.el-form-item) {
  margin-right: 8px;
}

.item-filter-form :deep(.el-form-item__label) {
  padding-right: 6px;
  font-size: 12px;
  font-weight: 600;
}

.th {
  border: 1px solid #e2e8f0;
  padding: 5px 8px;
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
  padding: 4px 8px;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
  font-weight: 400;
  vertical-align: middle;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  line-height: 1.45;
}

.item-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.item-table-row:hover .td {
  background-color: #eff6ff;
}

.item-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.item-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.item-form :deep(.el-form-item__label) {
  font-weight: 600;
  color: #2b3a55;
}

.item-tabs :deep(.el-tabs__header) {
  margin-bottom: 12px;
}

.item-pagination {
  padding-right: 4px;
}

.item-pagination :deep(.el-pagination) {
  flex-wrap: wrap;
  gap: 6px 0;
}

@media (max-width: 767px) {
  .item-pagination {
    justify-content: center;
    margin-bottom: 24px;
    padding-bottom: 32px;
    overflow-x: auto;
  }
}
</style>
