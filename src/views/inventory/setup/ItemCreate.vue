<template>
  <div class="mob !pt-2">
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Add New Item</h2>

      <div class="inventory-setup-header-actions flex flex-wrap items-center gap-2">
      <el-tooltip content="Go Back" placement="top">
        <el-button 
          class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold px-3" 
          size="small"
          @click="$router.back()"
        >
          Back
        </el-button>
      </el-tooltip>
      </div>
    </div>

    <div class="item-create-shell bg-white border border-gray-200 rounded shadow-sm">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px" label-position="top" size="small" class="item-form p-3">
        
        <!-- General Section -->
        <div class="form-card mb-3">
          <h3 class="section-title">General Information</h3>
          <el-row :gutter="16">
            <el-col :xs="24" :md="8">
              <el-form-item label="Item Code" prop="code">
                <el-input
                  v-model="form.code"
                  :placeholder="codeLoading ? 'Generating...' : 'Auto Generated'"
                  readonly
                  class="font-mono"
                />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :md="8">
              <el-form-item label="Item Name" prop="name">
                <el-input v-model="form.name" placeholder="e.g. Ball Pen (Blue)" />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :md="8">
              <el-form-item label="Barcode" prop="barcode">
                <el-input v-model="form.barcode" placeholder="Scan or enter barcode" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- Categorization Section -->
        <div class="form-card mb-3">
          <h3 class="section-title">Categorization</h3>
          <el-row :gutter="16">
            <el-col :xs="24" :md="8">
              <el-form-item label="Category" prop="category_id">
                <div class="flex gap-2 w-full">
                  <PaginatedSelect ref="categorySelectRef" v-model="form.category_id" endpoint="item-categories" placeholder="Select category" sort-column="id" sort-direction="desc" class="flex-1" />
                  <el-tooltip content="Add New Category" placement="top">
                    <el-button 
                      v-can:add="'itemCategoryToolStripMenuItem'"
                      class="lookup-add-btn" 
                      @click="openSubModal('category')"
                    >+</el-button>
                  </el-tooltip>
                </div>
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="8">
              <el-form-item label="Group" prop="group_id">
                <div class="flex gap-2 w-full">
                  <PaginatedSelect ref="groupSelectRef" v-model="form.group_id" endpoint="inv-item-groups" placeholder="Select group" sort-column="id" sort-direction="desc" class="flex-1" />
                  <el-tooltip content="Add New Group" placement="top">
                    <el-button 
                      v-can:add="'itemGroupToolStripMenuItem'"
                      class="lookup-add-btn" 
                      @click="openSubModal('group')"
                    >+</el-button>
                  </el-tooltip>
                </div>
              </el-form-item>
            </el-col>

            <el-col :xs="24" :md="8">
              <el-form-item label="Unit of Measurement" prop="unit_id">
                <div class="flex gap-2 w-full">
                  <PaginatedSelect ref="unitSelectRef" v-model="form.unit_id" endpoint="inv-units" placeholder="Select unit" sort-column="id" sort-direction="desc" class="flex-1" />
                  <!-- <el-tooltip content="Add New Unit" placement="top">
                    <el-button 
                      v-can:add="'unitOfMeasurementToolStripMenuItem'"
                      class="lookup-add-btn" 
                      @click="openSubModal('unit')"
                    >+</el-button>
                  </el-tooltip> -->
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- Attributes & Details Section -->
        <div class="form-card mb-3">
          <h3 class="section-title">Attributes & Details</h3>
          
          <el-row :gutter="16">
            <el-col :xs="24" :md="8">
              <el-form-item label="Specification" prop="specification">
                <el-input v-model="form.specification" placeholder="Technical specifications" />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :md="8">
              <el-form-item label="Color" prop="color_id">
                <div class="flex gap-2 w-full">
                  <PaginatedSelect ref="colorSelectRef" v-model="form.color_id" endpoint="inv-item-colors" placeholder="Select color" sort-column="id" sort-direction="desc" class="flex-1" />
                  <!-- <el-tooltip content="Add New Color" placement="top">
                    <el-button 
                      v-can:add="'colorToolStripMenuItem'"
                      class="lookup-add-btn" 
                      @click="openSubModal('colorToolStripMenuItem')"
                    >+</el-button>
                  </el-tooltip> -->
                </div>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :md="8">
              <el-form-item label="Type/Style" prop="style_id">
                <div class="flex gap-2 w-full">
                  <PaginatedSelect ref="styleSelectRef" v-model="form.style_id" endpoint="inv-item-styles" placeholder="Select style" sort-column="id" sort-direction="desc" class="flex-1" />
                  <el-tooltip content="Add New Style" placement="top">
                    <el-button 
                      v-can:add="'DetailToolStripMenuItem'"
                      class="lookup-add-btn" 
                      @click="openSubModal('styleDetailToolStripMenuItem')"
                    >+</el-button>
                  </el-tooltip>
                </div>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="16">
            <el-col :xs="24" :md="8">
              <el-form-item label="Brand" prop="brand_id">
                <div class="flex gap-2 w-full">
                  <PaginatedSelect ref="brandSelectRef" v-model="form.brand_id" endpoint="inv-item-brands" placeholder="Select brand" sort-column="id" sort-direction="desc" class="flex-1" />
                  <!-- <el-tooltip content="Add New Brand" placement="top">
                    <el-button 
                      v-can:add="'brandToolStripMenuItem'"
                      class="lookup-add-btn" 
                      @click="openSubModal('brandToolStripMenuItem')"
                    >+</el-button>
                  </el-tooltip> -->
                </div>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :md="8">
              <el-form-item label="Model" prop="model_id">
                <div class="flex gap-2 w-full">
                  <PaginatedSelect ref="modelSelectRef" v-model="form.model_id" endpoint="inv-item-models" placeholder="Select model" sort-column="id" sort-direction="desc" class="flex-1" />
                  <el-tooltip content="Add New Model" placement="top">
                    <el-button 
                      v-can:add="'modelToolStripMenuItem'"
                      class="lookup-add-btn" 
                      @click="openSubModal('modelToolStripMenuItem')"
                    >+</el-button>
                  </el-tooltip>
                </div>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :md="8">
              <el-form-item label="Size" prop="size_id">
                <div class="flex gap-2 w-full">
                  <PaginatedSelect ref="sizeSelectRef" v-model="form.size_id" endpoint="inv-item-sizes" placeholder="Select size" sort-column="id" sort-direction="desc" class="flex-1" />
                  <el-tooltip content="Add New Size" placement="top">
                    <el-button 
                      v-can:add="'sizeToolStripMenuItem'"
                      class="lookup-add-btn" 
                      @click="openSubModal('sizeToolStripMenuItem')"
                    >+</el-button>
                  </el-tooltip>
                </div>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="16">
            <el-col :xs="24" :md="8">
              <el-form-item label="Grade" prop="grade_id">
                <div class="flex gap-2 w-full">
                  <PaginatedSelect ref="gradeSelectRef" v-model="form.grade_id" endpoint="inv-item-grades" placeholder="Select grade" sort-column="id" sort-direction="desc" class="flex-1" />
                  <!-- <el-tooltip content="Add New Grade" placement="top">
                    <el-button 
                      v-can:add="'gradeToolStripMenuItem'"
                      class="lookup-add-btn" 
                      @click="openSubModal('gradeToolStripMenuItem')"
                    >+</el-button>
                  </el-tooltip> -->
                </div>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :md="8">
              <el-form-item label="Origin" prop="origin_id">
                <div class="flex gap-2 w-full">
                  <PaginatedSelect ref="originSelectRef" v-model="form.origin_id" endpoint="invitemorigins" placeholder="Select origin" sort-column="id" sort-direction="desc" class="flex-1" />
                  <el-tooltip content="Add New Origin" placement="top">
                    <el-button 
                      v-can:add="'originToolStripMenuItem'"
                      class="lookup-add-btn" 
                      @click="openSubModal('originToolStripMenuItem')"
                    >+</el-button>
                  </el-tooltip>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- Status & Settings Section -->
        <div class="form-card mb-3">
          <h3 class="section-title">Status & Settings</h3>
          <div class="flex flex-col md:flex-row gap-4">
            <el-form-item label="Active Status" prop="active" class="!mb-0">
              <el-switch 
                v-model="form.active" 
                inline-prompt
                active-text="Active"
                inactive-text="Inactive"
                style="--el-switch-on-color: #10b981; --el-switch-off-color: #ef4444"
              />
            </el-form-item>

            <el-form-item label="Service Item" prop="is_service_item" class="!mb-0">
              <el-switch 
                v-model="form.is_service_item" 
                inline-prompt
                active-text="Yes"
                inactive-text="No"
                style="--el-switch-on-color: #3b82f6; --el-switch-off-color: #94a3b8"
              />
            </el-form-item>
          </div>
        </div>

        <!-- Footer Actions -->
        <div class="sticky bottom-0 bg-white border-t border-gray-200 p-3 -mx-3 -mb-3 mt-3 flex justify-end gap-2 z-50 shadow-sm">
          <el-button 
            class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6 shadow-sm" 
            @click="$router.back()"
          >
            Cancel
          </el-button>
          <el-button 
            v-can:add="'itemToolStripMenuItem'"
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" 
            @click="saveItem" 
            :loading="saving || itemStore.submitting"
          >
            Save Item
          </el-button>
        </div>
      </el-form>
    </div>

    <!-- Generic Sub-Entity Modal -->
    <el-dialog
      v-model="subModal.isOpen"
      :title="'Add New ' + subModal.title"
      width="700px"
      class="sub-entity-dialog"
      @close="closeSubModal"
    >
      <el-form :model="subModal.form" :rules="subModal.rules" ref="subFormRef" label-width="120px" class="sub-entity-form">
        <div class="form-card">
          <el-form-item label="Code" prop="code">
            <el-input v-model="subModal.form.code" placeholder="Enter code" />
          </el-form-item>
          <el-form-item :label="subModal.nameLabel" prop="name">
            <el-input v-model="subModal.form.name" :placeholder="'Enter ' + subModal.nameLabel.toLowerCase()" />
          </el-form-item>
          <template v-if="subModal.showShortName">
            <el-form-item label="Short Name" prop="short_name">
              <el-input v-model="subModal.form.short_name" placeholder="Enter short name" />
            </el-form-item>
          </template>
          <template v-if="subModal.showColorCode">
            <el-form-item label="Color Code" prop="color_code">
              <el-input v-model="subModal.form.color_code" placeholder="#FF0000 or red" />
            </el-form-item>
          </template>
          <template v-if="subModal.showConversionValue">
            <el-form-item label="Conversion Value" prop="conversion_value">
              <el-input v-model="subModal.form.conversion_value" placeholder="1.00" />
            </el-form-item>
          </template>
          <template v-if="subModal.showCategory">
            <el-form-item label="Category" prop="category_id">
              <el-select v-model="subModal.form.category_id" placeholder="Select category" filterable class="w-full">
                <el-option
                  v-for="c in categoryOptions"
                  :key="getOptionId(c)"
                  :label="getOptionName(c)"
                  :value="getOptionId(c)"
                />
              </el-select>
            </el-form-item>
          </template>
          <template v-if="subModal.showCountry">
            <el-form-item label="Country" prop="country">
              <el-select v-model="subModal.form.country" placeholder="Select country" filterable clearable class="w-full">
                <el-option label="Bangladesh" value="Bangladesh" />
                <el-option label="India" value="India" />
                <el-option label="China" value="China" />
                <el-option label="Japan" value="Japan" />
                <el-option label="Pakistan" value="Pakistan" />
                <el-option label="USA" value="USA" />
                <el-option label="UK" value="UK" />
              </el-select>
            </el-form-item>
          </template>
          <el-form-item label="Remarks" prop="remarks">
            <el-input
              v-model="subModal.form.remarks"
              type="textarea"
              :rows="2"
              resize="none"
              placeholder="Enter remarks"
            />
          </el-form-item>
          <el-form-item label="Status">
            <span class="mr-2 text-sm text-gray-600">Active ?</span>
            <el-switch 
              v-model="subModal.form.active" 
              inline-prompt
              active-text="Yes"
              inactive-text="No"
              style="--el-switch-on-color: var(--primary-btn-bg); --el-switch-off-color: var(--danger-btn-bg)"
            />
          </el-form-item>
        </div>
      </el-form>
      <template #footer>
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button class="border-none hover:opacity-90 font-bold px-6" style="background-color: var(--cancel-btn-bg) !important; color: var(--cancel-btn-color) !important;" @click="closeSubModal">Cancel</el-button>
        </el-tooltip>
        <el-tooltip content="Save Entity" placement="top">
          <el-button class="border-none hover:opacity-90 font-bold px-8" style="background-color: var(--add-btn-bg) !important; color: var(--add-btn-color) !important;" @click="saveSubEntity" :loading="subModal.saving">Save</el-button>
        </el-tooltip>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import PaginatedSelect from '@/components/PaginatedSelect.vue'

const companySelectRef = ref(null)
const categorySelectRef = ref(null)
const groupSelectRef = ref(null)
const unitSelectRef = ref(null)
const colorSelectRef = ref(null)
const styleSelectRef = ref(null)
const brandSelectRef = ref(null)
const modelSelectRef = ref(null)
const sizeSelectRef = ref(null)
const gradeSelectRef = ref(null)
const originSelectRef = ref(null)
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { useItemStore } from '@/stores/inventory/setup/itemStore'
import { useItemCategoryStore } from '@/stores/inventory/setup/itemCategoryStore'
import { useItemGroupStore } from '@/stores/inventory/setup/itemGroupStore'
import { useItemUnitStore } from '@/stores/inventory/setup/itemUnitStore'
import { useColorStore } from '@/stores/inventory/setup/colorStore'
import { useStyleStore } from '@/stores/inventory/setup/styleStore'
import { useBrandStore } from '@/stores/inventory/setup/brandStore'
import { useModelStore } from '@/stores/inventory/setup/modelStore'
import { useSizeStore } from '@/stores/inventory/setup/SizeStore'
import { useGradeStore } from '@/stores/inventory/setup/gradeStore'
import { useOriginStore } from '@/stores/inventory/setup/originStore'
import { showApiError } from '@/utils/errorHandler'

const router = useRouter()
const itemStore = useItemStore()
const categoryStore = useItemCategoryStore()
const groupStore = useItemGroupStore()
const unitStore = useItemUnitStore()
const colorStore = useColorStore()
const styleStore = useStyleStore()
const brandStore = useBrandStore()
const modelStore = useModelStore()
const sizeStore = useSizeStore()
const gradeStore = useGradeStore()
const originStore = useOriginStore()

const saving = ref(false)
const formRef = ref(null)
const lastAutoBarcode = ref('')
const codeLoading = ref(false)
let codeRequestId = 0

const categoryOptions = computed(() => categoryStore.categories || [])
const groupOptions = computed(() => groupStore.groups?.length ? groupStore.groups : groupStore.items_groups || [])
const unitOptions = computed(() => unitStore.uoms?.length ? unitStore.uoms : unitStore.items_units || [])
const colorOptions = computed(() => colorStore.colors || [])
const styleOptions = computed(() => styleStore.styles || [])
const brandOptions = computed(() => brandStore.brands || [])
const modelOptions = computed(() => modelStore.models || [])
const sizeOptions = computed(() => sizeStore.sizes || [])
const gradeOptions = computed(() => gradeStore.grades || [])
const originOptions = computed(() => originStore.origins || [])

const getOptionId = (item = {}) => item.id ?? item.Id

const getOptionName = (item = {}) => (
  item.name ||
  item.Name ||
  item.color ||
  item.colorName ||
  item.ColorName ||
  item.grade ||
  item.gradeName ||
  item.GradeName ||
  item.model ||
  item.modelName ||
  item.ModelName ||
  item.origin ||
  item.originName ||
  item.OriginName ||
  item.short_name ||
  item.shortName ||
  item.ShortName ||
  item.code ||
  item.Code ||
  ''
)

const form = reactive({
  id: null,
  code: '',
  name: '',
  company_id: null,
  category_id: null,
  group_id: null,
  unit_id: null,
  specification: '',
  color_id: null,
  style_id: null,
  brand_id: null,
  model_id: null,
  size_id: null,
  grade_id: null,
  origin_id: null,
  barcode: '',
  active: true,
  is_service_item: false,
})

watch(() => form.category_id, async (newCategoryId) => {
  const requestId = ++codeRequestId

  if (!newCategoryId) {
    form.code = ''
    return
  }

  form.code = ''
  codeLoading.value = true

  try {
    const nextCode = await itemStore.fetchNextCode(newCategoryId)
    if (requestId !== codeRequestId) return

    if (nextCode) {
      form.code = nextCode
    } else {
      ElMessage.warning('Selected category has no code prefix configured.')
    }
  } catch (e) {
    if (requestId === codeRequestId) {
      ElMessage.error('Failed to generate item code.')
    }
  } finally {
    if (requestId === codeRequestId) {
      codeLoading.value = false
    }
  }
})

const subEntityConfigs = {
  category: {
    title: 'Category',
    nameLabel: 'Name',
    showShortName: true,
  },
  group: {
    title: 'Group',
    nameLabel: 'Name',
    showCategory: true,
  },
  unit: {
    title: 'Unit',
    nameLabel: 'Name',
    showShortName: true,
    showConversionValue: true,
  },
  colorToolStripMenuItem: {
    title: 'Color',
    nameLabel: 'Color Name',
    showColorCode: true,
  },
  styleDetailToolStripMenuItem: {
    title: 'Type/Style',
    nameLabel: 'Style Name',
  },
  brandToolStripMenuItem: {
    title: 'Brand',
    nameLabel: 'Brand Name',
  },
  modelToolStripMenuItem: {
    title: 'Model',
    nameLabel: 'Model Name',
  },
  sizeToolStripMenuItem: {
    title: 'Size',
    nameLabel: 'Size Name',
  },
  gradeToolStripMenuItem: {
    title: 'Grade',
    nameLabel: 'Grade Name',
  },
  originToolStripMenuItem: {
    title: 'Origin',
    nameLabel: 'Origin Name',
    showCountry: true,
  },
}

const rules = {
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  category_id: [{ required: true, message: 'Category is required', trigger: 'change' }],
  group_id: [{ required: true, message: 'Group is required', trigger: 'change' }],
  unit_id: [{ required: true, message: 'Unit is required', trigger: 'change' }],
}

// Sub-Modal Logic
const subFormRef = ref(null)
const subModal = reactive({
  isOpen: false,
  type: '',
  title: '',
  nameLabel: 'Name',
  showShortName: false,
  showColorCode: false,
  showConversionValue: false,
  showCategory: false,
  showCountry: false,
  saving: false,
  form: {
    code: '',
    name: '',
    short_name: '',
    color_code: '',
    conversion_value: '1.00',
    category_id: null,
    company_id: null,
    country: '',
    remarks: '',
    active: true,
  },
  rules: {
    code: [{ required: true, message: 'Code is required', trigger: 'blur' }],
    name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
    short_name: [{ required: true, message: 'Short Name is required', trigger: 'blur' }],
    company_id: [{ required: true, message: 'Company is required', trigger: 'change' }],
  },
})

function openSubModal(type) {
  const config = subEntityConfigs[type] || {
    title: type.charAt(0).toUpperCase() + type.slice(1),
    nameLabel: 'Name',
  }

  subModal.type = type
  subModal.title = config.title
  subModal.nameLabel = config.nameLabel
  subModal.showShortName = Boolean(config.showShortName)
  subModal.showColorCode = Boolean(config.showColorCode)
  subModal.showConversionValue = Boolean(config.showConversionValue)
  subModal.showCategory = Boolean(config.showCategory)
  subModal.showCountry = Boolean(config.showCountry)
  subModal.isOpen = true
  subModal.form.code = ''
  subModal.form.name = ''
  subModal.form.short_name = ''
  subModal.form.color_code = ''
  subModal.form.conversion_value = '1.00'
  subModal.form.category_id = form.category_id
  subModal.form.company_id = form.company_id
  subModal.form.country = ''
  subModal.form.remarks = ''
  subModal.form.active = true
}

function closeSubModal() {
  subModal.isOpen = false
  subFormRef.value?.clearValidate()
}

function getCreatedId(res, collection = []) {
  return res?.id ?? res?.Id ?? collection?.[0]?.id ?? collection?.[0]?.Id ?? null
}

async function syncCreatedLookup(selectRef, formField, res, collection = []) {
  const createdId = getCreatedId(res, collection)

  await selectRef.value?.refresh?.()
  selectRef.value?.addOption?.(res)

  if (createdId !== null && createdId !== undefined) {
    form[formField] = createdId
  }
}

function getSubEntityPayload() {
  const activeStatus = subModal.form.active ? '1' : '0'
  const basePayload = {
    code: subModal.form.code,
    custom_code: subModal.form.code,
    customCode: subModal.form.code,
    name: subModal.form.name,
    remarks: subModal.form.remarks,
    status: activeStatus,
  }

  if (subModal.type === 'category') {
    return {
      name: subModal.form.name,
      isActive: subModal.form.active,
      prefix: subModal.form.code,
      postFix: subModal.form.short_name,
    }
  }

  if (subModal.type === 'group') {
    return {
      groupName: subModal.form.name,
      categoryId: subModal.form.category_id || form.category_id || null,
      companyId: subModal.form.company_id || form.company_id || null,
      isActive: subModal.form.active,
    }
  }

  if (subModal.type === 'unit') {
    return {
      name: subModal.form.name,
      short_name: subModal.form.short_name,
      conversion_value: subModal.form.conversion_value,
      status: activeStatus,
    }
  }

  if (subModal.type === 'colorToolStripMenuItem') {
    return {
      ...basePayload,
      color: subModal.form.name,
      colorCode: subModal.form.color_code,
      color_code: subModal.form.color_code,
    }
  }

  if (subModal.type === 'styleDetailToolStripMenuItem') {
    return {
      ...basePayload,
      style: subModal.form.name,
    }
  }

  if (subModal.type === 'brandToolStripMenuItem') {
    return {
      ...basePayload,
      brand: subModal.form.name,
    }
  }

  if (subModal.type === 'modelToolStripMenuItem') {
    return {
      ...basePayload,
      model: subModal.form.name,
    }
  }

  if (subModal.type === 'sizeToolStripMenuItem') {
    return {
      ...basePayload,
      size: subModal.form.name,
    }
  }

  if (subModal.type === 'gradeToolStripMenuItem') {
    return {
      ...basePayload,
      grade: subModal.form.name,
    }
  }

  if (subModal.type === 'originToolStripMenuItem') {
    return {
      ...basePayload,
      origin: subModal.form.name,
      country: subModal.form.country,
    }
  }

  return basePayload
}

async function saveSubEntity() {
  if (!subFormRef.value) return
  const valid = await subFormRef.value.validate().catch(() => false)
  if (!valid) return

  subModal.saving = true
  try {
    const payload = getSubEntityPayload()

    let res
    if (subModal.type === 'category') {
      res = await categoryStore.addCategory(payload)
      await syncCreatedLookup(categorySelectRef, 'category_id', res, categoryStore.categories)
    } else if (subModal.type === 'group') {
      res = await groupStore.addItemGroup(payload)
      await syncCreatedLookup(groupSelectRef, 'group_id', res, groupStore.groups)
    } else if (subModal.type === 'unit') {
      res = await unitStore.addItemUom(payload)
      await syncCreatedLookup(unitSelectRef, 'unit_id', res, unitStore.uoms)
    } else if (subModal.type === 'colorToolStripMenuItem') {
      res = await colorStore.addColor(payload)
      await syncCreatedLookup(colorSelectRef, 'color_id', res, colorStore.colors)
    } else if (subModal.type === 'styleDetailToolStripMenuItem') {
      res = await styleStore.addStyle(payload)
      await syncCreatedLookup(styleSelectRef, 'style_id', res, styleStore.styles)
    } else if (subModal.type === 'brandToolStripMenuItem') {
      res = await brandStore.addBrand(payload)
      await syncCreatedLookup(brandSelectRef, 'brand_id', res, brandStore.brands)
    } else if (subModal.type === 'modelToolStripMenuItem') {
      res = await modelStore.addModel(payload)
      await syncCreatedLookup(modelSelectRef, 'model_id', res, modelStore.models)
    } else if (subModal.type === 'sizeToolStripMenuItem') {
      res = await sizeStore.addSize(payload)
      await syncCreatedLookup(sizeSelectRef, 'size_id', res, sizeStore.sizes)
    } else if (subModal.type === 'gradeToolStripMenuItem') {
      res = await gradeStore.addGrade(payload)
      await syncCreatedLookup(gradeSelectRef, 'grade_id', res, gradeStore.grades)
    } else if (subModal.type === 'originToolStripMenuItem') {
      res = await originStore.addOrigin(payload)
      await syncCreatedLookup(originSelectRef, 'origin_id', res, originStore.origins)
    }

    ElMessage.success(`${subModal.title} added successfully!`)
    closeSubModal()
  } catch (e) {
    showApiError(e, 'Failed to save sub-entity')
  } finally {
    subModal.saving = false
  }
}

function generateBarcode() {
  const source = String(form.name || 'ITEM')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 12) || 'ITEM'
  return `${source}-${Date.now().toString().slice(-8)}`
}

function ensureBarcode() {
  if (!form.barcode || form.barcode === lastAutoBarcode.value) {
    const barcode = generateBarcode()
    form.barcode = barcode
    lastAutoBarcode.value = barcode
  }
}

async function saveItem() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  ensureBarcode()

  saving.value = true
  try {
    itemStore.clearErrors()
    const payload = {
      ...form,
      status: form.active ? '1' : '0',
    }
    await itemStore.addItem(payload)
    ElMessage.success('Item created successfully!')
    router.push('/item-lists')
  } catch (e) {
    showApiError(e, 'Failed to save Item')
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  ensureBarcode()
  
  // Code will be generated dynamically when category_id changes (handled by watcher)

  // PaginatedSelect components will handle their own initial fetching lazily on mount!
})

watch(
  () => form.name,
  () => {
    if (!form.barcode || form.barcode === lastAutoBarcode.value) {
      ensureBarcode()
    }
  },
)
</script>

<style scoped>
.mob {
  padding-top: 6px !important;
}

.item-create-shell {
  width: 100%;
  max-height: calc(100vh - 7.5em);
  overflow: auto;
}

.item-dialog :deep(.el-dialog__body) {
  padding-top: 4px;
}

.item-form :deep(.el-input__wrapper),
.item-form :deep(.el-select .el-input__wrapper) {
  background-color: #ffffff;
  min-height: 32px;
  padding-left: 10px !important;
  padding-right: 10px !important;
}

.item-form :deep(.el-input__wrapper:hover),
.item-form :deep(.el-select .el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #409eff inset;
}

.item-form :deep(.el-input__inner) {
  padding-left: 2px;
  padding-right: 2px;
}

.item-form :deep(.el-textarea__inner) {
  padding: 7px 10px;
}

.item-form :deep(.el-form-item__content > .flex) {
  gap: 6px !important;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 8px;
  padding: 10px;
}

.section-title {
  color: #374151;
  font-size: 13px;
  font-weight: 800;
  margin-bottom: 8px;
  padding-bottom: 5px;
  border-bottom: 1px solid #d7e6ff;
}

.lookup-add-btn {
  background-color: var(--add-btn-bg) !important;
  color: var(--add-btn-color) !important;
  border: none !important;
  font-weight: 700;
  min-width: 32px;
  padding-left: 9px !important;
  padding-right: 9px !important;
}

.lookup-add-btn:hover {
  opacity: 0.9;
}

.item-form :deep(.el-form-item) {
  margin-bottom: 7px;
}

.item-form :deep(.el-form-item__label) {
  font-weight: 600;
  color: #2b3a55;
  font-size: 12px;
  line-height: 18px;
  padding-bottom: 3px;
}

.item-form :deep(.el-switch__label) {
  font-size: 12px;
}

@media (max-width: 768px) {
  .sub-entity-dialog :deep(.el-dialog) {
    width: 96vw !important;
    max-width: 96vw;
    margin: 2vh auto !important;
    max-height: 96vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .sub-entity-dialog :deep(.el-dialog__header) {
    padding: 14px 14px 8px;
  }

  .sub-entity-dialog :deep(.el-dialog__body) {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 8px 14px 12px;
  }

  .sub-entity-dialog :deep(.el-dialog__footer) {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    padding: 10px 14px 14px;
  }

  .sub-entity-dialog :deep(.el-dialog__footer .el-button) {
    margin-left: 0;
  }

  .sub-entity-dialog .form-card {
    padding: 12px;
  }

  .sub-entity-form :deep(.el-form-item) {
    display: block;
    margin-bottom: 14px;
  }

  .sub-entity-form :deep(.el-form-item__label) {
    width: 100% !important;
    justify-content: flex-start;
    text-align: left;
    line-height: 20px;
    margin-bottom: 5px;
  }

  .sub-entity-form :deep(.el-form-item__content) {
    margin-left: 0 !important;
    width: 100%;
  }

  .sub-entity-form :deep(.el-input),
  .sub-entity-form :deep(.el-select),
  .sub-entity-form :deep(.el-textarea) {
    width: 100%;
  }

  .sub-entity-form :deep(.el-form-item__content > .flex) {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .sub-entity-dialog :deep(.el-dialog) {
    width: 98vw !important;
    max-width: 98vw;
    margin: 1vh auto !important;
    max-height: 98vh;
  }

  .sub-entity-dialog :deep(.el-dialog__header) {
    padding: 12px 12px 6px;
  }

  .sub-entity-dialog :deep(.el-dialog__body) {
    padding: 8px 10px 10px;
  }

  .sub-entity-dialog :deep(.el-dialog__footer) {
    padding: 10px;
  }

  .sub-entity-dialog :deep(.el-dialog__footer .el-button) {
    flex: 1 1 120px;
    min-width: 0;
  }

  .sub-entity-dialog .form-card {
    padding: 10px;
    border-radius: 8px;
  }
}
</style>
