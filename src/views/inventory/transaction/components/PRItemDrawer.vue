<template>
  <el-drawer
    v-model="visible"
    :title="isEdit ? 'Refine Requested Item' : 'Add New Item to Requisition'"
    size="550px"
    @close="handleClose"
    custom-class="premium-drawer"
  >
    <div class="px-2">
      <el-form :model="form" :rules="rules" ref="formRef" label-position="top">
        
        <!-- Section: Item Selection -->
        <div class="section-card mb-6">
          <h3 class="section-title">Material Selection</h3>
          <el-form-item label="Search Item" prop="item_id">
            <el-select
              v-model="form.item_id"
              filterable
              remote
              :remote-method="fetchItems"
              :loading="loadingItems"
              placeholder="Search by name, code or category..."
              class="w-full premium-select"
              @change="onItemChange"
            >
              <el-option
                v-for="item in items"
                :key="item.id"
                :label="`${item.code} - ${item.name}`"
                :value="item.id"
              />
            </el-select>
          </el-form-item>

          <!-- Selected Item Info Card -->
          <transition name="el-fade-in">
            <div v-if="selectedItem" class="item-info-hero">
              <div class="flex items-start justify-between">
                <div>
                  <span class="category-tag">{{ selectedItem.category_name }}</span>
                  <h4 class="item-display-name">{{ selectedItem.name }}</h4>
                  <code class="item-display-code">{{ selectedItem.code }}</code>
                </div>
                <div class="text-right">
                  <span class="stock-label">Current Stock</span>
                  <div class="stock-value" :class="selectedItem.current_stock <= 0 ? 'text-red-500' : 'text-blue-600'">
                    {{ selectedItem.current_stock }} {{ selectedItem.unit_name }}
                  </div>
                </div>
              </div>
              <div class="mt-4 grid grid-cols-2 gap-4 border-t border-blue-100 pt-4">
                <div>
                  <span class="mini-label">Brand/Origin</span>
                  <span class="mini-value text-gray-700">{{ selectedItem.brand_name || 'N/A' }}</span>
                </div>
                <div>
                  <span class="mini-label">Buying Price (Avg)</span>
                  <span class="mini-value text-orange-600 font-mono">৳{{ Number(selectedItem.last_purchase_price).toFixed(2) }}</span>
                </div>
              </div>
            </div>
          </transition>
        </div>

        <!-- Section: Quantity & Price -->
        <div class="section-card mb-6">
          <h3 class="section-title">Quantity & Financials</h3>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="Requested Quantity" prop="quantity">
                <el-input-number 
                  v-model="form.quantity" 
                  :min="1" 
                  class="!w-full premium-number" 
                  controls-position="right"
                  placeholder="0.00"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="Proposed Rate (BDT)" prop="proposed_rate">
                <el-input-number 
                  v-model="form.proposed_rate" 
                  :min="0" 
                  :precision="2"
                  class="!w-full premium-number" 
                  controls-position="right"
                  placeholder="0.00"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <div v-if="form.quantity > 0 && form.proposed_rate > 0" class="mt-2 text-right">
             <span class="text-xs text-gray-400 uppercase tracking-widest font-bold">Estimated Line Total:</span>
             <span class="ml-2 text-lg font-bold text-gray-800 font-mono italic">৳{{ (form.quantity * form.proposed_rate).toLocaleString() }}</span>
          </div>
        </div>

        <!-- Section: Allocation -->
        <div class="section-card">
          <h3 class="section-title">Logistics & Priority</h3>
          <div class="grid grid-cols-2 gap-4">
            <el-form-item label="Warehouse" prop="warehouse_id">
              <el-select v-model="form.warehouse_id" class="w-full">
                <el-option v-for="w in warehouses" :key="w.id" :label="w.name" :value="w.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="Rack Location" prop="rack_id">
              <el-select v-model="form.rack_id" class="w-full">
                <el-option v-for="r in racks" :key="r.id" :label="r.name" :value="r.id" />
              </el-select>
            </el-form-item>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <el-form-item label="Requirement Priority" prop="priority">
              <el-select v-model="form.priority" class="w-full">
                <el-option label="Low" value="Low" />
                <el-option label="Medium" value="Medium" />
                <el-option label="High" value="High" />
              </el-select>
            </el-form-item>
            <el-form-item label="Required By Date" prop="required_date">
              <el-date-picker
                v-model="form.required_date"
                type="date"
                class="!w-full"
                format="DD-MMM-YYYY"
              />
            </el-form-item>
          </div>

          <el-form-item label="Item Specification / Remarks" prop="item_remarks">
            <el-input 
              v-model="form.item_remarks" 
              type="textarea" 
              :rows="3" 
              placeholder="e.g. Size 10, Blue color, Urgent request..." 
              class="premium-textarea"
            />
          </el-form-item>
        </div>
      </el-form>
    </div>

    <template #footer>
      <div class="flex gap-3 p-2">
        <el-button @click="visible = false" class="flex-1 !h-12 !rounded-xl !bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] !border-none hover:opacity-90 font-bold">Discard</el-button>
        <el-button type="primary" @click="handleSubmit" class="flex-1 !h-12 !rounded-xl font-bold shadow-lg shadow-blue-200 !bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90">
          {{ isEdit ? 'Save Changes' : 'Confirm & Add Item' }}
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from 'vue'
import api from '@/plugins/axios'
import dayjs from 'dayjs'

const props = defineProps(['modelValue', 'editData'])
const emit = defineEmits(['update:modelValue', 'add', 'update'])

const visible = ref(props.modelValue)
const isEdit = ref(false)
const formRef = ref(null)
const loadingItems = ref(false)
const items = ref([])
const selectedItem = ref(null)

// Mock Data (should come from props or stores in prod)
const warehouses = ref([{ id: 1, name: 'Main Store' }, { id: 2, name: 'Production' }])
const racks = ref([{ id: 1, name: 'A1-01' }, { id: 2, name: 'B2-04' }])

const form = reactive({
  item_id: null,
  item_name: '',
  code: '',
  quantity: 1,
  proposed_rate: 0,
  warehouse_id: 1,
  rack_id: null,
  priority: 'Medium',
  required_date: dayjs().add(3, 'day').format('YYYY-MM-DD'),
  brand_origin: '',
  specification: '',
  item_remarks: '',
})

const rules = {
  item_id: [{ required: true, message: 'Selection required', trigger: 'change' }],
  quantity: [{ required: true, message: 'Enter quantity', trigger: 'blur' }],
  proposed_rate: [{ required: true, message: 'Enter rate', trigger: 'blur' }],
}

watch(() => props.modelValue, (val) => visible.value = val)
watch(() => visible.value, (val) => {
  emit('update:modelValue', val)
  if (val && props.editData) {
    isEdit.value = true
    Object.assign(form, props.editData)
    // Populate mock selected item for visual
    selectedItem.value = {
      name: props.editData.item_name,
      code: props.editData.code,
      category_name: props.editData.category_name || 'General',
      current_stock: props.editData.current_stock || 0,
      unit_name: props.editData.unit_name || 'Pcs',
      last_purchase_price: props.editData.last_purchase_price || 0,
      brand_name: props.editData.brand_origin
    }
  } else if (val) {
    isEdit.value = false
    resetForm()
  }
})

const fetchItems = async (query) => {
  if (!query) return
  loadingItems.value = true
  try {
    const res = await api.get('/inventory/items', { params: { search: query } })
    items.value = res.data.data
  } finally {
    loadingItems.value = false
  }
}

const onItemChange = (val) => {
  selectedItem.value = items.value.find(i => i.id === val)
  if (selectedItem.value) {
    form.item_name = selectedItem.value.name
    form.code = selectedItem.value.code
    form.brand_origin = selectedItem.value.brand_name
    form.specification = selectedItem.value.specification
    form.proposed_rate = selectedItem.value.last_purchase_price || 0
  }
}

const resetForm = () => {
  Object.assign(form, {
    item_id: null,
    item_name: '',
    code: '',
    quantity: 1,
    proposed_rate: 0,
    warehouse_id: 1,
    rack_id: null,
    priority: 'Medium',
    required_date: dayjs().add(3, 'day').format('YYYY-MM-DD'),
    brand_origin: '',
    specification: '',
    item_remarks: '',
  })
  selectedItem.value = null
  formRef.value?.resetFields()
}

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  const warehouse = warehouses.value.find(w => w.id === form.warehouse_id)
  const rack = racks.value.find(r => r.id === form.rack_id)

  const itemData = {
    ...form,
    category_name: selectedItem.value?.category_name,
    unit_name: selectedItem.value?.unit_name,
    current_stock: selectedItem.value?.current_stock,
    last_purchase_price: selectedItem.value?.last_purchase_price,
    warehouse_name: warehouse?.name || '',
    rack_name: rack?.name || '',
    total: form.quantity * form.proposed_rate
  }

  if (isEdit.value) emit('update', itemData)
  else emit('add', itemData)
  visible.value = false
}

const handleClose = () => resetForm()
</script>

<style scoped>
.premium-drawer :deep(.el-drawer__header) {
  @apply !mb-0 !pb-6 !border-b !border-gray-50;
  background: linear-gradient(to right, #f8fafc, #ffffff);
}

.premium-drawer :deep(.el-drawer__title) {
  @apply !text-xl !font-black !text-gray-800 !tracking-tight;
}

.section-card {
  @apply bg-white p-5 rounded-2xl border border-gray-100 shadow-sm transition-all hover:shadow-md;
}

.section-title {
  @apply text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2;
}

.item-info-hero {
  @apply mt-4 p-5 bg-gradient-to-br from-blue-50 to-white rounded-2xl border border-blue-100 shadow-inner;
}

.category-tag {
  @apply inline-block px-2 py-0.5 bg-blue-600 text-white text-[9px] font-bold rounded uppercase tracking-wider mb-2;
}

.item-display-name {
  @apply text-lg font-bold text-gray-900 leading-tight mb-1;
}

.item-display-code {
  @apply text-xs font-mono font-bold text-blue-500 bg-blue-50 px-2 py-0.5 rounded border border-blue-100;
}

.stock-label {
  @apply block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1;
}

.stock-value {
  @apply text-lg font-black tracking-tight;
}

.mini-label {
  @apply block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5;
}

.mini-value {
  @apply text-xs font-bold;
}

:deep(.el-form-item__label) {
  @apply !text-[11px] !font-black !text-gray-500 !uppercase !tracking-widest !mb-1;
}

:deep(.el-input__wrapper), :deep(.el-select .el-input__wrapper) {
  @apply !rounded-xl !shadow-none !border !border-gray-200 !bg-gray-50/50 transition-all hover:!border-blue-300 focus:!border-blue-500;
}

:deep(.el-input-number.is-controls-right .el-input-number__increase),
:deep(.el-input-number.is-controls-right .el-input-number__decrease) {
  @apply !bg-transparent !border-none;
}
</style>
