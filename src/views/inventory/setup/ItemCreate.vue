<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-2">
      <h2 class="text-xl font-semibold text-gray-700">Add New Item</h2>
      <el-tooltip content="Go Back" placement="top">
        <el-button class="border-none hover:opacity-90 font-bold" style="background-color: var(--list-btn-bg) !important; color: var(--list-btn-color) !important;" @click="$router.back()">Back</el-button>
      </el-tooltip>
    </div>

    <div class="form-container glass-panel pt-1 px-2 pb-2 rounded-xl shadow-2xl relative overflow-hidden">
      <!-- Decorative background glow -->
      <div class="absolute top-[-50px] right-[-50px] w-64 h-64 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div class="absolute bottom-[-50px] left-[-50px] w-64 h-64 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px" size="small" class="item-form relative z-10">
        
        <!-- General Section -->
        <div class="section-card mb-1 bg-white bg-opacity-60 backdrop-blur-md rounded-lg p-2 shadow-sm border border-gray-100">
          <div class="section-header">
            <h3 class="text-sm font-bold text-gray-800 mb-1 border-b pb-1 border-gray-200">General Information</h3>
          </div>
              <el-row :gutter="10">
                <el-col :xs="24" :md="8">
                  <el-form-item label="Company" prop="company_id">
                    <div class="flex gap-2">
                      <PaginatedSelect ref="companySelectRef" v-model="form.company_id" endpoint="cmn-companies" placeholder="Select company" />
                    </div>
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :md="8">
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
                </el-col>
                <el-col :xs="24" :md="8">
                  <el-form-item label="Barcode" prop="barcode">
                    <el-input v-model="form.barcode" placeholder="Barcode" />
                  </el-form-item>
                </el-col>
              </el-row>
        </div>

        <!-- Categorization Section -->
        <div class="section-card mb-1 bg-white bg-opacity-60 backdrop-blur-md rounded-lg p-2 shadow-sm border border-gray-100">
          <div class="section-header">
            <h3 class="text-sm font-bold text-gray-800 mb-1 border-b pb-1 border-gray-200">Categorization</h3>
          </div>
              <el-row :gutter="10">
                <el-col :xs="24" :md="8">
                  <el-form-item label="Category" prop="category_id">
                    <div class="flex gap-2">
                      <PaginatedSelect ref="categorySelectRef" v-model="form.category_id" endpoint="item-categories" placeholder="Select category" />
                      <el-tooltip content="Add New Category" placement="top">
                        <el-button 
                          v-can:add="'itemCategoryToolStripMenuItem'"
                          class="border-none hover:opacity-90" 
                          style="background-color: var(--add-btn-bg) !important; color: var(--add-btn-color) !important;" 
                          circle 
                          @click="openSubModal('category')"
                        >+</el-button>
                      </el-tooltip>
                    </div>
                  </el-form-item>
                </el-col>

                <el-col :xs="24" :md="8">
                  <el-form-item label="Group" prop="group_id">
                    <div class="flex gap-2">
                      <PaginatedSelect ref="groupSelectRef" v-model="form.group_id" endpoint="inv-item-groups" placeholder="Select group" />
                      <el-tooltip content="Add New Group" placement="top">
                        <el-button 
                          v-can:add="'itemGroupToolStripMenuItem'"
                          class="border-none hover:opacity-90" 
                          style="background-color: var(--add-btn-bg) !important; color: var(--add-btn-color) !important;" 
                          circle 
                          @click="openSubModal('group')"
                        >+</el-button>
                      </el-tooltip>
                    </div>
                  </el-form-item>
                </el-col>

                <el-col :xs="24" :md="8">
                  <el-form-item label="Unit" prop="unit_id">
                    <div class="flex gap-2">
                      <PaginatedSelect ref="unitSelectRef" v-model="form.unit_id" endpoint="inv-units" placeholder="Select unit" />
                      <el-tooltip content="Add New Unit" placement="top">
                        <el-button 
                          v-can:add="'unitOfMeasurementToolStripMenuItem'"
                          class="border-none hover:opacity-90" 
                          style="background-color: var(--add-btn-bg) !important; color: var(--add-btn-color) !important;" 
                          circle 
                          @click="openSubModal('unit')"
                        >+</el-button>
                      </el-tooltip>
                    </div>
                  </el-form-item>
                </el-col>
              </el-row>
        </div>

        <!-- Attributes & Details Section -->
        <div class="section-card mb-1 bg-white bg-opacity-60 backdrop-blur-md rounded-lg p-2 shadow-sm border border-gray-100">
          <div class="section-header">
            <h3 class="text-sm font-bold text-gray-800 mb-1 border-b pb-1 border-gray-200">Attributes & Details</h3>
          </div>
              <el-row :gutter="10">
                <el-col :xs="24" :md="8">
                  <el-form-item label="Specification" prop="specification">
                    <el-input v-model="form.specification" placeholder="Specification" />
                  </el-form-item>

                  <el-form-item label="Color" prop="color_id">
                    <div class="flex gap-2">
                      <PaginatedSelect ref="colorSelectRef" v-model="form.color_id" endpoint="inv-item-colors" placeholder="Select color" />
                      <el-tooltip content="Add New Color" placement="top">
                        <el-button 
                          v-can:add="'colorToolStripMenuItem'"
                          class="border-none hover:opacity-90" 
                          style="background-color: var(--primary-btn-bg) !important; color: var(--primary-btn-color) !important;" 
                          circle 
                          @click="openSubModal('colorToolStripMenuItem')"
                        >+</el-button>
                      </el-tooltip>
                    </div>
                  </el-form-item>
                </el-col>

                <el-col :xs="24" :md="8">
                  <el-form-item label="Type/Style" prop="style_id">
                    <div class="flex gap-2">
                      <PaginatedSelect ref="styleSelectRef" v-model="form.style_id" endpoint="inv-item-styles" placeholder="Select type/style" />
                      <el-tooltip content="Add New Type/Style" placement="top">
                        <el-button 
                          v-can:add="'styleDetailToolStripMenuItem'"
                          class="border-none hover:opacity-90" 
                          style="background-color: var(--primary-btn-bg) !important; color: var(--primary-btn-color) !important;" 
                          circle 
                          @click="openSubModal('styleDetailToolStripMenuItem')"
                        >+</el-button>
                      </el-tooltip>
                    </div>
                  </el-form-item>
                </el-col>

                <el-col :xs="24" :md="8">
                  <el-form-item label="Brand" prop="brand_id">
                    <div class="flex gap-2">
                      <PaginatedSelect ref="brandSelectRef" v-model="form.brand_id" endpoint="inv-item-brands" placeholder="Select brand" />
                      <el-tooltip content="Add New Brand" placement="top">
                        <el-button 
                          v-can:add="'brandToolStripMenuItem'"
                          class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90" 
                          circle 
                          @click="openSubModal('brandToolStripMenuItem')"
                        >+</el-button>
                      </el-tooltip>
                    </div>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row :gutter="10">
                <el-col :xs="24" :md="8">
                  <el-form-item label="Model" prop="model_id">
                    <div class="flex gap-2">
                      <PaginatedSelect ref="modelSelectRef" v-model="form.model_id" endpoint="inv-item-models" placeholder="Select model" />
                      <el-tooltip content="Add New Model" placement="top">
                        <el-button 
                          v-can:add="'modelToolStripMenuItem'"
                          class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90" 
                          circle 
                          @click="openSubModal('modelToolStripMenuItem')"
                        >+</el-button>
                      </el-tooltip>
                    </div>
                  </el-form-item>
                </el-col>

                <el-col :xs="24" :md="8">
                  <el-form-item label="Size" prop="size_id">
                    <div class="flex gap-2">
                      <PaginatedSelect ref="sizeSelectRef" v-model="form.size_id" endpoint="inv-item-sizes" placeholder="Select size" />
                      <el-tooltip content="Add New Size" placement="top">
                        <el-button 
                          v-can:add="'sizeToolStripMenuItem'"
                          class="border-none hover:opacity-90" 
                          style="background-color: var(--add-btn-bg) !important; color: var(--add-btn-color) !important;" 
                          circle 
                          @click="openSubModal('sizeToolStripMenuItem')"
                        >+</el-button>
                      </el-tooltip>
                    </div>
                  </el-form-item>
                </el-col>

                <el-col :xs="24" :md="8">
                  <el-form-item label="Grade" prop="grade_id">
                    <div class="flex gap-2">
                      <PaginatedSelect ref="gradeSelectRef" v-model="form.grade_id" endpoint="inv-item-grades" placeholder="Select grade" />
                      <el-tooltip content="Add New Grade" placement="top">
                        <el-button 
                          v-can:add="'gradeToolStripMenuItem'"
                          class="border-none hover:opacity-90" 
                          style="background-color: var(--add-btn-bg) !important; color: var(--add-btn-color) !important;" 
                          circle 
                          @click="openSubModal('gradeToolStripMenuItem')"
                        >+</el-button>
                      </el-tooltip>
                    </div>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row :gutter="10">
                <el-col :xs="24" :md="8">
                  <el-form-item label="Origin" prop="origin_id">
                    <div class="flex gap-2">
                      <PaginatedSelect ref="originSelectRef" v-model="form.origin_id" endpoint="invitemorigins" placeholder="Select origin" />
                      <el-tooltip content="Add New Origin" placement="top">
                        <el-button 
                          v-can:add="'originToolStripMenuItem'"
                          class="border-none hover:opacity-90" 
                          style="background-color: var(--add-btn-bg) !important; color: var(--add-btn-color) !important;" 
                          circle 
                          @click="openSubModal('originToolStripMenuItem')"
                        >+</el-button>
                      </el-tooltip>
                    </div>
                  </el-form-item>
                </el-col>
              </el-row>
        </div>

        <!-- Status & Settings Section -->
        <div class="section-card mb-1 bg-white bg-opacity-60 backdrop-blur-md rounded-lg p-2 shadow-sm border border-gray-100">
          <div class="section-header">
            <h3 class="text-sm font-bold text-gray-800 mb-1 border-b pb-1 border-gray-200">Status & Settings</h3>
          </div>
              <el-row :gutter="10">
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
                  <el-form-item label="Is Service Item" prop="is_service_item">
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
        </div>

        <div class="flex justify-end gap-4 mt-2 relative z-10">
          <el-tooltip content="Discard and Back" placement="top">
            <el-button class="btn-cancel font-bold px-4 py-1 rounded-full shadow-md transition-all duration-300" @click="$router.back()">Cancel</el-button>
          </el-tooltip>
          <el-tooltip content="Save New Item" placement="top">
            <el-button 
              v-can:add="'itemToolStripMenuItem'"
              class="btn-save font-bold px-4 py-1 rounded-full shadow-lg transition-all duration-300" 
              @click="saveItem" 
              :loading="saving || itemStore.submitting"
            >Save Item</el-button>
          </el-tooltip>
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
const originOptions = computed(() => [])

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
  company_id: [{ required: true, message: 'Company is required', trigger: 'change' }],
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
      categorySelectRef.value?.addOption(res)
      form.category_id = res.id ?? res.Id
    } else if (subModal.type === 'group') {
      res = await groupStore.addItemGroup(payload)
      groupSelectRef.value?.addOption(res)
      form.group_id = res.id ?? res.Id
    } else if (subModal.type === 'unit') {
      res = await unitStore.addItemUom(payload)
      unitSelectRef.value?.addOption(res)
      form.unit_id = res.id ?? res.Id
    } else if (subModal.type === 'colorToolStripMenuItem') {
      res = await colorStore.addColor(payload)
      colorSelectRef.value?.addOption(res)
      form.color_id = res.id ?? res.Id
    } else if (subModal.type === 'styleDetailToolStripMenuItem') {
      res = await styleStore.addStyle(payload)
      styleSelectRef.value?.addOption(res)
      form.style_id = res.id ?? res.Id
    } else if (subModal.type === 'brandToolStripMenuItem') {
      res = await brandStore.addBrand(payload)
      brandSelectRef.value?.addOption(res)
      form.brand_id = res.id ?? res.Id
    } else if (subModal.type === 'modelToolStripMenuItem') {
      res = await modelStore.addModel(payload)
      modelSelectRef.value?.addOption(res)
      form.model_id = res.id ?? res.Id
    } else if (subModal.type === 'sizeToolStripMenuItem') {
      res = await sizeStore.addSize(payload)
      sizeSelectRef.value?.addOption(res)
      form.size_id = res.id ?? res.Id
    } else if (subModal.type === 'gradeToolStripMenuItem') {
      res = await gradeStore.addGrade(payload)
      gradeSelectRef.value?.addOption(res)
      form.grade_id = res.id ?? res.Id
    } else if (subModal.type === 'originToolStripMenuItem') {
      res = await originStore.addOrigin(payload)
      originSelectRef.value?.addOption(res)
      form.origin_id = res.id ?? res.Id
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
  form.origin_id = null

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

.form-container {
  max-width: 1200px;
  margin: 0 auto;
}

.item-dialog :deep(.el-dialog__body) {
  padding-top: 4px;
}

.btn-save {
  background: linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%) !important;
  color: white !important;
  border: none !important;
}
.btn-save:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(59, 130, 246, 0.5) !important;
}
.btn-cancel {
  background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%) !important;
  color: #4b5563 !important;
  border: 1px solid #d1d5db !important;
}
.btn-cancel:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1) !important;
}

.glass-panel {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0.1));
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.18);
}

@keyframes blob {
  0% { transform: translate(0px, 0px) scale(1); }
  33% { transform: translate(30px, -50px) scale(1.1); }
  66% { transform: translate(-20px, 20px) scale(0.9); }
  100% { transform: translate(0px, 0px) scale(1); }
}

.animate-blob {
  animation: blob 7s infinite;
}

.animation-delay-2000 {
  animation-delay: 2s;
}

.section-card {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.section-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
}

.item-form :deep(.el-input__wrapper),
.item-form :deep(.el-select .el-input__wrapper) {
  transition: all 0.3s ease;
  background-color: rgba(255, 255, 255, 0.7);
}

.item-form :deep(.el-input__wrapper:hover),
.item-form :deep(.el-select .el-input__wrapper:hover) {
  background-color: rgba(255, 255, 255, 1);
  box-shadow: 0 0 0 1px #409eff inset;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px 18px;
}

.item-form :deep(.el-form-item) {
  margin-bottom: 2px;
}

.item-form :deep(.el-form-item__label) {
  font-weight: 600;
  color: #2b3a55;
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
