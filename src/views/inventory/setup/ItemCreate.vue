<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Add New Item</h2>
      <el-tooltip content="Go Back" placement="top">
        <el-button class="border-none hover:opacity-90 font-bold" style="background-color: var(--list-btn-bg) !important; color: var(--list-btn-color) !important;" @click="$router.back()">Back</el-button>
      </el-tooltip>
    </div>

    <div class="form-container bg-white p-6 rounded-lg shadow-lg">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px" class="item-form">
        <div class="form-card">
          <!-- Tabs like image -->
          <el-tabs v-model="activeTab" type="card" class="item-tabs">
            <!-- General -->
            <el-tab-pane label="New Item Create" name="general">
              <el-row :gutter="20">
                <el-col :xs="24" :md="12">
                  <el-form-item label="Code" prop="code">
                    <el-input v-model="form.code" placeholder="GI-229" />
                  </el-form-item>

                  <el-form-item label="Name" prop="name">
                    <el-input v-model="form.name" placeholder="Ball Pen (Blue)" />
                  </el-form-item>

                  <el-form-item label="Category" prop="category_id">
                    <div class="flex gap-2">
                      <el-select
                        v-model="form.category_id"
                        class="flex-1"
                        placeholder="Select category"
                        filterable
                        :loading="categoryStore.loading"
                      >
                        <el-option
                          v-for="c in categoryOptions"
                          :key="getOptionId(c)"
                          :label="getOptionName(c)"
                          :value="getOptionId(c)"
                        />
                      </el-select>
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

                  <el-form-item label="Group" prop="group_id">
                    <div class="flex gap-2">
                      <el-select
                        v-model="form.group_id"
                        class="flex-1"
                        placeholder="Select group"
                        filterable
                        :loading="groupStore.loading"
                      >
                        <el-option
                          v-for="g in groupOptions"
                          :key="getOptionId(g)"
                          :label="getOptionName(g)"
                          :value="getOptionId(g)"
                        />
                      </el-select>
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

                  <el-form-item label="Unit" prop="unit_id">
                    <div class="flex gap-2">
                      <el-select
                        v-model="form.unit_id"
                        class="flex-1"
                        placeholder="Select unit"
                        filterable
                        :loading="unitStore.loading"
                      >
                        <el-option
                          v-for="u in unitOptions"
                          :key="getOptionId(u)"
                          :label="getOptionName(u)"
                          :value="getOptionId(u)"
                        />
                      </el-select>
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

                <el-col :xs="24" :md="12">
                  <el-form-item label="Specification" prop="specification">
                    <el-input v-model="form.specification" placeholder="Specification" />
                  </el-form-item>

                  <el-form-item label="Color" prop="color_id">
                    <div class="flex gap-2">
                      <el-select
                        v-model="form.color_id"
                        class="flex-1"
                        placeholder="Select color"
                        filterable
                        :loading="colorStore.loading"
                      >
                        <el-option
                          v-for="c in colorOptions"
                          :key="getOptionId(c)"
                          :label="getOptionName(c)"
                          :value="getOptionId(c)"
                        />
                      </el-select>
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

                  <el-form-item label="Type/Style" prop="style_id">
                    <div class="flex gap-2">
                      <el-select
                        v-model="form.style_id"
                        class="flex-1"
                        placeholder="Select type/style"
                        filterable
                        :loading="styleStore.loading"
                      >
                        <el-option
                          v-for="t in styleOptions"
                          :key="getOptionId(t)"
                          :label="getOptionName(t)"
                          :value="getOptionId(t)"
                        />
                      </el-select>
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

                  <el-form-item label="Brand" prop="brand_id">
                    <div class="flex gap-2">
                      <el-select
                        v-model="form.brand_id"
                        class="flex-1"
                        placeholder="Select brand"
                        filterable
                        :loading="brandStore.loading"
                      >
                        <el-option
                          v-for="b in brandOptions"
                          :key="getOptionId(b)"
                          :label="getOptionName(b)"
                          :value="getOptionId(b)"
                        />
                      </el-select>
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

                  <el-form-item label="Model" prop="model_id">
                    <div class="flex gap-2">
                      <el-select
                        v-model="form.model_id"
                        class="flex-1"
                        placeholder="Select model"
                        filterable
                        :loading="modelStore.loading"
                      >
                        <el-option
                          v-for="m in modelOptions"
                          :key="getOptionId(m)"
                          :label="getOptionName(m)"
                          :value="getOptionId(m)"
                        />
                      </el-select>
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
              </el-row>

              <el-row :gutter="20">
                <el-col :xs="24" :md="12">
                  <el-form-item label="Size" prop="size_id">
                    <div class="flex gap-2">
                      <el-select
                        v-model="form.size_id"
                        class="flex-1"
                        placeholder="Select size"
                        filterable
                        :loading="sizeStore.loading"
                      >
                        <el-option
                          v-for="s in sizeOptions"
                          :key="getOptionId(s)"
                          :label="getOptionName(s)"
                          :value="getOptionId(s)"
                        />
                      </el-select>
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

                  <el-form-item label="Grade" prop="grade_id">
                    <div class="flex gap-2">
                      <el-select
                        v-model="form.grade_id"
                        class="flex-1"
                        placeholder="Select grade"
                        filterable
                        :loading="gradeStore.loading"
                      >
                        <el-option
                          v-for="g in gradeOptions"
                          :key="getOptionId(g)"
                          :label="getOptionName(g)"
                          :value="getOptionId(g)"
                        />
                      </el-select>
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

                <el-col :xs="24" :md="12">
                  <el-form-item label="Origin" prop="origin_id">
                    <div class="flex gap-2">
                      <el-select
                        v-model="form.origin_id"
                        class="flex-1"
                        placeholder="Select origin"
                        filterable
                        :loading="originStore.loading"
                      >
                        <el-option
                          v-for="o in originOptions"
                          :key="getOptionId(o)"
                          :label="getOptionName(o)"
                          :value="getOptionId(o)"
                        />
                      </el-select>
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

                  <el-form-item label="Barcode" prop="barcode">
                    <el-input v-model="form.barcode" placeholder="Barcode" />
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row :gutter="20">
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
            </el-tab-pane>
          </el-tabs>
        </div>

        <div class="flex justify-end gap-4 mt-8">
          <el-tooltip content="Discard and Back" placement="top">
            <el-button class="border-none hover:opacity-90 font-bold px-6" style="background-color: var(--cancel-btn-bg) !important; color: var(--cancel-btn-color) !important;" @click="$router.back()">Cancel</el-button>
          </el-tooltip>
          <el-tooltip content="Save New Item" placement="top">
            <el-button 
              v-can:add="'itemToolStripMenuItem'"
              class="border-none hover:opacity-90 font-bold px-8" 
              style="background-color: var(--add-btn-bg) !important; color: var(--add-btn-color) !important;" 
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
          <el-form-item label="Name" prop="name">
            <el-input v-model="subModal.form.name" placeholder="Enter name" />
          </el-form-item>
          <template v-if="subModal.type === 'category'">
            <el-form-item label="Short Name" prop="short_name">
              <el-input v-model="subModal.form.short_name" placeholder="Enter short name" />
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
import { ref, reactive, computed, onMounted } from 'vue'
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
const activeTab = ref('general')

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
  code: '',
  name: '',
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

const rules = {
  code: [{ required: true, message: 'Code is required', trigger: 'blur' }],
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
  saving: false,
  form: {
    code: '',
    name: '',
    short_name: '',
    remarks: '',
    active: true,
  },
  rules: {
    code: [{ required: true, message: 'Code is required', trigger: 'blur' }],
    name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  },
})

function openSubModal(type) {
  subModal.type = type
  subModal.title = type.charAt(0).toUpperCase() + type.slice(1)
  subModal.isOpen = true
  subModal.form.code = ''
  subModal.form.name = ''
  subModal.form.short_name = ''
  subModal.form.remarks = ''
  subModal.form.active = true
}

function closeSubModal() {
  subModal.isOpen = false
  subFormRef.value?.clearValidate()
}

async function saveSubEntity() {
  if (!subFormRef.value) return
  const valid = await subFormRef.value.validate().catch(() => false)
  if (!valid) return

  subModal.saving = true
  try {
    const payload = {
      code: subModal.form.code,
      name: subModal.form.name,
      remarks: subModal.form.remarks,
      status: subModal.form.active ? '1' : '0',
    }

    let res
    if (subModal.type === 'category') {
      payload.short_name = subModal.form.short_name
      res = await categoryStore.addCategory(payload)
      await categoryStore.fetchCategories()
      form.category_id = res?.id || categoryStore.categories[0]?.id
    } else if (subModal.type === 'group') {
      res = await groupStore.addItemGroup(payload)
      await groupStore.fetchItemGroups()
      form.group_id = res?.id || groupStore.items_groups[0]?.id
    } else if (subModal.type === 'unit') {
      res = await unitStore.addItemUom(payload)
      await unitStore.fetchItemUnits()
      form.unit_id = res?.id || unitStore.items_units[0]?.id
    } else if (subModal.type === 'colorToolStripMenuItem') {
      res = await colorStore.addColor(payload)
      await colorStore.fetchColors()
      form.color_id = res?.id || colorStore.colors[0]?.id
    } else if (subModal.type === 'styleDetailToolStripMenuItem') {
      res = await styleStore.addStyle(payload)
      await styleStore.fetchStyles()
      form.style_id = res?.id || styleStore.styles[0]?.id
    } else if (subModal.type === 'brandToolStripMenuItem') {
      res = await brandStore.addBrand(payload)
      await brandStore.fetchBrands()
      form.brand_id = res?.id || brandStore.brands[0]?.id
    } else if (subModal.type === 'modelToolStripMenuItem') {
      res = await modelStore.addModel(payload)
      await modelStore.fetchModels()
      form.model_id = res?.id || modelStore.models[0]?.id
    } else if (subModal.type === 'sizeToolStripMenuItem') {
      res = await sizeStore.addSize(payload)
      await sizeStore.fetchSizes()
      form.size_id = res?.id || sizeStore.sizes[0]?.id
    } else if (subModal.type === 'gradeToolStripMenuItem') {
      res = await gradeStore.addGrade(payload)
      await gradeStore.fetchGrades()
      form.grade_id = res?.id || gradeStore.grades[0]?.id
    } else if (subModal.type === 'originToolStripMenuItem') {
      res = await originStore.addOrigin(payload)
      await originStore.fetchOrigins()
      form.origin_id = res?.id || originStore.origins[0]?.id
    }

    ElMessage.success(`${subModal.title} added successfully!`)
    closeSubModal()
  } catch (e) {
    ElMessage.error(e?.message || 'Failed to save sub-entity')
  } finally {
    subModal.saving = false
  }
}

async function saveItem() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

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
    ElMessage.error(e?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await Promise.all([
    categoryStore.fetchCategories(),
    groupStore.fetchGroups(),
    unitStore.fetchItemUnits(),
    colorStore.fetchColors(),
    styleStore.fetchStyles(),
    brandStore.fetchBrands(),
    modelStore.fetchModels(),
    sizeStore.fetchSizes(),
    gradeStore.fetchGrades(),
    originStore.fetchOrigins(),
  ])
})
</script>

<style scoped>
.form-container {
  max-width: 1200px;
  margin: 0 auto;
}

.item-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 20px;
}

.item-form :deep(.el-form-item) {
  margin-bottom: 20px;
}

.item-form :deep(.el-form-item__label) {
  font-weight: 600;
  color: #2b3a55;
}

.item-tabs :deep(.el-tabs__header) {
  margin-bottom: 20px;
}

.item-tabs :deep(.el-tabs__item.is-active) {
  background-color: #fff;
  border-bottom-color: transparent;
}
</style>
