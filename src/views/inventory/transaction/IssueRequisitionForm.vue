<template>
  <div class="mob ir-form pt-6 pb-20">
    <!-- Header Card -->
    <div class="flex justify-between items-center mb-6 bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center border border-rose-100 text-rose-600 shadow-sm">
          <el-icon class="text-2xl"><Share /></el-icon>
        </div>
        <div>
          <h2 class="text-2xl font-black text-slate-800 tracking-tighter uppercase italic">
            {{ isEdit ? 'Edit' : 'New' }} Issue Requisition
          </h2>
          <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest">Inventory Management System</p>
        </div>
      </div>
      <div class="flex gap-2">
        <el-button @click="$router.push('/issue-requisition-lists')" class="!rounded-xl font-bold uppercase tracking-widest text-[10px] px-6">
          Cancel
        </el-icon>
        <el-button type="primary" :loading="saving" @click="handleSave" class="!rounded-xl font-black uppercase tracking-widest text-[10px] px-8 shadow-lg shadow-primary/20">
          {{ isEdit ? 'Update' : 'Post' }} Requisition
        </el-button>
      </div>
    </div>

    <!-- Main Form -->
    <div class="grid grid-cols-12 gap-6">
      <!-- Left Column: Basic Info -->
      <div class="col-span-12 lg:col-span-4 space-y-6">
        <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div class="flex items-center gap-2 mb-6 border-b border-gray-50 pb-4">
            <span class="w-1.5 h-6 bg-rose-500 rounded-full"></span>
            <h3 class="font-black text-slate-700 uppercase tracking-widest text-xs">General Information</h3>
          </div>
          
          <el-form :model="form" layout="vertical" class="premium-form">
            <el-form-item label="IR NUMBER">
              <el-input v-model="form.ir_no" disabled placeholder="System Generated" class="!rounded-xl" />
            </el-form-item>
            
            <el-form-item label="ISSUE DATE">
              <el-date-picker v-model="form.date" type="date" placeholder="Select Date" class="!w-full" format="YYYY-MM-DD" value-format="YYYY-MM-DD" />
            </el-form-item>
            
            <el-form-item label="DEPARTMENT">
              <el-select v-model="form.department_id" placeholder="Select Requesting Dept" class="!w-full" filterable>
                <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
              </el-select>
            </el-form-item>

            <el-form-item label="WAREHOUSE/STORE">
              <el-select v-model="form.store_id" placeholder="Issue From Store" class="!w-full">
                <el-option v-for="s in stores" :key="s.id" :label="s.name" :value="s.id" />
              </el-select>
            </el-form-item>

            <el-form-item label="REMARKS">
              <el-input v-model="form.reason" type="textarea" :rows="3" placeholder="Enter reason for requisition..." class="!rounded-xl" />
            </el-form-item>
          </el-form>
        </div>
      </div>

      <!-- Right Column: Item Entry -->
      <div class="col-span-12 lg:col-span-8">
        <div class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col min-h-[500px]">
          <div class="p-6 border-b border-gray-50 flex justify-between items-center bg-slate-50/30">
            <div class="flex items-center gap-2">
              <span class="w-1.5 h-6 bg-primary rounded-full"></span>
              <h3 class="font-black text-slate-700 uppercase tracking-widest text-xs">Line Items</h3>
            </div>
            <div class="flex items-center gap-3">
               <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mr-2">Total Items: {{ form.items.length }}</span>
               <el-button type="primary" size="small" @click="addItem" class="!rounded-lg font-bold px-4">
                 <el-icon class="mr-1"><Plus /></el-icon> ADD ITEM
               </el-button>
            </div>
          </div>

          <!-- Items Table -->
          <div class="flex-grow overflow-auto">
            <table class="min-w-full border-collapse text-xs">
              <thead class="bg-white sticky top-0 z-10 border-b border-gray-100 shadow-sm shadow-gray-50/50">
                <tr>
                  <th class="th-form w-[50px] text-center uppercase tracking-widest text-slate-400 text-[10px] font-black">#</th>
                  <th class="th-form min-w-[200px] uppercase tracking-widest text-slate-400 text-[10px] font-black">Material / Product Description</th>
                  <th class="th-form w-[120px] uppercase tracking-widest text-slate-400 text-[10px] font-black">UOM</th>
                  <th class="th-form w-[120px] uppercase tracking-widest text-slate-400 text-[10px] font-black text-right">Qty</th>
                  <th class="th-form w-[60px] text-center uppercase tracking-widest text-slate-400 text-[10px] font-black">DEL</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in form.items" :key="index" class="border-b border-gray-50 last:border-0 hover:bg-slate-50/50 transition-colors group">
                  <td class="td-form text-center font-bold text-gray-300">{{ index + 1 }}</td>
                  <td class="td-form">
                    <el-select v-model="item.item_id" placeholder="Search Item..." filterable remote class="!w-full premium-select-item">
                       <el-option v-for="p in products" :key="p.id" :label="`${p.code} - ${p.name}`" :value="p.id" />
                    </el-select>
                  </td>
                  <td class="td-form">
                    <el-input v-model="item.uom" placeholder="Unit" class="!rounded-lg font-bold" />
                  </td>
                  <td class="td-form">
                    <el-input-number v-model="item.quantity" :min="1" class="!w-full premium-number-input" controls-position="right" />
                  </td>
                  <td class="td-form text-center">
                    <el-button type="danger" plain circle size="small" @click="removeItem(index)" class="opacity-0 group-hover:opacity-100 transition-opacity outline-none border-none hover:!bg-rose-50 !bg-transparent !text-rose-400">
                      <el-icon><Delete /></el-icon>
                    </el-button>
                  </td>
                </tr>
                <tr v-if="form.items.length === 0">
                  <td colspan="5" class="py-16 text-center">
                    <div class="flex flex-col items-center opacity-20">
                      <el-icon class="text-6xl mb-2"><Box /></el-icon>
                      <p class="font-black uppercase tracking-[0.2em] text-xs underline underline-offset-8 decoration-gray-400">Add Line Items to Begin</p>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Summary Footer -->
          <div class="p-6 bg-slate-50/50 border-t border-gray-100">
            <div class="flex justify-end items-center gap-10">
              <div class="flex flex-col items-end">
                <span class="text-[9px] font-black text-slate-400 uppercase tracking-widest">Aggregate Quantity</span>
                <span class="text-2xl font-black text-slate-800 tracking-tighter">{{ totalQuantity }}</span>
              </div>
              <el-button type="info" plain @click="clearItems" class="!rounded-xl font-bold uppercase tracking-widest text-[9px] px-6">
                Clear All Items
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useIRStore } from '@/stores/inventory/transaction/irStore'
import { Plus, Document, Share, Delete, Box } from '@element-plus/icons-vue'

const store = useIRStore()
const route = useRoute()
const router = useRouter()
const isEdit = computed(() => !!route.params.id)
const saving = ref(false)

const form = ref({
  id: null,
  ir_no: '',
  date: new Date().toISOString().substr(0, 10),
  department_id: null,
  store_id: null,
  reason: '',
  items: []
})

const departments = ref([
  { id: 1, name: 'Production Floor' },
  { id: 2, name: 'Maintenance Dept' },
  { id: 3, name: 'Quality Lab' },
  { id: 4, name: 'General Administration' }
])

const stores = ref([
  { id: 1, name: 'Main Store - Finished Goods' },
  { id: 2, name: 'Raw Material Warehouse' },
  { id: 3, name: 'Scrap Yard' }
])

const products = ref([
  { id: 1, code: 'FG-001', name: 'Cotton Fabric A-Grade' },
  { id: 2, code: 'FG-002', name: 'Polyester Blend Yarn' },
  { id: 3, code: 'RM-501', name: 'Industrial Adhesive' }
])

onMounted(async () => {
  if (isEdit.value) {
    // Fetch IR logic here
    // mock for now
    form.value = { ...store.ir, items: [...store.ir.items] }
  }
})

const totalQuantity = computed(() => {
  return form.value.items.reduce((sum, item) => sum + (item.quantity || 0), 0)
})

const addItem = () => {
  form.value.items.push({
    item_id: null,
    uom: 'PCS',
    quantity: 1
  })
}

const removeItem = (index) => {
  form.value.items.splice(index, 1)
}

const clearItems = () => {
  form.value.items = []
}

const handleSave = async () => {
  saving.value = true
  const success = await store.saveIR(form.value)
  saving.value = false
  if (success) {
    router.push('/issue-requisition-lists')
  }
}
</script>

<style scoped>
.ir-form {
  @apply bg-slate-50/50 min-h-screen p-6;
}

.th-form {
  @apply px-4 py-4 text-left font-black;
  background-color: white;
}

.td-form {
  @apply px-4 py-4;
}

.premium-form :deep(.el-form-item__label) {
  @apply !font-black !text-[10px] !uppercase !text-slate-400 !tracking-[0.15em] !pb-1;
}

:deep(.el-input__wrapper), :deep(.el-select .el-input__wrapper) {
  @apply !rounded-xl !shadow-none !border !border-gray-100 hover:!border-primary transition-colors !bg-slate-50/30;
}

:deep(.premium-select-item .el-input__wrapper) {
   @apply !bg-white;
}

:deep(.premium-number-input .el-input__wrapper) {
   @apply !bg-white;
}
</style>
