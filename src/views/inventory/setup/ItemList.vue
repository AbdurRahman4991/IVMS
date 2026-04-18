<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Item Lists</h2>

      <div class="flex gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="border-none hover:opacity-90" style="background-color: var(--list-btn-bg) !important; color: var(--list-btn-color) !important;" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button 
            v-can:add="'itemToolStripMenuItem'" 
            class="border-none hover:opacity-90 font-bold" 
            style="background-color: var(--add-btn-bg) !important; color: var(--add-btn-color) !important;"
            @click="$router.push('/item-create')"
          >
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
            <th v-for="f in itemFields" :key="f.key" class="th">
              {{ f.label }}
            </th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in (store.items ?? [])" :key="row.id ?? index">
            <td class="td text-center font-semibold">
              {{ index + 1 }}
            </td>

            <td v-for="f in itemFields" :key="f.key" class="td font-mono">
              <!-- Active -->
              <template v-if="f.key === 'status'">
                <span
                  :class="String(row?.status) === '1'
                    ? 'text-green-600 font-bold'
                    : 'text-red-600 font-bold'"
                >
                  {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <!-- Service -->
              <template v-else-if="f.key === 'is_service_item'">
                <span :class="row?.is_service_item ? 'text-green-600 font-bold' : 'text-gray-600'">
                  {{ row?.is_service_item ? 'Yes' : 'No' }}
                </span>
              </template>

              <!-- Other -->
              <template v-else>
                {{ row?.[f.key] ?? '' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <el-tooltip content="Edit Item" placement="top">
                  <el-button 
                    v-can:edit="'itemToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Item" placement="top">
                  <el-button 
                    v-can:delete="'itemToolStripMenuItem'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>

          <tr v-if="!store.items || store.items.length === 0">
            <td :colspan="itemFields.length + 2" class="td text-center text-gray-500 py-6">
              No items found.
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
                    <el-input v-model="form.code" placeholder="GI-229" />
                  </el-form-item>

                  <el-form-item label="Name" prop="name">
                    <el-input v-model="form.name" placeholder="Ball Pen (Blue)" />
                  </el-form-item>
                  <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1">{{ store.errors.name[0] }} </p>

                  <el-form-item label="Category" prop="category_id">
                    <el-select v-model="form.category_id" class="w-full" placeholder="Select category" filterable>
                      <el-option
                        v-for="c in (store.categories ?? [])"
                        :key="c.id"
                        :label="c.name"
                        :value="c.id"
                      />
                    </el-select>
                  </el-form-item>

                  <el-form-item label="Group" prop="group_id">
                    <el-select v-model="form.group_id" class="w-full" placeholder="Select group" filterable>
                      <el-option
                        v-for="g in (store.groups ?? [])"
                        :key="g.id"
                        :label="g.name"
                        :value="g.id"
                      />
                    </el-select>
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
            :loading="saving"
          >
            Update
          </el-button>
          <el-button 
            v-else
            v-can:add="'itemToolStripMenuItem'"
            class="border-none hover:opacity-90 font-bold px-8" 
            style="background-color: var(--primary-btn-bg) !important; color: var(--primary-btn-color) !important;" 
            @click="saveItem" 
            :loading="saving"
          >
            Save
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
import { useItemStore } from '@/stores/inventory/setup/itemStore'
import { issueReturnRules } from '@/validation/Rules'

const store = useItemStore()
const title = 'Item'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
const rules = issueReturnRules

const activeTab = ref('general')

/** fallback lists (store না থাকলে এগুলো চলবে) */
const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const grades = ['A', 'B', 'C']
const origins = ['Bangladesh', 'China', 'India', 'Japan']

const form = reactive({
  id: null,
  code: '',
  name: '',
  category_id: null,
  group_id: null,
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

function activeToStatus(active) {
  return active ? '1' : '0'
}
function statusToActive(status) {
  return String(status ?? '1') === '1'
}

// const rules = {
//   code: [{ required: true, message: 'Code is required', trigger: 'blur' }],
//   name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
//   category_id: [{ required: true, message: 'Category is required', trigger: 'change' }],
//   group_id: [{ required: true, message: 'Group is required', trigger: 'change' }],
//   unit_id: [{ required: true, message: 'Unit is required', trigger: 'change' }],
// }

const itemFields = [
  { key: 'code', label: 'Code' },
  { key: 'name', label: 'Name' },
  { key: 'category_name', label: 'Category' },
  { key: 'group_name', label: 'Group' },
  { key: 'unit_name', label: 'Unit' },
  { key: 'barcode', label: 'Barcode' },
  { key: 'status', label: 'Active' },
  { key: 'is_service_item', label: 'Service?' },
]

function resetForm() {
  form.id = null
  form.code = ''
  form.name = ''
  form.category_id = null
  form.group_id = null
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

function openModal(item = null) {
  resetForm()

  if (item) {
    isEdit.value = true
    form.id = item.id ?? null
    form.code = item.code ?? ''
    form.name = item.name ?? ''
    form.category_id = item.category_id ?? null
    form.group_id = item.group_id ?? null
    form.unit_id = item.unit_id ?? null

    form.specification = item.specification ?? ''
    form.color = item.color ?? ''
    form.type_style = item.type_style ?? null
    form.brand_id = item.brand_id ?? null
    form.model = item.model ?? null

    form.size = item.size ?? null
    form.grade = item.grade ?? null
    form.origin = item.origin ?? null
    form.barcode = item.barcode ?? ''

    form.active = statusToActive(item.status)
    form.is_service_item = Boolean(item.is_service_item ?? false)
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchItems(page)
}

async function saveItem() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      ...form,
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
    ElMessage.error(e?.message || 'Something went wrong!')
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
      ElMessage.error(error.message || 'Delete failed')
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
  await store.fetchOrigins?.()
  await store.fetchModels?.()
})
</script>

<style scoped>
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
</style>
